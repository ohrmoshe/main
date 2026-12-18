import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { ImageResponse } from 'next/og'
import sharp from 'sharp'
import { CURRENT_PRIZE } from '@/lib/prize'

export const alt = 'watchNlearn.org | Monthly watch drawing supporting Torah learning'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const GREEN_DARK = '#123636'
const GREEN = '#1a4a4a'
const GOLD = '#c89b5c'
const GOLD_LIGHT = '#e1c08d'
const CREAM = '#f7f1e8'
const CREAM_SOFT = '#fbf8f2'

// Satori cannot decode AVIF (the prize photos are AVIF), so every image is
// re-encoded to a small PNG data URI first.
async function toPngDataUri(publicPath: string, width: number, height: number) {
  const file = await readFile(path.join(process.cwd(), 'public', publicPath))
  const png = await sharp(file)
    .resize(width, height, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer()
  return `data:image/png;base64,${png.toString('base64')}`
}

function hasUsablePrize(prize: typeof CURRENT_PRIZE): prize is NonNullable<typeof CURRENT_PRIZE> {
  if (!prize) return false
  const name = prize.name?.trim() ?? ''
  if (!name || /^(tbd|to be determined)$/i.test(name)) return false
  return Boolean(prize.image)
}

export default async function OpengraphImage() {
  const background = `linear-gradient(135deg, ${GREEN}, ${GREEN_DARK})`
  const fontFamily = 'sans-serif'

  if (!hasUsablePrize(CURRENT_PRIZE)) {
    const logo = await toPngDataUri('images/watchnlearn-logo.png', 560, 280)

    return new ImageResponse(
      (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background,
            fontFamily,
            border: `6px solid ${GOLD}`,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} width={560} height={280} alt="" />
          <div
            style={{
              display: 'flex',
              marginTop: 36,
              fontSize: 40,
              letterSpacing: 2,
              color: GOLD_LIGHT,
            }}
          >
            Monthly watch drawing · Support Torah learning
          </div>
          <div
            style={{
              display: 'flex',
              marginTop: 28,
              fontSize: 34,
              fontWeight: 700,
              color: CREAM,
            }}
          >
            watchNlearn.org
          </div>
        </div>
      ),
      { ...size },
    )
  }

  const prize = CURRENT_PRIZE
  const watchImage = await toPngDataUri(prize.image.replace(/^\//, ''), 480, 480)
  const nameSize = prize.name.length > 22 ? 62 : 74

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          background,
          fontFamily,
          border: `6px solid ${GOLD}`,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            flex: 1,
            padding: '64px 24px 64px 72px',
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: 38,
              fontWeight: 700,
              color: GOLD_LIGHT,
            }}
          >
            watchNlearn.org
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div
              style={{
                display: 'flex',
                fontSize: 24,
                fontWeight: 700,
                letterSpacing: 5,
                textTransform: 'uppercase',
                color: GOLD,
              }}
            >
              This month&apos;s prize
            </div>
            <div
              style={{
                display: 'flex',
                marginTop: 18,
                fontSize: nameSize,
                lineHeight: 1.05,
                color: CREAM,
              }}
            >
              {prize.name}
            </div>
          </div>

          <div style={{ display: 'flex', fontSize: 28, color: CREAM, opacity: 0.8 }}>
            Monthly watch drawing · Support Torah learning
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 500,
            padding: '56px 56px 56px 0',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 444,
              height: 444,
              borderRadius: 32,
              background: CREAM_SOFT,
              boxShadow: `0 0 0 3px ${GOLD}`,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={watchImage} width={400} height={400} alt="" style={{ objectFit: 'contain' }} />
          </div>
        </div>
      </div>
    ),
    { ...size },
  )
}
