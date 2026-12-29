import { cors, guard } from './_lib.js';

export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  if (!guard(req, res)) return;

  const q = String(req.query?.q || 'neon cyberpunk background').trim().slice(0, 100);
  const mode = String(req.query?.mode || 'ai');

  if (mode === 'ai') {
    const prompt = `${q}, vertical 9:16 aesthetic cinematic background, ultra detailed, moody lighting, no text`;
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=720&height=1280&nologo=true&seed=${Date.now() % 10000}`;
    return res.json({
      items: [
        { url, title: `AI Art: ${q}`, source: 'Pollinations AI (Free)' }
      ]
    });
  }

  try {
    const api = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrnamespace=6&gsrlimit=6&prop=imageinfo&iiprop=url|mime&iiurlwidth=720&format=json&origin=*`;
    const r = await fetch(api, { signal: AbortSignal.timeout(10000) });
    const d = await r.json();
    const pages = Object.values(d.query?.pages || {});
    const items = pages
      .map(p => ({
        url: p.imageinfo?.[0]?.thumburl || p.imageinfo?.[0]?.url,
        title: (p.title || '').replace(/^File:/, '').slice(0, 60),
        source: 'Wikimedia Commons (Free)'
      }))
      .filter(x => x.url && /\.(jpe?g|png|webp)/i.test(x.url));

    if (!items.length) throw new Error('No images found');
    res.json({ items });
  } catch {
    res.json({
      items: [
        { url: `https://picsum.photos/720/1280?random=${Date.now() % 999}`, title: 'Aesthetic Random HD', source: 'Picsum (Free)' }
      ]
    });
  }
}
