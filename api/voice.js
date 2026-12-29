import { cors, guard, credit, eleven, requireEnv } from './_lib.js';

export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!guard(req, res)) return;
  if (!requireEnv('ELEVENLABS_API_KEY', res)) return;

  const text = String(req.body?.text || '').trim();
  if (!text || text.length > 600) {
    return res.status(400).json({ error: 'Script 1 se 600 characters ki honi chahiye' });
  }

  try {
    const cr = await credit();
    if (cr.remaining < text.length) {
      return res.status(429).json({ error: 'ElevenLabs credit khatam' });
    }

    let id = String(req.body?.voiceId || process.env.ELEVENLABS_VOICE_ID || '').trim();
    if (!id) {
      const { voices } = await (await eleven('/voices')).json();
      const pick = voices.find(v => v.category === 'premade') || voices[0];
      if (!pick?.voice_id) throw new Error('Koi ElevenLabs voice nahi mili');
      id = pick.voice_id;
    }

    const r = await eleven(`/text-to-speech/${encodeURIComponent(id)}?output_format=mp3_44100_128`, {
      method: 'POST',
      body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2' })
    }, 25000);

    const buf = Buffer.from(await r.arrayBuffer());
    res.setHeader('content-type', 'audio/mpeg');
    res.setHeader('content-length', String(buf.length));
    res.setHeader('cache-control', 'no-store');
    res.send(buf);
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
}
