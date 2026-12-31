import { renderOgCard } from '@/lib/og-card'

export const alt = 'Watch & Learn | Monthly watch drawing supporting Torah learning'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function OpengraphImage() {
  return renderOgCard({
    eyebrow: 'Support a Kollel · Win a watch',
    tagline: 'Enter the monthly drawing, drawn live on Zoom, and support Torah learning.',
  })
}
