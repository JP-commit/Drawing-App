import type { IncomingMessage, ServerResponse } from 'node:http';
import { reviewDrawingWithGemini, type ReviewRequestBody } from './_gemini.js';

interface VercelRequest extends IncomingMessage {
  body?: ReviewRequestBody;
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const body = req.body as ReviewRequestBody;
    if (!body?.imageBase64) {
      res.status(400).json({ error: 'Missing imageBase64' });
      return;
    }
    const result = await reviewDrawingWithGemini(body);
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Review failed',
    });
  }
}
