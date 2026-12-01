import "server-only"

// Sola Payments (formerly Cardknox) Customer & Recurring API v2.
// Card data never reaches this server: the browser exchanges it for
// single-use tokens (SUTs) via Sola iFields, and only those are sent here.
const RECURRING_URL = "https://api.cardknox.com/v2/CreateSchedule"
const SOFTWARE_NAME = "Watch & Learn"
const SOFTWARE_VERSION = "1.0.0"

export type SolaScheduleResult =
  | { ok: true; scheduleId: string; refNum: string }
  | { ok: false; error: string }

export async function createMonthlySchedule(input: {
  amountCents: number
  cardToken: string
  cvvToken: string
  exp: string
  name: string
  email: string
  description: string
}): Promise<SolaScheduleResult> {
  const apiKey = process.env.SOLA_API_KEY
  if (!apiKey) {
    console.error("[sola] SOLA_API_KEY is not configured")
    return { ok: false, error: "Card payments are temporarily unavailable. Please try another payment method." }
  }

  const [firstName, ...rest] = input.name.split(/\s+/)
  const lastName = rest.join(" ") || firstName

  let response: Response
  try {
    response = await fetch(RECURRING_URL, {
      method: "POST",
      headers: {
        Authorization: apiKey,
        "Content-Type": "application/json",
        "X-Recurring-Api-Version": "2.1",
      },
      body: JSON.stringify({
        SoftwareName: SOFTWARE_NAME,
        SoftwareVersion: SOFTWARE_VERSION,
        NewCustomer: {
          SoftwareName: SOFTWARE_NAME,
          SoftwareVersion: SOFTWARE_VERSION,
          BillFirstName: firstName,
          BillLastName: lastName,
          Email: input.email,
        },
        NewPaymentMethod: {
          SoftwareName: SOFTWARE_NAME,
          SoftwareVersion: SOFTWARE_VERSION,
          Token: input.cardToken,
          TokenType: "cc",
          Exp: input.exp,
          Name: input.name,
          SetAsDefault: true,
        },
        Cvv: input.cvvToken,
        IntervalType: "month",
        IntervalCount: 1,
        Amount: (input.amountCents / 100).toFixed(2),
        Currency: "USD",
        Description: input.description,
        CustReceipt: true,
        // The first charge runs immediately; if it declines, no schedule is created.
        AllowInitialTransactionToDecline: false,
      }),
      signal: AbortSignal.timeout(30_000),
    })
  } catch (error) {
    console.error("[sola] Request failed", error instanceof Error ? error.message : String(error))
    return { ok: false, error: "We couldn't reach the payment processor. Please try again." }
  }

  const data = (await response.json().catch(() => null)) as {
    Result?: string
    Error?: string
    RefNum?: string
    ScheduleId?: string
  } | null

  if (!response.ok || data?.Result !== "S" || !data.ScheduleId) {
    console.error("[sola] Schedule declined", { status: response.status, refNum: data?.RefNum, error: data?.Error })
    return { ok: false, error: data?.Error || "Your card was declined. Please check the details and try again." }
  }

  return { ok: true, scheduleId: data.ScheduleId, refNum: data.RefNum ?? data.ScheduleId }
}
