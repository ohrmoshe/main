"use client"

import { useState } from "react"
import { createSaharCheckout } from "@/app/actions/stripe"
import { SAHAR_TIERS, type SaharTier } from "@/lib/products"
import { ConsentModal } from "./consent-modal"
import { SweepstakesDisclosure } from "./sweepstakes-disclosure"

export function SaharTiers() {
  return (
    <section className="py-16 md:py-20 px-5 lg:px-0 bg-teal text-cream" id="donate">
      <div className="w-full max-w-[1180px] mx-auto">
        <div className="text-center max-w-[740px] mx-auto mb-10">
          <div className="text-[0.76rem] font-extrabold tracking-[0.16em] uppercase text-gold mb-2.5">
            One-Time Donation
          </div>
          <h2 className="font-heading text-[clamp(2rem,3.5vw,3rem)] font-light leading-none tracking-[-0.035em] mb-3 text-balance">
            Choose Your Entries
          </h2>
          <p className="text-cream/75 text-[1.02rem] leading-relaxed text-pretty">
            A single gift supporting Torah learning, with entries in this drawing only. There is nothing to
            subscribe to and you will not be charged again.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-[960px] mx-auto">
          {SAHAR_TIERS.map((tier) => (
            <Tier key={tier.id} tier={tier} />
          ))}
        </div>

        <SweepstakesDisclosure className="mt-10 max-w-[760px] mx-auto" />
        <p className="text-center text-cream/70 mt-6 text-sm">
          Kollel Ohr Moshe is a 501(c)(3) organization
        </p>
      </div>
    </section>
  )
}

function Tier({ tier }: { tier: SaharTier }) {
  const [loading, setLoading] = useState(false)
  const [showConsentModal, setShowConsentModal] = useState(false)
  const price = tier.priceInCents / 100
  const entryLabel = tier.entries === 1 ? "Entry" : "Entries"

  const handleDonate = async (consent: { email: boolean; sms: boolean }) => {
    setLoading(true)
    try {
      const { url } = await createSaharCheckout(tier.id, consent)
      if (url) window.location.href = url
    } catch (error) {
      console.error("Checkout error:", error)
      alert("Something went wrong. Please try again.")
    } finally {
      setLoading(false)
      setShowConsentModal(false)
    }
  }

  return (
    <>
      <article
        className={`relative rounded-[28px] p-6 flex flex-col border min-h-[280px] ${
          tier.featured ? "bg-cream/[0.14] border-gold" : "bg-cream/[0.08] border-cream/15"
        }`}
      >
        {tier.featured && (
          <div className="absolute -top-3 left-6 bg-gold text-teal2 text-xs font-extrabold rounded-full px-2.5 py-1.5">
            Most Popular
          </div>
        )}
        <div className="font-heading text-[1.35rem] text-gold2 leading-tight mt-1">
          {tier.entries} {entryLabel}
        </div>
        <div className="font-heading text-[3.4rem] leading-none my-3">${price}</div>
        <p className="text-cream/80 text-[0.94rem] mb-5 text-pretty">
          One-time donation. {tier.entries} {tier.entries === 1 ? "entry" : "entries"} in this drawing only.
        </p>
        <button
          type="button"
          onClick={() => setShowConsentModal(true)}
          disabled={loading}
          className="mt-auto w-full rounded-full px-4 py-3 text-sm font-bold text-teal2 transition-transform hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0"
          style={{
            background: "linear-gradient(135deg, var(--gold), var(--gold2))",
            boxShadow: "0 12px 30px rgba(200,155,92,0.32)",
          }}
        >
          {loading ? "Processing..." : `Donate $${price}`}
        </button>
      </article>

      <ConsentModal
        isOpen={showConsentModal}
        onClose={() => setShowConsentModal(false)}
        onSubmit={handleDonate}
        planDetails={{ entries: tier.entries, price, isOneTime: true, context: tier.id }}
      />
    </>
  )
}
