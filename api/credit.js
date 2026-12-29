import { cors, guard, credit, requireEnv } from './_lib.js';

export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  if (!guard(req, res)) return;
  if (!requireEnv('ELEVENLABS_API_KEY', res)) return;
  try {
    res.setHeader('cache-control', 'no-store');
    res.json(await credit());
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
}
