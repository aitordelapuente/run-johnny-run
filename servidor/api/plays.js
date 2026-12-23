// Apunta cada partida, se guarde o no el récord, con los datos de la visita. No almacena la IP.
import { createHash, randomBytes } from 'node:crypto';
import { GAMES, setup, sql } from './_plays.js';
import { visit } from './_visit.js';

const MAX_MS = 6 * 60 * 60 * 1000, POSTS_PER_MINUTE = 60;
const WORLD = /^[a-z][a-z0-9_-]{0,23}$/; // nombre corto: los mundos nuevos no obligan a tocar el servidor
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

function problem(b) {
  if (!b || typeof b !== 'object' || Array.isArray(b)) return 'Se espera un objeto JSON';
  if (!GAMES.includes(b.game)) return 'Juego desconocido';
  if (typeof b.run_id !== 'string' || !UUID.test(b.run_id)) return 'run_id no válido';
  if (typeof b.version !== 'string' || !/^\d{1,3}\.\d{1,3}$/.test(b.version)) return 'version no válida';
  if (!['mobile', 'desktop'].includes(b.device)) return 'device no válido';
  if (!['start', 'world', 'leave', 'end'].includes(b.state)) return 'state no válido';
  if (!Number.isInteger(b.time_ms) || b.time_ms < 0 || b.time_ms > MAX_MS) return 'time_ms no válido';
  if (b.world_n !== undefined && (!Number.isInteger(b.world_n) || b.world_n < 1 || b.world_n > 1000)) return 'world_n no válido';
  if (b.world !== undefined && (typeof b.world !== 'string' || !WORLD.test(b.world))) return 'world no válido';
}

// Clave de hoy (hora de Madrid); las de días anteriores se borran.
let today = {};
async function salt() {
  const day = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
  if (today.day !== day) {
    await sql`INSERT INTO runjohnnyrun_day_salts VALUES (${day}, ${randomBytes(24).toString('hex')}) ON CONFLICT DO NOTHING`;
    await sql`DELETE FROM runjohnnyrun_day_salts WHERE day < ${day}`;
    const [r] = await sql`SELECT salt FROM runjohnnyrun_day_salts WHERE day = ${day}`;
    today = { day, salt: r.salt };
  }
  return today;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const fail = (status, error) => res.status(status).json({ error });
  try {
    if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return fail(405, 'Método no permitido'); }
    if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) return fail(415, 'Se espera application/json');
    let b;
    try { b = req.body; } catch { return fail(400, 'JSON no válido'); }
    const bad = problem(b);
    if (bad) return fail(400, bad);
    await setup();
    const { day, salt: s } = await salt();
    const hash = (...parts) => createHash('sha256').update([s, ...parts].join('\n')).digest('hex').slice(0, 32);
    const ip = String(req.headers['x-real-ip'] || '');
    const [{ n }] = await sql`
      INSERT INTO post_limits VALUES (${hash('plays', ip)}, date_trunc('minute', now()), 1)
      ON CONFLICT (who, minute) DO UPDATE SET n = post_limits.n + 1 RETURNING n`;
    if (n === 1) await sql`DELETE FROM post_limits WHERE minute < now() - interval '1 hour'`;
    if (n > POSTS_PER_MINUTE) return fail(429, 'Demasiados envíos');
    const v = visit(req.headers, b);
    await sql`
      INSERT INTO runjohnnyrun_plays AS p (run_id, game, version, device, day, player, time_ms, ended,
        country, region, city, browser, browser_version, os, device_type, language,
        referrer, utm_source, utm_medium, utm_campaign, world, world_n)
      VALUES (${b.run_id}, ${b.game}, ${b.version}, ${b.device}, ${day},
        ${hash('player', ip, req.headers['user-agent'] || '')}, ${b.time_ms}, ${b.state === 'end'},
        ${v.country}, ${v.region}, ${v.city}, ${v.browser}, ${v.browser_version}, ${v.os}, ${v.device_type}, ${v.language},
        ${v.referrer}, ${v.utm_source}, ${v.utm_medium}, ${v.utm_campaign},
        ${b.world ?? null}, ${b.world_n ?? null})
      ON CONFLICT (run_id) DO UPDATE SET
        -- Los avisos pueden llegar desordenados: una partida terminada ya no cambia y el tiempo nunca baja.
        time_ms = CASE WHEN p.ended THEN p.time_ms ELSE greatest(p.time_ms, excluded.time_ms) END,
        world = CASE WHEN excluded.world_n > coalesce(p.world_n, 0) THEN excluded.world ELSE p.world END,
        world_n = greatest(p.world_n, excluded.world_n), ended = p.ended OR excluded.ended
      WHERE p.game = excluded.game`;
    return res.status(204).end();
  } catch (e) {
    console.error(e);
    return fail(503, 'No disponible ahora mismo');
  }
}
