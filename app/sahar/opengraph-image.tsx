import { renderOgCard } from '@/lib/og-card'
import { SAHAR_PRIZE, SAHAR_PRIZE_VALUE_LABEL } from '@/lib/prize'

export const alt = SAHAR_PRIZE
  ? `Watch & Learn | Support a Kollel and win a ${SAHAR_PRIZE_VALUE_LABEL} ${SAHAR_PRIZE.shortName}`
  : 'Watch & Learn | One-time donation supporting Torah learning'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function SaharOpengraphImage() {
  return renderOgCard({
    eyebrow: SAHAR_PRIZE_VALUE_LABEL
      ? `Support a Kollel · Win a ${SAHAR_PRIZE_VALUE_LABEL} watch`
      : 'Support a Kollel · Win a watch',
    tagline: 'A one-time gift supporting Torah learning, drawn live on Zoom.',
    prize: SAHAR_PRIZE,
    valueLabel: SAHAR_PRIZE_VALUE_LABEL,
  })
}
