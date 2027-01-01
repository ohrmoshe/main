import { pool } from "@/lib/db"

export const SAHAR_TICKET_CAP = 1250

// Stripe's minimum checkout lifetime is 30 minutes. The hold outlives the
// checkout page so a payment finished in its last seconds, whose webhook may
// arrive a little later, is still covered by its reservation.
export const SAHAR_CHECKOUT_MINUTES = 31
const SAHAR_HOLD_MINUTES = 45

// Serializes every reservation so two buyers can never claim the same tickets.
const SAHAR_LOCK_KEY = 71_250_001

type Queryable = { query: typeof pool.query }

async function countClaimed(client: Queryable) {
  const { rows } = await client.query<{ sold: number; held: number }>(`
    SELECT
      (SELECT coalesce(sum(entries), 0)::int FROM donations WHERE source = 'sahar') AS sold,
      (SELECT coalesce(sum(entries), 0)::int FROM sahar_reservations
        WHERE status = 'pending' AND expires_at > now()) AS held
  `)
  return { sold: rows[0]?.sold ?? 0, held: rows[0]?.held ?? 0 }
}

export async function getSaharTicketsRemaining() {
  const { sold, held } = await countClaimed(pool)
  return {
    sold,
    held,
    remaining: Math.max(0, SAHAR_TICKET_CAP - sold - held),
    cap: SAHAR_TICKET_CAP,
  }
}

export type SaharReservation =
  | { ok: true; reservationId: number }
  | { ok: false; remaining: number }

export async function reserveSaharTickets(entries: number): Promise<SaharReservation> {
  const client = await pool.connect()
  try {
    await client.query("BEGIN")
    await client.query("SELECT pg_advisory_xact_lock($1)", [SAHAR_LOCK_KEY])

    const { sold, held } = await countClaimed(client)
    const remaining = Math.max(0, SAHAR_TICKET_CAP - sold - held)
    if (entries > remaining) {
      await client.query("ROLLBACK")
      return { ok: false, remaining }
    }

    const { rows } = await client.query<{ id: number }>(
      `INSERT INTO sahar_reservations (entries, expires_at)
       VALUES ($1, now() + make_interval(mins => $2))
       RETURNING id`,
      [entries, SAHAR_HOLD_MINUTES],
    )
    await client.query("COMMIT")
    return { ok: true, reservationId: rows[0].id }
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {})
    throw error
  } finally {
    client.release()
  }
}

export async function attachSaharCheckout(reservationId: number, stripeSessionId: string) {
  await pool.query(
    `UPDATE sahar_reservations SET stripe_session_id = $2 WHERE id = $1`,
    [reservationId, stripeSessionId],
  )
}

export async function releaseSaharReservation(reservationId: number) {
  await pool.query(
    `UPDATE sahar_reservations SET status = 'released' WHERE id = $1 AND status = 'pending'`,
    [reservationId],
  )
}

export async function releaseSaharCheckout(stripeSessionId: string) {
  await pool.query(
    `UPDATE sahar_reservations SET status = 'released'
     WHERE stripe_session_id = $1 AND status = 'pending'`,
    [stripeSessionId],
  )
}

// Called once the paid donation row exists, which now carries the tickets.
export async function completeSaharCheckout(stripeSessionId: string) {
  await pool.query(
    `UPDATE sahar_reservations SET status = 'completed'
     WHERE stripe_session_id = $1 AND status <> 'completed'`,
    [stripeSessionId],
  )
}
