import { cors, guard } from './_lib.js';

const LOCAL_IDEAS = [
  'Subah uthte hi phone mat dekho — 30 minute brain reset rule',
  'Paise bachane ka 50-30-20 formula jo har Indian ko pata hona chahiye',
  '3 Free AI websites jo aapka 2 ghante ka kaam 2 minute me karein',
  'Confidence badhane ke 3 simple body language hacks'
];

export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  if (!guard(req, res)) return;

  const type = String(req.query?.type || 'fact');
  try {
    if (type === 'advice') {
      const r = await fetch('https://api.adviceslip.com/advice', { signal: AbortSignal.timeout(7000) });
      const d = await r.json();
      if (d?.slip?.advice) return res.json({ idea: d.slip.advice, source: 'AdviceSlip (Free)' });
    } else if (type === 'joke') {
      const r = await fetch('https://v2.jokeapi.dev/joke/Programming,Misc?type=single&safe-mode', { signal: AbortSignal.timeout(7000) });
      const d = await r.json();
      if (d?.joke) return res.json({ idea: d.joke, source: 'JokeAPI (Free)' });
    } else {
      const r = await fetch('https://uselessfacts.jsph.pl/api/v2/facts/random?language=en', { signal: AbortSignal.timeout(7000) });
      const d = await r.json();
      if (d?.text) return res.json({ idea: d.text, source: 'UselessFacts (Free)' });
    }
    throw new Error('Fallback');
  } catch {
    const pick = LOCAL_IDEAS[Math.floor(Math.random() * LOCAL_IDEAS.length)];
    res.json({ idea: pick, source: 'ClipMachine Ideas' });
  }
}
