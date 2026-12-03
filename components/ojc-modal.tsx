"use client"

import { useState, useTransition } from "react"
import { X, Lock, CheckCircle2 } from "lucide-react"
import { submitOjcCharge, type OjcResponse } from "@/app/actions/ojc"
import type { GrantPlan } from "@/lib/grant-donation"
import { OJC_FUND_URL, OJC_SPLIT_MONTHS } from "@/lib/ojc-config"

interface OjcModalProps {
  isOpen: boolean
  onClose: () => void
  plan: GrantPlan
  entries: number
  monthlyAmount: number
  consent: { email: boolean; sms: boolean }
}

const inputClass =
  "w-full bg-transparent border border-teal/25 px-3.5 py-3 text-teal text-base placeholder:text-teal/35 focus:outline-none focus:border-gold transition-colors"
const labelClass = "block text-[0.6rem] tracking-[0.3em] uppercase text-teal/60 mb-1.5"

function formatCardNumber(value: string) {
  return value
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ")
}

function formatExpiration(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

export function OjcModal({ isOpen, onClose, plan, entries, monthlyAmount, consent }: OjcModalProps) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [cardNumber, setCardNumber] = useState("")
  const [expiration, setExpiration] = useState("")
  const [result, setResult] = useState<OjcResponse | null>(null)
  const [isPending, startTransition] = useTransition()

  if (!isOpen) return null

  const handleClose = () => {
    setCardNumber("")
    setExpiration("")
    setResult(null)
    onClose()
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setResult(null)
    startTransition(async () => {
      const response = await submitOjcCharge({ plan, name, email, cardNumber, expiration, consent })
      setResult(response)
      if (response.ok) {
        setCardNumber("")
        setExpiration("")
      }
    })
  }

  const succeeded = result?.ok === true

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={handleClose} />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ojc-title"
        className="relative bg-cream border border-gold/30 p-6 md:p-8 max-w-md w-full mx-4 shadow-2xl max-h-[90vh] overflow-y-auto"
      >
        <button
          onClick={handleClose}
          aria-label="Close"
          className="absolute top-4 right-4 text-teal/50 hover:text-teal transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="text-[0.6rem] tracking-[0.4em] uppercase text-gold mb-2">OJC Fund</div>
          <h2 id="ojc-title" className="font-heading text-2xl text-teal">
            {entries} {entries === 1 ? "Entry" : "Entries"}
          </h2>
          <p className="text-sm text-teal/60 mt-1">
            {OJC_SPLIT_MONTHS} monthly payments of ${monthlyAmount} from your OJC card
          </p>
        </div>

        {succeeded ? (
          <div className="flex flex-col items-center gap-3 text-center py-4" role="status">
            <CheckCircle2 className="w-10 h-10 text-gold" aria-hidden="true" />
            <p className="font-heading text-xl text-teal">Thank you for your donation</p>
            <p className="text-sm text-teal/70 leading-relaxed">
              Your OJC card is set for {OJC_SPLIT_MONTHS} monthly payments of ${result.amount}, and you have{" "}
              {result.entries} {result.entries === 1 ? "entry" : "entries"} in every drawing. Reference #
              {result.referenceNumber}.
            </p>
            <button
              onClick={handleClose}
              className="mt-3 w-full py-4 bg-teal text-gold text-[0.65rem] tracking-[0.3em] uppercase transition-all hover:bg-teal2"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label htmlFor="ojc-name" className={labelClass}>
                Full name
              </label>
              <input
                id="ojc-name"
                required
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="ojc-email" className={labelClass}>
                Email for receipt
              </label>
              <input
                id="ojc-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="flex gap-3">
              <div className="flex-[2]">
                <label htmlFor="ojc-card" className={labelClass}>
                  OJC card number
                </label>
                <input
                  id="ojc-card"
                  required
                  autoComplete="off"
                  inputMode="numeric"
                  placeholder="6900 0000 0000 0000"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  className={`${inputClass} font-mono tracking-wide`}
                />
              </div>
              <div className="flex-1">
                <label htmlFor="ojc-exp" className={labelClass}>
                  Expires
                </label>
                <input
                  id="ojc-exp"
                  required
                  autoComplete="off"
                  inputMode="numeric"
                  placeholder="MM/YY"
                  value={expiration}
                  onChange={(e) => setExpiration(formatExpiration(e.target.value))}
                  className={`${inputClass} font-mono tracking-wide`}
                />
              </div>
            </div>

            {result && !result.ok && (
              <div role="alert" className="text-sm text-destructive leading-relaxed">
                <p>{result.error}</p>
                <a
                  href={OJC_FUND_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block text-gold hover:underline"
                >
                  Or give on the OJC Fund page instead
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="mt-1 w-full py-4 bg-teal text-gold text-[0.65rem] tracking-[0.3em] uppercase transition-all hover:bg-teal2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPending ? "Processing..." : `Give $${monthlyAmount}/month`}
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[0.65rem] text-teal/45 text-center">
              <Lock className="w-3 h-3" aria-hidden="true" />
              Sent directly to OJC Fund. We never store your card details.
            </p>
          </form>
        )}
      </div>
    </div>
  )
}
