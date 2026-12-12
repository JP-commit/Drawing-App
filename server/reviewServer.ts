import http from 'node:http';
import { GoogleGenAI } from '@google/genai';

interface ReviewRequestBody {
  imageBase64: string;
  mimeType?: string;
  lessonTitle: string;
  skillTag: string;
  summary: string;
  tips: string[];
}

interface GenerateGuideRequestBody {
  imageBase64: string;
  mimeType?: string;
  title?: string;
  category?: string;
}

interface ReviewResponseBody {
  strength: string;
  fixes: string[];
  passed: boolean;
  source: 'gemini' | 'offline-fallback';
}

const PORT = Number(process.env.PORT ?? 8787);
const DAILY_IP_CAP = 30;
const ipHits = new Map<string, { date: string; count: number }>();

function checkIpCap(ip: string): boolean {
  const today = new Date().toISOString().slice(0, 10);
  const entry = ipHits.get(ip);
  if (!entry || entry.date !== today) {
    ipHits.set(ip, { date: today, count: 1 });
    return true;
  }
  if (entry.count >= DAILY_IP_CAP) return false;
  entry.count += 1;
  return true;
}

function parseJsonResponse(rawText: string | null | undefined, lessonTitle: string): ReviewResponseBody {
  if (!rawText) {
    return {
      strength: `Good effort completing the ${lessonTitle} practice on paper.`,
      fixes: ['Check your proportions against the lesson guide and try one clean redraw.'],
      passed: false,
      source: 'gemini',
    };
  }
  try {
    const cleaned = rawText.replace(/```json\s*|\s*```/g, '').trim();
    const parsed = JSON.parse(cleaned) as Partial<ReviewResponseBody>;
    const strength =
      typeof parsed.strength === 'string' && parsed.strength.trim()
        ? parsed.strength.trim()
        : `Solid work on ${lessonTitle}.`;
    const fixes = Array.isArray(parsed.fixes)
      ? parsed.fixes.filter((f): f is string => typeof f === 'string' && f.trim().length > 0).slice(0, 2)
      : [];
    return {
      strength,
      fixes,
      passed: Boolean(parsed.passed) && fixes.length === 0,
      source: 'gemini',
    };
  } catch {
    return {
      strength: rawText.slice(0, 180),
      fixes: [],
      passed: true,
      source: 'gemini',
    };
  }
}

export async function reviewDrawingWithGemini(body: ReviewRequestBody): Promise<ReviewResponseBody> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      strength: `Your ${body.lessonTitle} photo is cropped and saved for comparison.`,
      fixes: [
        'AI vision review is in offline mode (set GEMINI_API_KEY on the server to enable live Gemini 4 critique).',
      ],
      passed: true,
      source: 'offline-fallback',
    };
  }

  const client = new GoogleGenAI({ apiKey });
  const base64Data = body.imageBase64.replace(/^data:image\/\w+;base64,/, '');
  const mimeType = body.mimeType || 'image/jpeg';

  const prompt = [
    `You are an encouraging, exact drawing instructor reviewing a beginner's drawing for the lesson "${body.lessonTitle}" (${body.skillTag}).`,
    `Lesson goal: ${body.summary}`,
    `Key tips: ${body.tips.join(' | ')}`,
    'Rules:',
    '1. Never give a numerical score out of 100.',
    '2. Name exactly ONE specific strength.',
    '3. Name AT MOST TWO concrete, actionable fixes tied to the lesson goal (or an empty array if the drawing clearly meets the goal).',
    '4. Respond strictly as JSON: {"strength": string, "fixes": string[], "passed": boolean}.',
  ].join('\n');

  const interaction = await client.interactions.create({
    model: 'gemini-4-hydrogen',
    input: [
      { type: 'text', text: prompt },
      { type: 'image', data: base64Data, mime_type: mimeType },
    ],
    store: false,
  });

  return parseJsonResponse(interaction.output_text, body.lessonTitle);
}

export async function generateGuideWithGemini(body: GenerateGuideRequestBody) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }

  const client = new GoogleGenAI({ apiKey });
  const base64Data = body.imageBase64.replace(/^data:image\/\w+;base64,/, '');
  const mimeType = body.mimeType || 'image/jpeg';

  const prompt = [
    'Analyze this drawing or reference picture and convert it into a 4-step progressive drawing guide in a 400x300 SVG coordinate space.',
    body.title ? `Preferred title: ${body.title}` : 'Infer a short, clear title.',
    body.category ? `Category: ${body.category}` : 'Category must be one of: landscapes, cities, forests, buildings, manga, characters, animals.',
    'Step 1 should be simple construction geometry (horizon line, spheres, boxes, or line of action).',
    'Step 2 should be primary silhouettes and major shapes.',
    'Step 3 should be secondary forms and overlapping planes.',
    'Step 4 should be key ink details and focal features.',
    'Use clean SVG path strings (M, L, C, Q, A, Z) within x: 20..380, y: 20..280.',
    'Respond strictly as JSON matching:',
    '{"title": string, "category": string, "difficulty": "Beginner" | "Intermediate", "summary": string, "phases": [{"stepNumber": number, "title": string, "instruction": string, "strokes": [{"order": number, "d": string}]}]}',
  ].join('\n');

  const interaction = await client.interactions.create({
    model: 'gemini-4-hydrogen',
    input: [
      { type: 'text', text: prompt },
      { type: 'image', data: base64Data, mime_type: mimeType },
    ],
    store: false,
  });

  const cleaned = (interaction.output_text ?? '').replace(/```json\s*|\s*```/g, '').trim();
  const parsed = JSON.parse(cleaned);
  return {
    id: `ai-guide-${Date.now()}`,
    category: parsed.category || body.category || 'landscapes',
    title: body.title || parsed.title || 'AI Generated Guide',
    difficulty: parsed.difficulty === 'Intermediate' ? 'Intermediate' : 'Beginner',
    durationMinutes: 15,
    summary: parsed.summary || 'AI-decomposed step-by-step drawing guide.',
    phases: Array.isArray(parsed.phases) ? parsed.phases : [],
  };
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'POST' && req.url === '/api/review') {
    const ip = req.socket.remoteAddress ?? 'local';
    if (!checkIpCap(ip)) {
      res.writeHead(429, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Daily AI review limit reached. Try again tomorrow.' }));
      return;
    }

    let raw = '';
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 8_000_000) {
        res.writeHead(413, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Image too large' }));
        return;
      }
    }

    try {
      const body = JSON.parse(raw) as ReviewRequestBody;
      const result = await reviewDrawingWithGemini(body);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(result));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          error: err instanceof Error ? err.message : 'Review failed',
        }),
      );
    }
    return;
  }

  if (req.method === 'POST' && req.url === '/api/generate-guide') {
    const ip = req.socket.remoteAddress ?? 'local';
    if (!checkIpCap(ip)) {
      res.writeHead(429, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Daily AI limit reached. Try again tomorrow.' }));
      return;
    }

    let raw = '';
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 8_000_000) {
        res.writeHead(413, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Image too large' }));
        return;
      }
    }

    try {
      const body = JSON.parse(raw) as GenerateGuideRequestBody;
      const guide = await generateGuideWithGemini(body);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(guide));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          error: err instanceof Error ? err.message : 'Guide generation failed',
        }),
      );
    }
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, () => {
  console.log(`Draftline review server listening on http://localhost:${PORT}`);
});
