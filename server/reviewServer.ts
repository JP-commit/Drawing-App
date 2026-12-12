import http from 'node:http';
import {
  generateGuideWithGemini,
  reviewDrawingWithGemini,
  type GenerateGuideRequestBody,
  type ReviewRequestBody,
} from '../api/_gemini.js';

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

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'POST' && (req.url === '/api/review' || req.url === '/api/generate-guide')) {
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
      if (req.url === '/api/review') {
        const body = JSON.parse(raw) as ReviewRequestBody;
        const result = await reviewDrawingWithGemini(body);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      } else {
        const body = JSON.parse(raw) as GenerateGuideRequestBody;
        const guide = await generateGuideWithGemini(body);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(guide));
      }
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          error: err instanceof Error ? err.message : 'Request failed',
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
