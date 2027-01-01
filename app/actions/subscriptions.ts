"use server"

import type Stripe from "stripe"
import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { donations } from "@/lib/db/schema"
import { stripe } from "@/lib/stripe"
import { requireAdmin } from "@/lib/auth"

// Admin-side subscription management. Every change that has a Stripe
// counterpart is sent to Stripe FIRST; the database is only updated once
// Stripe has accepted it, so the dashboard never shows a change Stripe
// didn't actually make.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAX_ENTRIES = 10_000
const MAX_AMOUNT_CENTS = 100_000_00
const STRIPE_MIN_CENTS = 50

type Result = { success: true; message?: string } | { success: false; error: string }

export type StripeSubscriptionInfo =
  | { linked: false }
  | {
      linked: true
      status: string
      monthlyCents: number | null
      nextBillingAt: string | null
      cancelAtPeriodEnd: boolean
    }

function isStripeSubscriptionId(id: string | null | undefined): id is string {
  return typeof id === "string" && id.startsWith("sub_")
}

function isStripeCustomerId(id: string | null | undefined): id is string {
  return typeof id === "string" && id.startsWith("cus_")
}

function stripeErrorMessage(error: unknown): string {
  if (error && typeof error === "object" && "message" in error && typeof error.message === "string") {
    return error.message
  }
  return "Unknown Stripe error"
}

// The billing period moved from the subscription to its items in newer Stripe
// API versions, so read both locations.
function nextBillingDate(sub: Stripe.Subscription): Date | null {
  const raw = sub as unknown as {
    current_period_end?: number
    items?: { data?: Array<{ current_period_end?: number }> }
  }
  const ts = raw.current_period_end ?? raw.items?.data?.[0]?.current_period_end
  return typeof ts === "number" ? new Date(ts * 1000) : null
}

function entriesProductName(entries: number) {
  return `Watch & Learn - ${entries} ${entries === 1 ? "Entry" : "Entries"}/month`
}

async function loadDonation(id: number) {
  if (!Number.isInteger(id) || id < 1) return null
  const [donor] = await db.select().from(donations).where(eq(donations.id, id)).limit(1)
  return donor ?? null
}

export async function getStripeSubscriptionInfo(donationId: number): Promise<StripeSubscriptionInfo> {
  await requireAdmin()
  const donor = await loadDonation(donationId)
  if (!donor || !isStripeSubscriptionId(donor.stripeSubscriptionId)) return { linked: false }

  const sub = await stripe.subscriptions.retrieve(donor.stripeSubscriptionId)
  const item = sub.items.data[0]
  const next = nextBillingDate(sub)
  return {
    linked: true,
    status: sub.status,
    monthlyCents: item?.price?.unit_amount ?? null,
    nextBillingAt: sub.status === "canceled" || !next ? null : next.toISOString(),
    cancelAtPeriodEnd: Boolean(sub.cancel_at_period_end),
  }
}

export type SubscriberUpdate = {
  name: string
  email: string
  phone: string
  entries: number
  amountDollars: number
}

function parseUpdate(input: SubscriberUpdate) {
  const name = String(input?.name ?? "").trim()
  const email = String(input?.email ?? "").trim()
  const phone = String(input?.phone ?? "").trim()
  const entries = Number(input?.entries)
  const amountCents = Math.round(Number(input?.amountDollars) * 100)

  if (!name || name.length > 200) return { error: "Name is required (max 200 characters)." }
  if (!EMAIL_RE.test(email) || email.length > 254) return { error: "Enter a valid email address." }
  if (phone.length > 40) return { error: "Phone number is too long." }
  if (!Number.isInteger(entries) || entries < 0 || entries > MAX_ENTRIES) {
    return { error: `Entries must be a whole number between 0 and ${MAX_ENTRIES}.` }
  }
  if (!Number.isFinite(amountCents) || amountCents < 0 || amountCents > MAX_AMOUNT_CENTS) {
    return { error: "Enter a valid amount." }
  }
  return { value: { name, email, phone, entries, amountCents } }
}

