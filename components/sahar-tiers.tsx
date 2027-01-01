"use client"

import { useState } from "react"
import { createSaharCheckout } from "@/app/actions/stripe"
import { SAHAR_TIERS, type SaharTier } from "@/lib/products"
import { ConsentModal } from "./consent-modal"
import { SweepstakesDisclosure } from "./sweepstakes-disclosure"
import { TicketCounter } from "./ticket-counter"

export function SaharTiers({ remaining, cap }: { remaining: number; cap: number }) {
  return (
    <section className="py-10 md:py-16 px-5 lg:px-0 bg-teal text-cream scroll-mt-16" id="donate">
      <div className="w-full max-w-[1180px] mx-auto">
        <div className="text-center max-w-[740px] mx-auto mb-7 md:mb-8">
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

        <TicketCounter remaining={remaining} cap={cap} className="max-w-[320px] mx-auto mb-7 md:mb-8" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-[960px] mx-auto">
          {SAHAR_TIERS.map((tier) => (
            <Tier key={tier.id} tier={tier} remaining={remaining} />
          ))}
        </div>

        <SweepstakesDisclosure className="mt-8 max-w-[760px] mx-auto" />
        <p className="text-center text-cream/70 mt-5 text-sm">
          Kollel Ohr Moshe is a 501(c)(3) organization
        </p>
      </div>
    </section>
  )
}

function Tier({ tier, remaining }: { tier: SaharTier; remaining: number }) {
  const available = tier.entries <= remaining
  const unavailableLabel = remaining <= 0 ? "Sold Out" : `Only ${remaining.toLocaleString("en-US")} left`
  const [loading, setLoading] = useState(false)
  const [showConsentModal, setShowConsentModal] = useState(false)
  const price = tier.priceInCents / 100
  const entryLabel = tier.entries === 1 ? "Entry" : "Entries"

  const handleDonate = async (consent: { email: boolean; sms: boolean }) => {
    setLoading(true)
    try {
      const result = await createSaharCheckout(tier.id, consent)
      if ("error" in result && result.error) {
        alert(result.error)
        window.location.reload()
        return
      }
      if (result.url) window.location.href = result.url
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
        className={`relative rounded-[22px] sm:rounded-[28px] p-5 sm:p-6 flex flex-col border sm:min-h-[260px] ${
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
        <div className="font-heading text-[2.8rem] sm:text-[3.4rem] leading-none my-2.5">${price}</div>
        <p className="text-cream/80 text-[0.94rem] mb-4 text-pretty">
          One-time donation. {tier.entries} {tier.entries === 1 ? "entry" : "entries"} in this drawing only.
        </p>
        <button
          type="button"
          onClick={() => setShowConsentModal(true)}
          disabled={loading || !available}
          className="mt-auto w-full rounded-full px-4 py-3 text-sm font-bold text-teal2 transition-transform hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0"
          style={{
            background: "linear-gradient(135deg, var(--gold), var(--gold2))",
            boxShadow: "0 12px 30px rgba(200,155,92,0.32)",
          }}
        >
          {!available ? unavailableLabel : loading ? "Processing..." : `Donate $${price}`}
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
