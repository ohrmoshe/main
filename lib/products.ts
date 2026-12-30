export interface SubscriptionTier {
  id: string
  label: string
  entries: number
  priceInCents: number
  pricePerEntry: number
  savings?: string
  description: string
  featured?: boolean
  bestValue?: boolean
}

export const SUBSCRIPTION_TIERS: SubscriptionTier[] = [
  {
    id: "tier-1-entry",
    label: "Supporter",
    entries: 1,
    priceInCents: 3600,
    pricePerEntry: 36,
    description: "As a thank-you for your gift, one entry into each monthly drawing.",
  },
  {
    id: "tier-3-entries",
    label: "Partner",
    entries: 3,
    priceInCents: 7200,
    pricePerEntry: 24,
    description: "As a thank-you for your gift, three entries into each monthly drawing.",
    featured: true,
  },
  {
    id: "tier-8-entries",
    label: "Sponsor",
    entries: 8,
    priceInCents: 18000,
    pricePerEntry: 22.5,
    description: "As a thank-you for your gift, eight entries into each monthly drawing.",
  },
  {
    id: "tier-18-entries",
    label: "Benefactor",
    entries: 18,
    priceInCents: 36000,
    pricePerEntry: 20,
    description: "As a thank-you for your gift, eighteen entries into each monthly drawing.",
  },
]

// --- Win-back offer (special retention links for cancelled donors) ---
// The base "Supporter" tier drops from $36 to $26. Every other tier gets a
// flat 10% discount. Entry counts stay exactly the same as the normal tiers.
export const WINBACK_BASE_PRICE_CENTS = 2600 // $36 -> $26
export const WINBACK_OTHER_DISCOUNT = 0.1 // 10% off all other tiers

export interface WinbackTier extends SubscriptionTier {
  originalPriceInCents: number
}

export function getWinbackTier(tierId: string): WinbackTier | null {
  const tier = SUBSCRIPTION_TIERS.find((t) => t.id === tierId)
  if (!tier) return null
  const isBase = tier.id === "tier-1-entry"
  const priceInCents = isBase
    ? WINBACK_BASE_PRICE_CENTS
    : Math.round(tier.priceInCents * (1 - WINBACK_OTHER_DISCOUNT))
  return {
    ...tier,
    priceInCents,
    pricePerEntry: Math.round((priceInCents / 100 / tier.entries) * 100) / 100,
    originalPriceInCents: tier.priceInCents,
  }
}

export function getWinbackTiers(): WinbackTier[] {
  return SUBSCRIPTION_TIERS.map((t) => getWinbackTier(t.id)!)
}

// Master switch for one-time entries (the prize wheel and one-time checkout).
// While `false` the wheel is hidden across the site and the server refuses new
// one-time charges, so new entries come from monthly plans only. One-time
// payments that were already made still count toward their drawing.
export const ONE_TIME_ENTRY_ENABLED: boolean = false
export const ONE_TIME_ENTRY_CLOSED_MESSAGE =
  "One-time donation entries are closed. You can still enter with a monthly plan, or free by mail (see Official Rules)."

// One-time single ticket price: $42
export const ONE_TIME_PRICE_CENTS = 4200

// Prize wheel: numbers 1 through 299, each sold only once. Number = dollar amount.
export const WHEEL_MAX = 299

// One-time custom amount rate: $42 per entry
export const CUSTOM_PRICE_PER_ENTRY_CENTS = 4200

// Monthly custom amount rate: $20 per entry (only above $360)
export const MONTHLY_CUSTOM_PRICE_PER_ENTRY_CENTS = 2000
export const MONTHLY_CUSTOM_MIN_AMOUNT_CENTS = 36000 // must be above $360

export function calculateCustomTier(amountCents: number): { entries: number; amountCents: number } | null {
  if (amountCents < CUSTOM_PRICE_PER_ENTRY_CENTS) return null
  const entries = Math.floor(amountCents / CUSTOM_PRICE_PER_ENTRY_CENTS)
  return { entries, amountCents: entries * CUSTOM_PRICE_PER_ENTRY_CENTS }
}

export function calculateMonthlyCustomTier(amountCents: number): { entries: number; amountCents: number } | null {
  // Only eligible for entries if the amount is above $360
  if (amountCents <= MONTHLY_CUSTOM_MIN_AMOUNT_CENTS) return null
  const entries = Math.floor(amountCents / MONTHLY_CUSTOM_PRICE_PER_ENTRY_CENTS)
  if (entries < 1) return null
  // Charge the actual amount entered; entries are based on amount ÷ 20
  return { entries, amountCents }
}

// --- /sahar page: one-time donations for the current drawing only ---
// No recurring billing. Prices are fixed here and looked up by id on the server;
// the browser never sends an amount.
export interface SaharTier {
  id: string
  entries: number
  priceInCents: number
  featured?: boolean
}

export const SAHAR_TIERS: SaharTier[] = [
  { id: "sahar-1-entry", entries: 1, priceInCents: 18000 },
  { id: "sahar-3-entries", entries: 3, priceInCents: 26000, featured: true },
  { id: "sahar-5-entries", entries: 5, priceInCents: 36000 },
]