// Edit a donor's contact details, entries, and monthly price. For a live
// Stripe subscription this updates the Stripe customer, the subscription's
// price (effective from the next billing date, no proration), and the
// product name/metadata so invoices show the new entry count.
export async function updateSubscriber(donationId: number, input: SubscriberUpdate): Promise<Result> {
  await requireAdmin()
  const parsed = parseUpdate(input)
  if ("error" in parsed) return { success: false, error: parsed.error as string }
  const { name, email, phone, entries, amountCents } = parsed.value

  const donor = await loadDonation(donationId)
  if (!donor) return { success: false, error: "Donor not found." }

  const hasLiveSubscription = donor.status === "active" && isStripeSubscriptionId(donor.stripeSubscriptionId)
  const notes: string[] = []

  if (hasLiveSubscription) {
    if (amountCents < STRIPE_MIN_CENTS) {
      return { success: false, error: "Stripe requires a monthly price of at least $0.50." }
    }
    try {
      const sub = await stripe.subscriptions.retrieve(donor.stripeSubscriptionId!)
      if (sub.status === "canceled") {
        return { success: false, error: "This subscription is already cancelled in Stripe." }
      }
      const item = sub.items.data[0]
      if (!item) return { success: false, error: "This Stripe subscription has no billable item." }

      const productId = typeof item.price.product === "string" ? item.price.product : item.price.product.id
      const priceChanged = item.price.unit_amount !== amountCents
      const entriesChanged = entries !== donor.entries

      if (entriesChanged) {
        await stripe.products.update(productId, { name: entriesProductName(entries) })
      }
      if (priceChanged || entriesChanged) {
        await stripe.subscriptions.update(sub.id, {
          metadata: { ...sub.metadata, entries: String(entries) },
          ...(priceChanged
            ? {
                proration_behavior: "none" as const,
                items: [
                  {
                    id: item.id,
                    price_data: {
                      currency: item.price.currency,
                      product: productId,
                      unit_amount: amountCents,
                      recurring: { interval: item.price.recurring?.interval ?? "month" },
                    },
                  },
                ],
              }
            : {}),
        })
      }
      if (priceChanged) notes.push("New price starts on the next billing date.")
    } catch (error) {
      console.error("[admin] Stripe subscription update failed:", stripeErrorMessage(error))
      return { success: false, error: `Stripe rejected the change: ${stripeErrorMessage(error)}` }
    }
  }

  const contactChanged = name !== donor.name || email !== donor.email || phone !== (donor.phone ?? "")
  if (contactChanged && isStripeCustomerId(donor.stripeCustomerId)) {
    try {
      await stripe.customers.update(donor.stripeCustomerId, { name, email, phone })
    } catch (error) {
      console.error("[admin] Stripe customer update failed:", stripeErrorMessage(error))
      return { success: false, error: `Stripe rejected the contact update: ${stripeErrorMessage(error)}` }
    }
  }

  await db
    .update(donations)
    .set({ name, email, phone: phone || null, entries, amountCents, updatedAt: new Date() })
    .where(eq(donations.id, donor.id))

  revalidatePath("/admin")
  return { success: true, message: notes.join(" ") || undefined }
}

// Cancel a monthly donor. Stripe subscriptions are cancelled immediately in
// Stripe (no further charges); manual monthly donors are just marked cancelled.
export async function cancelSubscriber(donationId: number): Promise<Result> {
  await requireAdmin()
  const donor = await loadDonation(donationId)
  if (!donor) return { success: false, error: "Donor not found." }
  if (donor.status !== "active") return { success: false, error: "Only active monthly donors can be cancelled." }

  if (isStripeSubscriptionId(donor.stripeSubscriptionId)) {
    try {
      await stripe.subscriptions.cancel(donor.stripeSubscriptionId)
    } catch (error) {
      // Treat "already cancelled in Stripe" as success so the dashboard catches up.
      let alreadyCancelled = false
      try {
        const sub = await stripe.subscriptions.retrieve(donor.stripeSubscriptionId)
        alreadyCancelled = sub.status === "canceled"
      } catch {
        alreadyCancelled = false
      }
      if (!alreadyCancelled) {
        console.error("[admin] Stripe cancel failed:", stripeErrorMessage(error))
        return { success: false, error: `Stripe could not cancel this subscription: ${stripeErrorMessage(error)}` }
      }
    }
  }

  const now = new Date()
  await db
    .update(donations)
    .set({ status: "cancelled", cancelledAt: now, updatedAt: now })
    .where(eq(donations.id, donor.id))

  revalidatePath("/admin")
  return { success: true }
}
