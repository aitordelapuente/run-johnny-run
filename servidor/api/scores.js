// Récords de los juegos. GET lista los 10 mejores; POST guarda uno.
import { createHash } from 'node:crypto';
import { GAMES, setup, sql } from './_plays.js';

const MAX_MS = 6 * 60 * 60 * 1000;
const POSTS_PER_MINUTE = 10;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

const top = async game => (await sql`
  SELECT initials, time_ms, version, created_at FROM runjohnnyrun_scores
  WHERE game = ${game} ORDER BY time_ms DESC, id LIMIT 10`)
  .map(r => ({ initials: r.initials, time_ms: r.time_ms, version: r.version, date: new Date(r.created_at).toISOString() }));

function problem(b) {
  if (!b || typeof b !== 'object' || Array.isArray(b)) return 'Se espera un objeto JSON';
  if (!GAMES.includes(b.game)) return 'Juego desconocido';
  if (typeof b.initials !== 'string' || !/^[A-Z]{3}$/.test(b.initials)) return 'initials: 3 letras de la A a la Z';
  if (!Number.isInteger(b.time_ms) || b.time_ms <= 0 || b.time_ms > MAX_MS) return 'time_ms no válido';
  if (typeof b.version !== 'string' || !/^\d{1,3}\.\d{1,3}$/.test(b.version)) return 'version no válida';
  if (typeof b.run_id !== 'string' || !UUID.test(b.run_id)) return 'run_id no válido';
}

// Se guarda un resumen irreversible de la conexión, nunca la IP, y solo durante una hora.
async function tooMany(req) {
  const ip = String(req.headers['x-real-ip'] || '');
  const who = createHash('sha256').update(process.env.DATABASE_URL + ip).digest('hex').slice(0, 32);
  const [{ n }] = await sql`
    INSERT INTO post_limits VALUES (${who}, date_trunc('minute', now()), 1)
    ON CONFLICT (who, minute) DO UPDATE SET n = post_limits.n + 1 RETURNING n`;
  if (n === 1) await sql`DELETE FROM post_limits WHERE minute < now() - interval '1 hour'`;
  return n > POSTS_PER_MINUTE;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const fail = (status, error) => res.status(status).json({ error });
  try {
    if (req.method === 'GET') {
      if (!GAMES.includes(req.query.game)) return fail(400, 'Juego desconocido');
      await setup();
      return res.status(200).json({ scores: await top(req.query.game) });
    }
    if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return fail(405, 'Método no permitido'); }
    if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) return fail(415, 'Se espera application/json');
    let b;
    try { b = req.body; } catch { return fail(400, 'JSON no válido'); }
    const bad = problem(b);
    if (bad) return fail(400, bad);
    await setup();
    if (await tooMany(req)) return fail(429, 'Demasiados envíos, espera un minuto');

    const added = await sql`
      INSERT INTO runjohnnyrun_scores (game, initials, time_ms, version, run_id)
      VALUES (${b.game}, ${b.initials}, ${b.time_ms}, ${b.version}, ${b.run_id})
      ON CONFLICT (run_id) DO NOTHING RETURNING id`;
    const [mine] = await sql`
      SELECT (SELECT count(*)::int + 1 FROM runjohnnyrun_scores o WHERE o.game = s.game
        AND (o.time_ms > s.time_ms OR (o.time_ms = s.time_ms AND o.id < s.id))) AS rank
      FROM runjohnnyrun_scores s WHERE s.run_id = ${b.run_id} AND s.game = ${b.game}`;
    if (!mine) return fail(409, 'run_id ya usado en otro juego');
    return res.status(added.length ? 201 : 200).json({ rank: mine.rank, scores: await top(b.game) });
  } catch (e) {
    console.error(e);
    return fail(503, 'Los récords no están disponibles ahora mismo');
  }
}
