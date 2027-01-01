import { db } from "@/lib/db"
import { donations } from "@/lib/db/schema"
import { eq, sql } from "drizzle-orm"

export const SAHAR_TICKET_CAP = 1250

export async function getSaharTicketsRemaining() {
  const [row] = await db
    .select({ sold: sql<number>`coalesce(sum(${donations.entries}), 0)::int` })
    .from(donations)
    .where(eq(donations.source, "sahar"))

  const sold = row?.sold ?? 0
  return { sold, remaining: Math.max(0, SAHAR_TICKET_CAP - sold), cap: SAHAR_TICKET_CAP }
}
