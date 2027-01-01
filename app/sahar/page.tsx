import type { Metadata } from "next"
import { Navbar } from "@/components/navbar"
import { SaharHero } from "@/components/sahar-hero"
import { HowItWorks } from "@/components/how-it-works"
import { SaharTiers } from "@/components/sahar-tiers"
import { Winners } from "@/components/winners"
import { About } from "@/components/about"
import { Footer } from "@/components/footer"
import { ReferralCapture } from "@/components/referral-capture"
import { getSaharTicketsRemaining } from "@/lib/sahar-tickets"

const TITLE = "One-Time Donation | Watch & Learn"
const DESCRIPTION =
  "Make a one-time donation supporting Torah learning, with entries in this watch drawing only."

// Open Graph and Twitter are set in full because the layout's versions mention monthly gifts.
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/sahar" },
  openGraph: {
    type: "website",
    url: "/sahar",
    siteName: "watchNlearn.org",
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
}

// The ticket counter must reflect every purchase, so render on each request.
export const dynamic = "force-dynamic"

export default async function SaharPage() {
  const tickets = await getSaharTicketsRemaining()

  return (
    <main>
      <ReferralCapture />
      <Navbar />
      <SaharHero remaining={tickets.remaining} cap={tickets.cap} />
      <HowItWorks oneTime />
      <SaharTiers remaining={tickets.remaining} cap={tickets.cap} />
      <Winners />
      <About />
      <Footer oneTime />
    </main>
  )
}
