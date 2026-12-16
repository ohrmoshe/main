export type Prize = {
  name: string
  shortName: string
  details: string
  description: string
  highlights: string[]
  image: string
  imageAlt: string
  valueUsd: number
  previousValueUsd: number
}

// This month's prize. Set to `null` while the prize is still to be determined —
// the site then shows "To Be Determined" instead of a watch, image, and value.
// When a watch is chosen, fill in every field. `previousValueUsd` is the
// advertised value of the watch drawn the month before, and the "more than last
// month" line only shows while this month's value is higher.
export const CURRENT_PRIZE = null as Prize | null

export const PRIZE_TBD_LABEL = "To Be Determined"

export function formatUsd(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`
}

export const PRIZE_VALUE_LABEL: string | null = CURRENT_PRIZE ? formatUsd(CURRENT_PRIZE.valueUsd) : null

const increase = CURRENT_PRIZE ? CURRENT_PRIZE.valueUsd - CURRENT_PRIZE.previousValueUsd : 0
export const PRIZE_INCREASE_LABEL: string | null = increase > 0 ? formatUsd(increase) : null
