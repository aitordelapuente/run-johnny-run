// Tablas de Run Johnny Run: las usan scores.js y plays.js. post_limits es común a todos los juegos.
import { neon } from '@neondatabase/serverless';

// Para contar las partidas de otro juego, basta con sumar aquí su nombre. "prueba" sirve para probar.
export const GAMES = ['runjohnnyrun', 'prueba'];
export const sql = neon(process.env.DATABASE_URL);

let ready;
export const setup = () => ready ??= sql.transaction([
  sql`SELECT pg_advisory_xact_lock(727002)`,
  sql`CREATE TABLE IF NOT EXISTS runjohnnyrun_scores (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    game text NOT NULL,
    initials text NOT NULL CHECK (initials ~ '^[A-Z]{3}$'),
    time_ms integer NOT NULL CHECK (time_ms > 0),
    version text NOT NULL,
    run_id uuid NOT NULL UNIQUE,
    created_at timestamptz NOT NULL DEFAULT now())`,
  sql`CREATE INDEX IF NOT EXISTS runjohnnyrun_scores_top ON runjohnnyrun_scores (game, time_ms DESC, id)`,
  sql`CREATE TABLE IF NOT EXISTS runjohnnyrun_plays (
    run_id uuid PRIMARY KEY,
    game text NOT NULL,
    version text NOT NULL,
    device text NOT NULL CHECK (device IN ('mobile', 'desktop')),
    day date NOT NULL,
    player text NOT NULL,
    started_at timestamptz NOT NULL DEFAULT now(),
    time_ms integer NOT NULL DEFAULT 0,
    ended boolean NOT NULL DEFAULT false)`,
  // Datos de la visita. Aitor no quiere guardar la recurrencia: no hay ningún identificador entre días.
  sql`ALTER TABLE runjohnnyrun_plays
    ADD COLUMN IF NOT EXISTS country text, ADD COLUMN IF NOT EXISTS region text, ADD COLUMN IF NOT EXISTS city text,
    ADD COLUMN IF NOT EXISTS browser text, ADD COLUMN IF NOT EXISTS browser_version text, ADD COLUMN IF NOT EXISTS os text,
    ADD COLUMN IF NOT EXISTS device_type text, ADD COLUMN IF NOT EXISTS language text,
    ADD COLUMN IF NOT EXISTS referrer text, ADD COLUMN IF NOT EXISTS utm_source text, ADD COLUMN IF NOT EXISTS utm_medium text,
    ADD COLUMN IF NOT EXISTS utm_campaign text,
    ADD COLUMN IF NOT EXISTS world text, ADD COLUMN IF NOT EXISTS world_n integer`,
  sql`CREATE INDEX IF NOT EXISTS runjohnnyrun_plays_day ON runjohnnyrun_plays (game, day)`,
  // Clave al azar de cada día. Al borrarla, los resúmenes de ese día ya no se pueden relacionar con nadie.
  sql`CREATE TABLE IF NOT EXISTS runjohnnyrun_day_salts (day date PRIMARY KEY, salt text NOT NULL)`,
  sql`CREATE TABLE IF NOT EXISTS post_limits (
    who text NOT NULL, minute timestamptz NOT NULL, n integer NOT NULL, PRIMARY KEY (who, minute))`,
]).catch(e => { ready = undefined; throw e; });
