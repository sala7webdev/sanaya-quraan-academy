// PostgreSQL. With NUXT_DATABASE_URL it connects to a real server; without it
// (local development) it runs an embedded PostgreSQL stored in .data/.
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    age INTEGER NOT NULL CHECK (age BETWEEN 4 AND 100),
    phone TEXT NOT NULL UNIQUE,
    city TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS lessons (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    starts_at TIMESTAMPTZ NOT NULL,
    teacher TEXT NOT NULL DEFAULT '',
    link TEXT NOT NULL DEFAULT '',
    reminded_day BOOLEAN NOT NULL DEFAULT false,
    reminded_hour BOOLEAN NOT NULL DEFAULT false
  )`,
  `CREATE TABLE IF NOT EXISTS push_subscriptions (
    endpoint TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL,
    time_zone TEXT NOT NULL DEFAULT 'Africa/Cairo'
  )`,
  `CREATE TABLE IF NOT EXISTS teachers (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    gender TEXT NOT NULL CHECK (gender IN ('male', 'female')),
    phone TEXT NOT NULL DEFAULT '',
    meeting_link TEXT NOT NULL DEFAULT '',
    active BOOLEAN NOT NULL DEFAULT true
  )`,
  // Set by the admin; a teacher without one cannot sign in.
  `ALTER TABLE teachers ADD COLUMN IF NOT EXISTS password_hash TEXT`,
  // A session is one time slot: group students share its session_id.
  // Weekly repeats share a series_id.
  `ALTER TABLE lessons ADD COLUMN IF NOT EXISTS teacher_id INTEGER REFERENCES teachers(id) ON DELETE SET NULL`,
  `ALTER TABLE lessons ADD COLUMN IF NOT EXISTS duration_minutes INTEGER NOT NULL DEFAULT 30`,
  `ALTER TABLE lessons ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'scheduled'`,
  `ALTER TABLE lessons ADD COLUMN IF NOT EXISTS session_id TEXT`,
  `ALTER TABLE lessons ADD COLUMN IF NOT EXISTS series_id TEXT`,
  `UPDATE lessons SET session_id = 'old-' || id, series_id = 'old-' || id WHERE session_id IS NULL`
]

let ready

async function connect() {
  const url = useRuntimeConfig().databaseUrl
  let run
  if (url) {
    const { default: pg } = await import('pg')
    const pool = new pg.Pool({ connectionString: url })
    run = async (sql, params) => (await pool.query(sql, params)).rows
  } else {
    if (!import.meta.dev) {
      throw new Error('NUXT_DATABASE_URL is required in production')
    }
    const { PGlite } = await import('@electric-sql/pglite')
    const { mkdirSync } = await import('node:fs')
    mkdirSync('.data', { recursive: true })
    const db = new PGlite('.data/pglite')
    run = async (sql, params) => (await db.query(sql, params)).rows
  }
  for (const statement of SCHEMA) await run(statement)
  return run
}

export async function query(sql, params = []) {
  ready ||= connect().catch((error) => {
    ready = undefined
    throw error
  })
  return (await ready)(sql, params)
}
