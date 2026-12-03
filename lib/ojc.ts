import "server-only"

import { OJC_SPLIT_MONTHS } from "@/lib/ojc-config"

const BASE_URL = "https://api.ojcfund.org:3391/api"

function getConfig() {
  const username = process.env.OJC_API_USERNAME?.trim()
  const password = process.env.OJC_API_PASSWORD?.trim()
  const orgId = process.env.OJC_API_KEY?.trim()
  if (!username || !password || !orgId) return null
  return {
    authorization: `Basic ${Buffer.from(`${username}:${password}`).toString("base64")}`,
    orgId,
    splitMonths: OJC_SPLIT_MONTHS,
  }
}

export type OjcChargeResult = { ok: true; referenceNumber: string } | { ok: false; error: string }

const UNAVAILABLE = "OJC Fund payments are temporarily unavailable. Please use another payment method."

function donorMessage(status: number, message: string) {
  const text = message.toLowerCase()
  if (status === 401 || status === 461 || status === 453 || text.includes("org")) return null
  if (status === 451 || text.includes("max")) return "This amount is more than your OJC card allows. Please choose a smaller plan."
  if (status === 452 || text.includes("limit")) return "Your OJC card has reached its daily limit. Please try again tomorrow."
  if (status === 462 || status === 406) return "That OJC card number or expiration date isn't valid, or the card isn't activated."
  return message || "Your OJC card could not be charged."
}

export async function chargeOjcCard(input: {
  cardNumber: string
  expMonth: string
  expYear: string
  amountCents: number
  externalReferenceId: string
}): Promise<OjcChargeResult> {
  const config = getConfig()
  if (!config) {
    console.error("[ojc] Missing OJC_API_USERNAME, OJC_API_PASSWORD, or OJC_API_KEY")
    return { ok: false, error: UNAVAILABLE }
  }

  const months = config.splitMonths
  const totalDollars = (input.amountCents * Math.max(months, 1)) / 100

  let res: Response
  let raw: string
  try {
    res = await fetch(`${BASE_URL}/vouchers/processcharitycardtransaction`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: config.authorization },
      body: JSON.stringify({
        CardNo: input.cardNumber,
        ExpDate: `${input.expMonth}${input.expYear}`,
        OrgId: config.orgId,
        Amount: totalDollars,
        ExternalreferenceId: input.externalReferenceId,
        SplitByMonths: months,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
    })
    raw = await res.text()
  } catch (error) {
    console.error("[ojc] Request failed:", error instanceof Error ? error.message : String(error))
    return { ok: false, error: "We couldn't reach OJC Fund. Please try again in a moment." }
  }

  let parsed: unknown = raw
  try {
    parsed = JSON.parse(raw)
  } catch {}

  if (res.status === 200) {
    const referenceNumber = String(parsed ?? "").replace(/\D/g, "")
    if (referenceNumber) return { ok: true, referenceNumber }
  }

  const message =
    typeof parsed === "string"
      ? parsed
      : typeof (parsed as { Message?: unknown })?.Message === "string"
        ? (parsed as { Message: string }).Message
        : ""
  console.error("[ojc] Charge declined", { status: res.status, message })
  return { ok: false, error: donorMessage(res.status, message) ?? UNAVAILABLE }
}
