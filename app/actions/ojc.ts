"use server"

import { randomUUID } from "node:crypto"
import { chargeOjcCard } from "@/lib/ojc"
import { recordApprovedGrant, resolvePlan, validateDonor, type GrantPlan } from "@/lib/grant-donation"
import { checkRateLimit } from "@/lib/rate-limit"

export interface OjcInput {
  plan: GrantPlan
  name: string
  email: string
  cardNumber: string
  expiration: string
  consent: { email: boolean; sms: boolean }
}

export type OjcResponse =
  | { ok: true; entries: number; amount: number; referenceNumber: string }
  | { ok: false; error: string }

export async function submitOjcCharge(input: OjcInput): Promise<OjcResponse> {
  const person = validateDonor(input)
  if (!person.ok) return person

  if (!checkRateLimit(`ojc:${person.email}`, 5).allowed) return { ok: false, error: "Too many attempts. Please wait a few minutes and try again." }

  const cardNumber = input.cardNumber?.replace(/\D/g, "") ?? ""
  if (!/^\d{16}$/.test(cardNumber)) {
    return { ok: false, error: "Enter the 16-digit number on your OJC charity card." }
  }

  const exp = input.expiration?.replace(/\D/g, "") ?? ""
  const expMonth = exp.slice(0, 2)
  const expYear = exp.slice(2, 4)
  const month = Number(expMonth)
  if (exp.length !== 4 || month < 1 || month > 12) {
    return { ok: false, error: "Enter your card's expiration date as MM/YY." }
  }

  const resolved = resolvePlan(input.plan)
  if (!resolved) return { ok: false, error: "Please choose a valid donation plan." }

  const charge = await chargeOjcCard({
    cardNumber,
    expMonth,
    expYear,
    amountCents: resolved.amountCents,
    externalReferenceId: `wl-${randomUUID()}`,
  })
  if (!charge.ok) return charge

  await recordApprovedGrant({
    source: "ojc",
    externalId: charge.referenceNumber,
    name: person.name,
    email: person.email,
    entries: resolved.entries,
    amountCents: resolved.amountCents,
    consent: input.consent,
  })

  return {
    ok: true,
    entries: resolved.entries,
    amount: resolved.amountCents / 100,
    referenceNumber: charge.referenceNumber,
  }
}
