import { cors, guard } from './_lib.js';

function cleanLines(out) {
  return out
    .split('\n')
    .map(x => x.replace(/^\s*(?:[-*•]|\d+[.)]|(?:Hook|Point\s*\d*|CTA)\s*:)\s*/i, '').trim())
    .filter(Boolean)
    .slice(0, 5);
}

export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!guard(req, res)) return;

  const topic = String(req.body?.topic || '').trim().slice(0, 100);
  if (!topic) return res.status(400).json({ error: 'Topic khali nahi ho sakta' });

  const tone = String(req.body?.tone || 'Josh wala').trim().slice(0, 40);
  const engine = String(req.body?.writer || 'auto');
  const prompt = `Hindi (Devanagari) me ek short vertical Reel script likho.
Topic: ${topic}
Andaaz: ${tone}
Rules:
- Theek 5 alag lines: Line 1 hook, Line 2-4 teen crisp points, Line 5 CTA.
- Kul 300 characters ke aas-paas (450 characters se zyada bilkul nahi).
- Koi label (jaise Hook:, Point 1:), numbering, bullet, quotes ya markdown mat likho.
- Koi bhi jhootha fact, aankda ya khabar apne se mat banao.`;

  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey && engine !== 'free') {
    try {
      const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST',
        signal: AbortSignal.timeout(20000),
        headers: { 'content-type': 'application/json', 'x-goog-api-key': geminiKey },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      const d = await r.json();
      const out = d.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim();
      if (r.ok && out) {
        const lines = cleanLines(out);
        if (lines.length) return res.json({ lines, totalChars: lines.join(' ').length, engine: 'Gemini' });
      }
    } catch {}
  }

  // Free No-Key AI Writer fallback (Pollinations Text API)
  try {
    const r = await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}`, {
      signal: AbortSignal.timeout(18000)
    });
    if (r.ok) {
      const out = (await r.text()).trim();
      const lines = cleanLines(out);
      if (lines.length >= 3) {
        return res.json({ lines, totalChars: lines.join(' ').length, engine: 'Pollinations Free AI' });
      }
    }
  } catch {}

  // Offline / Local Smart Template Fallback
  const fallback = [
    `${topic} ke baare me ye baat jaanna zaroori hai`,
    `Pehla step: roz sirf 10 minute is par dhyan do`,
    `Doosra step: galat habits ko turant replace karo`,
    `Teesra step: consistency rakho aur result dekho`,
    `Aisi hi kaam ki Reels ke liye abhi follow karo!`
  ];
  res.json({ lines: fallback, totalChars: fallback.join(' ').length, engine: 'Smart Template (Free)' });
}
