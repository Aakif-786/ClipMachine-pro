import { cors, guard, requireEnv } from './_lib.js';

export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (!guard(req, res)) return;
  const projectId = requireEnv('FIREBASE_PROJECT_ID', res);
  if (!projectId) return;
  const apiKey = process.env.FIREBASE_API_KEY || '';
  const qs = apiKey ? `?key=${encodeURIComponent(apiKey)}` : '';
  const base = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/reels`;

  try {
    if (req.method === 'GET') {
      const sep = qs ? '&' : '?';
      const r = await fetch(`${base}${qs}${sep}pageSize=20`, { signal: AbortSignal.timeout(12000) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error?.message || `Firebase ${r.status}`);
      const items = (d.documents || []).map(doc => ({
        id: doc.name?.split('/').pop(),
        topic: doc.fields?.topic?.stringValue || '',
        script: doc.fields?.script?.stringValue || '',
        voiceEngine: doc.fields?.voiceEngine?.stringValue || '',
        createdAt: doc.fields?.createdAt?.stringValue || ''
      }));
      return res.json({ items });
    }

    if (req.method === 'POST') {
      const topic = String(req.body?.topic || '').slice(0, 150);
      const script = String(req.body?.script || '').slice(0, 1000);
      const voiceEngine = String(req.body?.voiceEngine || 'free').slice(0, 40);
      if (!topic || !script) return res.status(400).json({ error: 'Topic aur script zaroori hai' });

      const r = await fetch(`${base}${qs}`, {
        method: 'POST',
        signal: AbortSignal.timeout(12000),
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          fields: {
            topic: { stringValue: topic },
            script: { stringValue: script },
            voiceEngine: { stringValue: voiceEngine },
            createdAt: { stringValue: new Date().toISOString() }
          }
        })
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error?.message || `Firebase ${r.status}`);
      return res.json({ saved: d.name?.split('/').pop() || 'ok' });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    res.status(502).json({ error: 'Firebase sync error: ' + e.message });
  }
}
