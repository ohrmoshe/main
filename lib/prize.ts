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
export const CURRENT_PRIZE: Prize | null = {
  name: "Rolex GMT-Master II",
  shortName: "Rolex GMT-Master II",
  details: "Ref. 126710BLNR · Oyster, 40 mm · Oystersteel",
  description:
    "Rolex's iconic pilot's watch, built to show two time zones at once, with the blue-and-black Cerachrom bezel collectors call the \"Batman.\"",
  highlights: ["Second time zone", "Blue and black ceramic bezel", "40 mm Oystersteel case"],
  image: "/images/rolex-gmt-master-ii-126710blnr.avif",
  imageAlt: "Rolex GMT-Master II 40mm reference 126710BLNR in Oystersteel with blue and black bezel",
  valueUsd: 17000,
  previousValueUsd: 28000,
}

// The /sahar page runs its own separate drawing with its own prize.
export const SAHAR_PRIZE: Prize | null = {
  name: "Rolex Day-Date 40",
  shortName: "Rolex Day-Date 40",
  details: "Ref. 228235 · Oyster, 40 mm · Everose gold",
  description:
    "Rolex's flagship \"President\" watch, showing the day spelled out in full and the date, cast in 18 ct Everose gold.",
  highlights: ["Day and date display", "18 ct Everose gold", "40 mm Oyster case"],
  image: "/images/rolex-day-date-40-228235-everose.avif",
  imageAlt: "Rolex Day-Date 40 reference 228235 in 18 ct Everose gold",
  valueUsd: 62200,
  previousValueUsd: 0,
}

export const PRIZE_TBD_LABEL = "To Be Determined"

export function formatUsd(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`
}

export const PRIZE_VALUE_LABEL: string | null = CURRENT_PRIZE ? formatUsd(CURRENT_PRIZE.valueUsd) : null

export const SAHAR_PRIZE_VALUE_LABEL: string | null = SAHAR_PRIZE ? formatUsd(SAHAR_PRIZE.valueUsd) : null

const increase = CURRENT_PRIZE ? CURRENT_PRIZE.valueUsd - CURRENT_PRIZE.previousValueUsd : 0
export const PRIZE_INCREASE_LABEL: string | null = increase > 0 ? formatUsd(increase) : null
