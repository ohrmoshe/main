"use client"

import { useState } from "react"
import { X, ExternalLink } from "lucide-react"
import { PledgerModal } from "./pledger-modal"
import { DonorsFundModal } from "./donors-fund-modal"
import { SolaCardModal, solaCardsEnabled } from "./sola-card-modal"
import type { DonorsFundPlan } from "@/app/actions/donors-fund"

const OJC_FUND_URL = "https://secure.ojccardpaymentsite.org/MQAAADYAAAA0AAAAMAAAADYAAAA="

interface ConsentModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (consent: { email: boolean; sms: boolean }) => void
  planDetails: {
    entries: number
    price: number
    isOneTime?: boolean
    // Short label identifying the picked plan (tier id, "monthly-custom", …).
    // Carried through Pledger so the donation is credited to the right tier.
    context?: string
    // Full monthly price charged by The Donors' Fund (no first-month promo).
    fullMonthlyPrice?: number
  }
  // When set, offers The Donors' Fund as a payment option for this plan.
  donorsFundPlan?: DonorsFundPlan
}

export function ConsentModal({ isOpen, onClose, onSubmit, planDetails, donorsFundPlan }: ConsentModalProps) {
  const [showDonorsFund, setShowDonorsFund] = useState(false)
  const [emailConsent, setEmailConsent] = useState(false)
  const [smsConsent, setSmsConsent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showPledger, setShowPledger] = useState(false)
  const [showSola, setShowSola] = useState(false)

  if (!isOpen) return null

  const handleSubmit = () => {
    setLoading(true)
    onSubmit({ email: emailConsent, sms: smsConsent })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-cream border border-gold/30 p-8 max-w-md w-full mx-4 shadow-2xl">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-teal/50 hover:text-teal transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="text-[0.6rem] tracking-[0.4em] uppercase text-gold mb-2">
            {planDetails.isOneTime ? "One-Time Donation" : "Monthly Subscription"}
          </div>
          <div className="font-heading text-3xl text-teal">
            {planDetails.entries} {planDetails.entries === 1 ? "Entry" : "Entries"}
          </div>
          <div className="text-sm text-teal/60 mt-1">
            ${planDetails.price}{planDetails.isOneTime ? "" : "/month"}
          </div>
        </div>

        <div className="border-t border-teal/10 pt-6">
          <p className="text-sm text-teal/70 mb-4">
            Stay connected with Watch &amp; Learn and Kollel Ohr Moshe:
          </p>

          <label className="flex items-start gap-3 mb-4 cursor-pointer group">
            <input
              type="checkbox"
              checked={emailConsent}
              onChange={(e) => setEmailConsent(e.target.checked)}
              className="mt-1 w-4 h-4 accent-gold cursor-pointer"
            />
            <span className="text-sm text-teal/80 leading-relaxed">
              I agree to receive email updates about raffle results, new watch announcements, and Kollel news.
            </span>
          </label>

          <label className="flex items-start gap-3 mb-6 cursor-pointer group">
            <input
              type="checkbox"
              checked={smsConsent}
              onChange={(e) => setSmsConsent(e.target.checked)}
              className="mt-1 w-4 h-4 accent-gold cursor-pointer"
            />
            <span className="text-sm text-teal/80 leading-relaxed">
              I agree to receive SMS/text message updates about raffle results and important announcements. Message and data rates may apply.
            </span>
          </label>
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-4 bg-teal text-gold text-[0.65rem] tracking-[0.3em] uppercase transition-all hover:bg-teal2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Processing..." : "Continue to Payment"}
        </button>

        <div className="flex items-center gap-3 my-4">
          <div className="h-px flex-1 bg-teal/10" />
          <span className="text-[0.55rem] tracking-[0.3em] uppercase text-teal/40">or</span>
          <div className="h-px flex-1 bg-teal/10" />
        </div>

        {donorsFundPlan && (
          <>
            <button
              onClick={() => setShowPledger(true)}
              disabled={loading}
              className="w-full py-4 bg-transparent border border-teal/30 text-teal text-[0.65rem] tracking-[0.3em] uppercase transition-all hover:border-gold hover:text-gold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Give with Pledger
            </button>

            <PledgerModal
              isOpen={showPledger}
              onClose={() => setShowPledger(false)}
              plan={donorsFundPlan}
              entries={planDetails.entries}
              monthlyAmount={planDetails.fullMonthlyPrice ?? planDetails.price}
              consent={{ email: emailConsent, sms: smsConsent }}
            />

            <button
              onClick={() => setShowDonorsFund(true)}
              disabled={loading}
              className="mt-3 w-full py-4 bg-transparent border border-teal/30 text-teal text-[0.65rem] tracking-[0.3em] uppercase transition-all hover:border-gold hover:text-gold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Give with The Donors&apos; Fund
            </button>

            <DonorsFundModal
              isOpen={showDonorsFund}
              onClose={() => setShowDonorsFund(false)}
              plan={donorsFundPlan}
              entries={planDetails.entries}
              monthlyAmount={planDetails.fullMonthlyPrice ?? planDetails.price}
              consent={{ email: emailConsent, sms: smsConsent }}
            />

            {solaCardsEnabled && (
              <>
                <button
                  onClick={() => setShowSola(true)}
                  disabled={loading}
                  className="mt-3 w-full py-4 bg-transparent border border-teal/30 text-teal text-[0.65rem] tracking-[0.3em] uppercase transition-all hover:border-gold hover:text-gold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Give with OJC or Pledger Card
                </button>

                <SolaCardModal
                  isOpen={showSola}
                  onClose={() => setShowSola(false)}
                  plan={donorsFundPlan}
                  entries={planDetails.entries}
                  monthlyAmount={planDetails.fullMonthlyPrice ?? planDetails.price}
                  consent={{ email: emailConsent, sms: smsConsent }}
                />
              </>
            )}
          </>
        )}

        {!(donorsFundPlan && solaCardsEnabled) && (
        <>
        <a
          href={OJC_FUND_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={loading}
          className={`${donorsFundPlan ? "mt-3 " : ""}flex w-full items-center justify-center gap-2 py-4 bg-transparent border border-teal/30 text-teal text-[0.65rem] tracking-[0.3em] uppercase transition-all hover:border-gold hover:text-gold ${loading ? "pointer-events-none opacity-50" : ""}`}
        >
          Give with OJC Fund
          <ExternalLink className="w-3 h-3" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        <p className="text-[0.6rem] text-teal/50 text-center mt-2 leading-relaxed">
          Enter ${planDetails.fullMonthlyPrice ?? planDetails.price}
          {planDetails.isOneTime ? "" : " monthly"} on the secure OJC Fund page.
        </p>
        </>
        )}

        <p className="text-[0.6rem] text-teal/40 text-center mt-4 leading-relaxed">
          You can unsubscribe from communications at any time. View our{" "}
          <a href="/privacy" className="text-gold hover:underline">Privacy Policy</a>.
        </p>
      </div>
    </div>
  )
}
