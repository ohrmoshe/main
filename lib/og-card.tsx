import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { ImageResponse } from 'next/og'
import { CURRENT_PRIZE, PRIZE_VALUE_LABEL, type Prize } from '@/lib/prize'

export const OG_SIZE = { width: 1200, height: 630 }

const GREEN_DARK = '#0f2e2e'
const GOLD = '#c89b5c'
const GOLD_LIGHT = '#e1c08d'
const CREAM = '#f7f1e8'
const CREAM_SOFT = '#fbf8f2'

// Satori cannot decode AVIF or WebP, so the card reads small pre-converted
// JPEG/PNG copies from public/images/og/ and the page background JPEG.
async function readDataUri(segments: string[], mime: 'image/jpeg' | 'image/png') {
  try {
    const file = await readFile(path.join(process.cwd(), ...segments))
    return `data:${mime};base64,${file.toString('base64')}`
  } catch {
    return null
  }
}

async function readFont(fileName: string) {
  return readFile(path.join(process.cwd(), 'app', 'fonts', 'og', fileName))
}

type OgCardOptions = {
  eyebrow: string
  tagline: string
  prize?: Prize | null
  valueLabel?: string | null
}

export async function renderOgCard({
  eyebrow,
  tagline,
  prize = CURRENT_PRIZE,
  valueLabel = PRIZE_VALUE_LABEL,
}: OgCardOptions) {
  const prizePhoto = prize
    ? await readDataUri(
        ['public', 'images', 'og', `${path.basename(prize.image, path.extname(prize.image))}.jpg`],
        'image/jpeg',
      )
    : null
  const background = await readDataUri(['public', 'images', 'hero-movement.jpg'], 'image/jpeg')

  const [serif, sans, sansBold] = await Promise.all([
    readFont('cormorant-garamond-latin-500-normal.woff'),
    readFont('jost-latin-500-normal.woff'),
    readFont('jost-latin-600-normal.woff'),
  ])

  const showPrize = Boolean(prize && prizePhoto)

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          backgroundColor: GREEN_DARK,
          fontFamily: 'Jost',
        }}
      >
        {background ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={background}
            alt=""
            width={1200}
            height={630}
            style={{ position: 'absolute', top: 0, left: 0, width: 1200, height: 630, objectFit: 'cover' }}
          />
        ) : null}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            display: 'flex',
            backgroundImage: `linear-gradient(100deg, rgba(15,46,46,0.97) 0%, rgba(15,46,46,0.9) 55%, rgba(15,46,46,0.7) 100%)`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 18,
            left: 18,
            width: 1164,
            height: 594,
            display: 'flex',
            border: `2px solid ${GOLD}`,
            opacity: 0.55,
          }}
        />

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            flex: 1,
            padding: showPrize ? '0 24px 0 84px' : '0 84px',
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: 22,
              fontWeight: 600,
              letterSpacing: 4,
              textTransform: 'uppercase',
              color: GOLD,
            }}
          >
            {eyebrow}
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              marginTop: 26,
              fontFamily: 'Cormorant Garamond',
              fontSize: 96,
              lineHeight: 1,
              color: CREAM,
            }}
          >
            <div style={{ display: 'flex' }}>Timeless Watches.</div>
            <div style={{ display: 'flex', color: GOLD_LIGHT }}>Eternal Impact.</div>
          </div>
          <div style={{ display: 'flex', marginTop: 30, fontSize: 28, lineHeight: 1.35, color: CREAM, opacity: 0.88 }}>
            {tagline}
          </div>
          <div style={{ display: 'flex', marginTop: 34 }}>
            <div
              style={{
                display: 'flex',
                padding: '14px 28px',
                borderRadius: 999,
                backgroundColor: GOLD,
                color: GREEN_DARK,
                fontSize: 26,
                fontWeight: 600,
              }}
            >
              watchNlearn.org
            </div>
          </div>
        </div>

        {showPrize && prize && prizePhoto ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              width: 440,
              paddingRight: 72,
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                width: 368,
                padding: 12,
                borderRadius: 28,
                border: `2px solid ${GOLD}`,
                backgroundColor: 'rgba(15,46,46,0.85)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 344,
                  height: 344,
                  borderRadius: 18,
                  backgroundColor: CREAM_SOFT,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={prizePhoto} width={310} height={310} alt="" style={{ objectFit: 'contain' }} />
              </div>
              <div
                style={{
                  display: 'flex',
                  marginTop: 16,
                  fontFamily: 'Cormorant Garamond',
                  fontSize: 38,
                  color: CREAM,
                }}
              >
                {prize.shortName}
              </div>
              {valueLabel ? (
                <div style={{ display: 'flex', marginTop: 2, marginBottom: 6, fontSize: 24, color: GOLD_LIGHT }}>
                  {`${valueLabel} value`}
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Cormorant Garamond', data: serif, weight: 500, style: 'normal' },
        { name: 'Jost', data: sans, weight: 500, style: 'normal' },
        { name: 'Jost', data: sansBold, weight: 600, style: 'normal' },
      ],
    },
  )
}
