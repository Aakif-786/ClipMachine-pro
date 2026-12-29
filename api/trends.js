import { cors, guard } from './_lib.js';

const FALLBACK_TRENDS = [
  { topic: 'UPI se paise bachane ki 3 smart tricks', tag: 'Finance' },
  { topic: 'Free AI tools jo students ka time bachaye', tag: 'Tech & AI' },
  { topic: 'Subah 15 minute me ghar par full body workout', tag: 'Health' },
  { topic: '2027 me high-paying remote skills kaise seekhein', tag: 'Career' },
  { topic: 'Mobile photography se DSLR jaisi Reel kaise banayein', tag: 'Creator' },
  { topic: 'Procrastination khatam karne ka 2-minute rule', tag: 'Productivity' }
];

export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  if (!guard(req, res)) return;

  try {
    const r = await fetch('https://trends.google.com/trending/rss?geo=IN', {
      signal: AbortSignal.timeout(8000),
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    if (!r.ok) throw new Error('Trends RSS ' + r.status);
    const xml = await r.text();
    const titles = [...xml.matchAll(/<item>[\s\S]*?<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/title>/g)]
      .map(m => m[1].trim())
      .filter(Boolean)
      .slice(0, 8);

    if (!titles.length) throw new Error('No titles parsed');
    const trends = titles.map(t => ({ topic: `${t} — poori detail 30 sec me`, tag: 'Live India' }));
    res.setHeader('cache-control', 'private, max-age=600');
    res.json({ source: 'Google Trends India (Live)', trends });
  } catch {
    res.setHeader('cache-control', 'private, max-age=300');
    res.json({ source: 'Curated India Trends', trends: FALLBACK_TRENDS });
  }
}
