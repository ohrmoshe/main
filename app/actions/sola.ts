"use server"

import { createMonthlySchedule } from "@/lib/sola"
import { recordApprovedGrant, resolvePlan, validateDonor, type GrantPlan } from "@/lib/grant-donation"

export interface SolaCardInput {
  plan: GrantPlan
  name: string
  email: string
  cardToken: string
  cvvToken: string
  exp: string
  consent: { email: boolean; sms: boolean }
}

export type SolaCardResponse =
  | { ok: true; entries: number; amount: number; confirmationNumber: string }
  | { ok: false; error: string }

const SUT_RE = /^[\w;:.-]{20,2000}$/

export async function submitSolaCardDonation(input: SolaCardInput): Promise<SolaCardResponse> {
  const person = validateDonor(input)
  if (!person.ok) return person

  if (!SUT_RE.test(input.cardToken ?? "") || !SUT_RE.test(input.cvvToken ?? "")) {
    return { ok: false, error: "Please re-enter your card number and CVV." }
  }

  const exp = input.exp?.replace(/\D/g, "") ?? ""
  const month = Number(exp.slice(0, 2))
  if (exp.length !== 4 || month < 1 || month > 12) {
    return { ok: false, error: "Enter your card's expiration as MM/YY." }
  }

  const resolved = resolvePlan(input.plan)
  if (!resolved) return { ok: false, error: "Please choose a valid donation plan." }

  const schedule = await createMonthlySchedule({
    amountCents: resolved.amountCents,
    cardToken: input.cardToken,
    cvvToken: input.cvvToken,
    exp,
    name: person.name,
    email: person.email,
    description: `Watch & Learn ${resolved.label}`,
  })
  if (!schedule.ok) return schedule

  await recordApprovedGrant({
    source: "sola",
    externalId: schedule.scheduleId,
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
    confirmationNumber: schedule.refNum,
  }
}
