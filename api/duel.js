// Dungeon Orc async PvP duel matchmaking.
// Players submit a hero snapshot; matchmaking returns the nearest-power
// snapshot from other players (in-memory pool) or a seed rival when the
// pool is empty. Stats are capped server-side. No Pi payment involved.
const pool = globalThis.__duelPool || (globalThis.__duelPool = new Map());
const SEEDS = [
  { name: 'RakaBlade', cls: 'warrior', level: 12, power: 1800, rating: 1020, lane: 14 },
  { name: 'SintaMage', cls: 'mage', level: 18, power: 3200, rating: 1080, lane: 22 },
  { name: 'BimoGuard', cls: 'guardian', level: 25, power: 5600, rating: 1150, lane: 34 },
  { name: 'DewiArrow', cls: 'archer', level: 33, power: 9400, rating: 1230, lane: 48 },
  { name: 'RatuMythic', cls: 'mage', level: 45, power: 16000, rating: 1360, lane: 70 },
];
function clean(s) {
  if (!s || typeof s !== 'object') return null;
  const cls = ['warrior', 'mage', 'guardian', 'archer'].includes(s.cls) ? s.cls : 'warrior';
  const name = String(s.name || 'Hero').replace(/[^\w .\-]/g, '').slice(0, 24) || 'Hero';
  const num = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(v) || lo)));
  return {
    name, cls,
    level: num(s.level, 1, 300),
    power: num(s.power, 100, 500000),
    rating: num(s.rating, 100, 3000),
    lane: num(s.lane, 1, 300),
    at: Date.now(),
  };
}
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method === 'GET') return res.status(200).json({ poolSize: pool.size, players: [...pool.values()].map(p=>({name:p.name,cls:p.cls,level:p.level,power:p.power,rating:p.rating})) });
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  const me = clean(body && body.snapshot);
  if (!me) return res.status(400).json({ error: 'snapshot required' });
  // prune stale snapshots (>7 days)
  const cutoff = Date.now() - 7 * 864e5;
  for (const [k, v] of pool) if (v.at < cutoff) pool.delete(k);
  const candidates = [...pool.values()].filter(p => p.name !== me.name);
  const all = candidates.length ? candidates : SEEDS;
  all.sort((a, b) => Math.abs(a.power - me.power) - Math.abs(b.power - me.power));
  const opponent = all[0];
  pool.set(me.name, me);
  return res.status(200).json({
    opponent,
    poolSize: pool.size,
    source: candidates.length ? 'player' : 'seed',
  });
}
