import { pgTable, serial, text, integer, timestamp, boolean } from "drizzle-orm/pg-core"

export const donations = pgTable("donations", {
  id: serial("id").primaryKey(),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id").unique(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  addressLine1: text("address_line1"),
  addressCity: text("address_city"),
  addressState: text("address_state"),
  addressPostalCode: text("address_postal_code"),
  addressCountry: text("address_country"),
  entries: integer("entries").notNull(),
  // Promo bonus entries that count toward ONLY one specific drawing (bonusEntriesUntil).
  // After that drawing passes, the bonus expires and the donor reverts to base `entries`.
  bonusEntries: integer("bonus_entries").notNull().default(0),
  bonusEntriesUntil: timestamp("bonus_entries_until"),
  amountCents: integer("amount_cents").notNull(),
  status: text("status").notNull().default("active"),
  emailConsent: boolean("email_consent").default(false),
  smsConsent: boolean("sms_consent").default(false),
  referralCode: text("referral_code"),
  // Landing page the donation came from ("sahar" counts toward the /sahar ticket cap).
  source: text("source"),
  // Manual monthly donations can run for a fixed number of months. `monthsLimit`
  // is that number (null = no limit), `monthsRecorded` is how many monthly
  // charges have been recorded so far, and `endsAt` is the cutoff of the last
  // drawing the donor is entered in.
  monthsLimit: integer("months_limit"),
  monthsRecorded: integer("months_recorded").notNull().default(0),
  endsAt: timestamp("ends_at"),
  createdAt: timestamp("created_at").defaultNow(),
  cancelledAt: timestamp("cancelled_at"),
  updatedAt: timestamp("updated_at").defaultNow(),
})

export const affiliates = pgTable("affiliates", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  code: text("code").notNull().unique(),
  notes: text("notes"),
  // Salted scrypt hash of the affiliate's portal password. Null = no portal access yet.
  passwordHash: text("password_hash"),
  createdAt: timestamp("created_at").defaultNow(),
})

// One row per individual charge (initial subscription payment, each recurring
// renewal, one-time payments, and manual entries). This is separate from
// `donations`, which holds one row per donor/subscription. Every Stripe charge
// becomes its own transaction so the admin can see recurring revenue over time.
export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  // Optional link back to the donor record this charge belongs to.
  donationId: integer("donation_id"),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  // Unique per Stripe invoice — used to dedupe recurring charges.
  stripeInvoiceId: text("stripe_invoice_id").unique(),
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  stripeChargeId: text("stripe_charge_id"),
  name: text("name").notNull().default(""),
  email: text("email").notNull().default(""),
  amountCents: integer("amount_cents").notNull().default(0),
  entries: integer("entries").notNull().default(0),
  // "subscription_initial" | "subscription_renewal" | "one_time" | "manual"
  type: text("type").notNull().default("subscription_renewal"),
  status: text("status").notNull().default("paid"),
  // The 15th-to-15th billing window this charge counts toward, e.g. "2026-06".
  billingMonth: text("billing_month").notNull().default(""),
  referralCode: text("referral_code"),
  chargedAt: timestamp("charged_at"),
  createdAt: timestamp("created_at").defaultNow(),
})

// Win-back offer links. Each row is a single, secret, one-time-use link an
// admin generates and sends to a cancelled donor. The random `token` is the
// only thing the URL exposes; redeeming it (a successful subscription checkout)
// flips `redeemed` so the link can never be used again.
export const offerLinks = pgTable("offer_links", {
  id: serial("id").primaryKey(),
  token: text("token").notNull().unique(),
  // Optional admin note, e.g. the customer's name so you know who a link is for.
  label: text("label"),
  redeemed: boolean("redeemed").notNull().default(false),
  redeemedEmail: text("redeemed_email"),
  redeemedSubscriptionId: text("redeemed_subscription_id"),
  redeemedAt: timestamp("redeemed_at"),
  createdAt: timestamp("created_at").defaultNow(),
})

export const wheelNumbers = pgTable("wheel_numbers", {
  number: integer("number").primaryKey(),
  donorName: text("donor_name"),
  donorEmail: text("donor_email"),
  donorPhone: text("donor_phone"),
  amountCents: integer("amount_cents").notNull(),
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  referralCode: text("referral_code"),
  createdAt: timestamp("created_at").defaultNow(),
})

// History of past prize-wheel rounds. When a new round starts, every spin from
// the finished round is copied here and removed from `wheel_numbers` so its
// number becomes available again. Donations/transactions are never touched —
// this is purely the record of which number each donor landed on and when.
export const wheelNumberArchive = pgTable("wheel_number_archive", {
  id: serial("id").primaryKey(),
  // Human-readable name of the round these spins belonged to, e.g. "Round 1".
  roundLabel: text("round_label").notNull().default(""),
  number: integer("number").notNull(),
  donorName: text("donor_name"),
  donorEmail: text("donor_email"),
  donorPhone: text("donor_phone"),
  amountCents: integer("amount_cents").notNull().default(0),
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  referralCode: text("referral_code"),
  // When the donor originally spun (carried over from wheel_numbers.created_at).
  spunAt: timestamp("spun_at"),
  archivedAt: timestamp("archived_at").defaultNow(),
})
