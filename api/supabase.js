import { cors, guard, requireEnv } from './_lib.js';

export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (!guard(req, res)) return;
  const url = requireEnv('SUPABASE_URL', res);
  if (!url) return;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
  if (!key) return res.status(500).json({ error: 'Server par SUPABASE_ANON_KEY ya SUPABASE_SERVICE_ROLE_KEY missing hai' });

  const base = url.replace(/\/+$/, '');
  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'content-type': 'application/json'
  };

  try {
    if (req.method === 'GET') {
      const r = await fetch(`${base}/rest/v1/reels?select=*&order=created_at.desc&limit=20`, {
        signal: AbortSignal.timeout(12000),
        headers
      });
      const d = await r.json().catch(() => []);
      if (!r.ok) throw new Error(d.message || `Supabase ${r.status}`);
      return res.json({ items: Array.isArray(d) ? d : [] });
    }

    if (req.method === 'POST') {
      const payload = {
        topic: String(req.body?.topic || '').slice(0, 150),
        script: String(req.body?.script || '').slice(0, 1000),
        voice_engine: String(req.body?.voiceEngine || 'free').slice(0, 40),
        typo_style: String(req.body?.typoStyle || 'viral').slice(0, 40),
        vfx_style: String(req.body?.vfxStyle || 'dynamic').slice(0, 40)
      };
      if (!payload.topic || !payload.script) {
        return res.status(400).json({ error: 'Topic aur script zaroori hai' });
      }
      const r = await fetch(`${base}/rest/v1/reels`, {
        method: 'POST',
        signal: AbortSignal.timeout(12000),
        headers: { ...headers, Prefer: 'return=representation' },
        body: JSON.stringify(payload)
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.message || `Supabase ${r.status}`);
      return res.json({ saved: Array.isArray(d) ? d[0] : d });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    res.status(502).json({ error: 'Supabase sync error: ' + e.message });
  }
}
