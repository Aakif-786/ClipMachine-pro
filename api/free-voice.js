import { cors, guard } from './_lib.js';

function splitChunks(text, maxLen = 180) {
  const words = text.replace(/\s+/g, ' ').trim().split(' ');
  const chunks = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > maxLen && cur) {
      chunks.push(cur.trim());
      cur = w;
    } else {
      cur = (cur + ' ' + w).trim();
    }
  }
  if (cur) chunks.push(cur.trim());
  return chunks;
}

export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!guard(req, res)) return;

  const text = String(req.body?.text || '').trim();
  if (!text || text.length > 600) {
    return res.status(400).json({ error: 'Script 1 se 600 characters ki honi chahiye' });
  }

  const lang = String(req.body?.lang || 'hi').replace(/[^a-zA-Z-]/g, '').slice(0, 10) || 'hi';
  const chunks = splitChunks(text, 180);

  try {
    const buffers = [];
    for (const chunk of chunks) {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(chunk)}&tl=${encodeURIComponent(lang)}&client=tw-ob`;
      const r = await fetch(url, {
        signal: AbortSignal.timeout(12000),
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });
      if (!r.ok) throw new Error(`Free TTS ${r.status}`);
      buffers.push(Buffer.from(await r.arrayBuffer()));
    }

    const out = Buffer.concat(buffers);
    res.setHeader('content-type', 'audio/mpeg');
    res.setHeader('content-length', String(out.length));
    res.setHeader('cache-control', 'no-store');
    res.send(out);
  } catch (e) {
    res.status(502).json({ error: 'Free AI voice abhi unavailable hai: ' + e.message });
  }
}
