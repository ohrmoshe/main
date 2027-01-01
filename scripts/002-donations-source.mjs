// One-time migration: add a nullable `source` column to `donations` so the
// /sahar ticket counter can count only purchases made on that page.
// Additive and safe to re-run; existing rows keep source = NULL.
//
// Run with:
//   node --env-file-if-exists=/vercel/share/.env.project scripts/002-donations-source.mjs

import pg from "pg"

const client = new pg.Client({ connectionString: process.env.DATABASE_URL })
await client.connect()

try {
  await client.query(`ALTER TABLE donations ADD COLUMN IF NOT EXISTS source TEXT`)
  const { rows } = await client.query(
    `SELECT column_name, data_type FROM information_schema.columns
     WHERE table_name = 'donations' AND column_name = 'source'`,
  )
  console.log("donations.source:", rows[0] ?? "missing")
} finally {
  await client.end()
}
