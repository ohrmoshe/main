import { Analytics } from '@vercel/analytics/next'
import type { Metadata } from 'next'
import localFont from 'next/font/local'
import './globals.css'

// Self-hosted to avoid an intermittent Turbopack next/font/google resolution
// failure ('@vercel/turbopack-next/internal/font/google/font'). These are the
// latin-subset variable woff2 files for the same families/weights.
const cormorant = localFont({
  src: [
    {
      path: './fonts/cormorant-garamond-latin.woff2',
      weight: '300 600',
      style: 'normal',
    },
    {
      path: './fonts/cormorant-garamond-latin-italic.woff2',
      weight: '300 600',
      style: 'italic',
    },
  ],
  display: 'swap',
  variable: '--font-heading',
})

const jost = localFont({
  src: [
    {
      path: './fonts/jost-latin.woff2',
      weight: '300 600',
      style: 'normal',
    },
  ],
  display: 'swap',
  variable: '--font-sans',
})

const SITE_TITLE = 'Watch & Learn | Monthly watch drawing supporting Torah learning'
const SITE_DESCRIPTION =
  "This month's prize is drawn live on Zoom. Your monthly gift supports a Kollel of Torah learning, or you can enter free by mail."

export const metadata: Metadata = {
  metadataBase: new URL('https://watchnlearn.org'),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  alternates: {
    // Relative so each page (e.g. /terms) canonicalizes to its own URL.
    canonical: './',
  },
  openGraph: {
    type: 'website',
    siteName: 'watchNlearn.org',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: './',
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  icons: {
    icon: '/favicon.png',
    apple: '/favicon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jost.variable} bg-background`}>
      <body className="font-sans antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
