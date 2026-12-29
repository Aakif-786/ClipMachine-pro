import { cors, guard, eleven, requireEnv } from './_lib.js';

export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  if (!guard(req, res)) return;
  if (!requireEnv('ELEVENLABS_API_KEY', res)) return;

  try {
    const { voices = [] } = await (await eleven('/voices')).json();
    const list = voices.slice(0, 30).map(v => ({
      id: v.voice_id,
      name: v.name,
      category: v.category || 'custom',
      accent: v.labels?.accent || '',
      gender: v.labels?.gender || ''
    }));
    res.setHeader('cache-control', 'private, max-age=300');
    res.json({ voices: list, defaultId: process.env.ELEVENLABS_VOICE_ID || '' });
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
}
