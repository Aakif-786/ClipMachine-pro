import { cors, guard } from './_lib.js';

const FALLBACK_TOPICS = [
  'UPI se paise bachane ki 3 smart tricks',
  'Free AI tools jo students ka time bachaye',
  'Subah 15 minute me ghar par full body workout',
  '2027 me high-paying remote skills kaise seekhein'
];

export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (req.method !== 'POST' && req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  if (!guard(req, res)) return;

  // 1. Pick live trending topic automatically
  let topic = String(req.body?.topic || '').trim();
  let trendSource = 'User Topic';
  if (!topic) {
    try {
      const tr = await fetch('https://trends.google.com/trending/rss?geo=IN', {
        signal: AbortSignal.timeout(6000),
        headers: { 'User-Agent': 'Mozilla/5.0' }
      });
      if (tr.ok) {
        const xml = await tr.text();
        const titles = [...xml.matchAll(/<item>[\s\S]*?<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/title>/g)]
          .map(m => m[1].trim())
          .filter(Boolean);
        if (titles.length) {
          const pick = titles[Math.floor(Math.random() * Math.min(5, titles.length))];
          topic = `${pick} — 30 second me poori baat`;
          trendSource = 'Google Trends India (Live)';
        }
      }
    } catch {}
    if (!topic) {
      topic = FALLBACK_TOPICS[Math.floor(Math.random() * FALLBACK_TOPICS.length)];
      trendSource = 'Smart Curated Topic';
    }
  }

  // 2. Generate 5-line Hindi script (Gemini -> Pollinations -> Smart Template)
  const prompt = `Hindi (Devanagari) me ek short vertical Reel script likho.
Topic: ${topic}
Andaaz: Josh wala aur crisp
Rules:
- Theek 5 alag lines: Line 1 hook, Line 2-4 teen crisp points, Line 5 CTA.
- Kul 300 characters ke aas-paas (450 characters se zyada bilkul nahi).
- Koi label, numbering, bullet ya markdown mat likho.`;

  let lines = null;
  let scriptEngine = 'Smart Template (Free)';
  const clean = out => out.split('\n').map(x => x.replace(/^\s*(?:[-*•]|\d+[.)]|(?:Hook|Point\s*\d*|CTA)\s*:)\s*/i, '').trim()).filter(Boolean).slice(0, 5);

  if (process.env.GEMINI_API_KEY) {
    try {
      const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST',
        signal: AbortSignal.timeout(15000),
        headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      const d = await r.json();
      const out = d.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim();
      if (r.ok && out) {
        const parsed = clean(out);
        if (parsed.length >= 3) { lines = parsed; scriptEngine = 'Gemini'; }
      }
    } catch {}
  }

  if (!lines) {
    try {
      const r = await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}`, { signal: AbortSignal.timeout(15000) });
      if (r.ok) {
        const parsed = clean(await r.text());
        if (parsed.length >= 3) { lines = parsed; scriptEngine = 'Pollinations Free AI'; }
      }
    } catch {}
  }

  if (!lines) {
    lines = [
      `${topic} ke baare me ye baat jaanna zaroori hai`,
      `Pehla point: roz sirf 10 minute is par dhyan do`,
      `Doosra point: smart tools ka sahi use karo`,
      `Teesra point: consistency rakho aur result dekho`,
      `Aisi hi kaam ki Reels ke liye abhi follow karo!`
    ];
  }

  // 3. Generate matching 9:16 AI background URL (Pollinations Free)
  const bgPrompt = `${topic}, vertical 9:16 aesthetic cinematic background, ultra detailed, moody neon lighting, no text`;
  const bgUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(bgPrompt)}?width=720&height=1280&nologo=true&seed=${Date.now() % 10000}`;

  // 4. Pick best available voice engine automatically
  const bestVoice = process.env.SARVAM_API_KEY ? 'sarvam' : (process.env.ELEVENLABS_API_KEY ? 'elevenlabs' : 'free');

  res.json({
    topic,
    trendSource,
    lines,
    scriptEngine,
    bgUrl,
    recommendedVoice: bestVoice,
    hasSarvam: Boolean(process.env.SARVAM_API_KEY),
    hasSupabase: Boolean(process.env.SUPABASE_URL),
    hasFirebase: Boolean(process.env.FIREBASE_PROJECT_ID)
  });
}
