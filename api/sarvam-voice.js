import { cors, guard, requireEnv } from './_lib.js';

export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!guard(req, res)) return;
  const apiKey = requireEnv('SARVAM_API_KEY', res);
  if (!apiKey) return;

  const text = String(req.body?.text || '').trim();
  if (!text || text.length > 600) {
    return res.status(400).json({ error: 'Script 1 se 600 characters ki honi chahiye' });
  }

  const speaker = String(req.body?.speaker || 'anushka').replace(/[^a-zA-Z0-9_-]/g, '') || 'anushka';
  const lang = String(req.body?.lang || 'hi-IN').replace(/[^a-zA-Z-]/g, '') || 'hi-IN';

  try {
    const r = await fetch('https://api.sarvam.ai/text-to-speech', {
      method: 'POST',
      signal: AbortSignal.timeout(25000),
      headers: {
        'content-type': 'application/json',
        'api-subscription-key': apiKey
      },
      body: JSON.stringify({
        inputs: [text],
        target_language_code: lang,
        speaker,
        pitch: 0,
        pace: 1.0,
        loudness: 1.4,
        speech_sample_rate: 22050,
        enable_preprocessing: true,
        model: 'bulbul:v2'
      })
    });

    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.audios?.[0]) {
      throw new Error(d.error?.message || d.detail || `Sarvam AI ${r.status}`);
    }

    const buf = Buffer.from(d.audios[0], 'base64');
    res.setHeader('content-type', 'audio/wav');
    res.setHeader('content-length', String(buf.length));
    res.setHeader('cache-control', 'no-store');
    res.send(buf);
  } catch (e) {
    res.status(502).json({ error: 'Sarvam AI voice error: ' + e.message });
  }
}
