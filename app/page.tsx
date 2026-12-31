import { Navbar } from "@/components/navbar"
import { Hero } from "@/components/hero"
import { HowItWorks } from "@/components/how-it-works"
import { DonationTiers } from "@/components/donation-tiers"
import { About } from "@/components/about"
import { Winners } from "@/components/winners"
import { Footer } from "@/components/footer"
import { StickyDonateButton } from "@/components/sticky-donate-button"
import { ReferralCapture } from "@/components/referral-capture"
import { PromoPopup } from "@/components/promo-popup"
import { SalesChat } from "@/components/sales-chat"

// Always render fresh so the live entry counter reflects the current database
export const dynamic = "force-dynamic"

export default function Home() {
  return (
    <main>
      <ReferralCapture />
      <PromoPopup />
      <Navbar />
      <Hero />
      <HowItWorks />
      <DonationTiers />
      <Winners />
      <About />
      <Footer />
      <StickyDonateButton />
      <SalesChat />
    </main>
  )
}
