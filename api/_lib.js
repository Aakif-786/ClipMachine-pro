import { timingSafeEqual } from 'node:crypto';

export function cors(req, res) {
  const origin = req.headers.origin;
  const nativeOrigins = new Set(['capacitor://localhost', 'https://localhost', 'http://localhost']);
  if (nativeOrigins.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-App-Password');
    res.setHeader('Access-Control-Max-Age', '86400');
  }
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return true;
  }
  return false;
}

export function guard(req, res) {
  const pass = process.env.APP_PASSWORD;
  if (!pass) {
    res.status(500).json({ error: 'Server par APP_PASSWORD set nahi hai' });
    return false;
  }
  const given = String(req.headers['x-app-password'] || '');
  const a = Buffer.from(given, 'utf8');
  const b = Buffer.from(pass, 'utf8');
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    res.status(401).json({ error: 'App password galat hai (Settings me daalo)' });
    return false;
  }
  return true;
}

export function requireEnv(name, res) {
  const val = process.env[name];
  if (!val) {
    res.status(500).json({ error: `Server par ${name} environment variable missing hai` });
    return null;
  }
  return val;
}

export async function eleven(path, init = {}, timeoutMs = 20000) {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) throw new Error('ELEVENLABS_API_KEY set nahi hai');
  const r = await fetch('https://api.elevenlabs.io/v1' + path, {
    ...init,
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      'xi-api-key': key,
      'content-type': 'application/json',
      ...(init.headers || {})
    }
  });
  if (!r.ok) {
    const msg = (await r.text()).slice(0, 200);
    throw new Error(`ElevenLabs ${r.status}: ${msg}`);
  }
  return r;
}

export async function credit() {
  const s = await (await eleven('/user/subscription')).json();
  const limit = Number(s.character_limit) || 0;
  const used = Number(s.character_count) || 0;
  const resetUnix = Number(s.next_character_count_reset_unix) || 0;
  const days = resetUnix
    ? Math.max(1, Math.ceil((resetUnix - Date.now() / 1000) / 86400))
    : 30;
  return {
    remaining: Math.max(0, limit - used),
    limit,
    used,
    days,
    dailyCap: Number(process.env.DAILY_CHARS) || 0
  };
}
