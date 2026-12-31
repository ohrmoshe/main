import { renderOgCard } from '@/lib/og-card'

export const alt = 'Watch & Learn | One-time donation supporting Torah learning'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function SaharOpengraphImage() {
  return renderOgCard({
    eyebrow: 'One-time donation · Win a watch',
    tagline: 'A single gift supporting Torah learning, with entries in this drawing only.',
  })
}
