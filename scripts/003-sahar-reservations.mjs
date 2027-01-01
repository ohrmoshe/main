// One-time migration: add `sahar_reservations`, which holds /sahar tickets
// while a buyer is in Stripe checkout so the 1,250 cap cannot be oversold.
// Additive and safe to re-run.
//
// Run with:
//   node --env-file-if-exists=/vercel/share/.env.project scripts/003-sahar-reservations.mjs

import pg from "pg"

const client = new pg.Client({ connectionString: process.env.DATABASE_URL })
await client.connect()

try {
  await client.query(`
    CREATE TABLE IF NOT EXISTS sahar_reservations (
      id SERIAL PRIMARY KEY,
      stripe_session_id TEXT UNIQUE,
      entries INTEGER NOT NULL CHECK (entries > 0),
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'released')),
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `)
  await client.query(`
    CREATE INDEX IF NOT EXISTS sahar_reservations_pending_idx
      ON sahar_reservations (expires_at) WHERE status = 'pending'
  `)
  const { rows } = await client.query(
    `SELECT column_name FROM information_schema.columns
     WHERE table_name = 'sahar_reservations' ORDER BY ordinal_position`,
  )
  console.log("sahar_reservations columns:", rows.map((r) => r.column_name).join(", "))
} finally {
  await client.end()
}
