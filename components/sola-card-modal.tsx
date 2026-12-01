"use client"

import { useEffect, useRef, useState, useTransition } from "react"
import Script from "next/script"
import { X, Lock, CheckCircle2 } from "lucide-react"
import { submitSolaCardDonation, type SolaCardResponse } from "@/app/actions/sola"
import type { DonorsFundPlan } from "@/app/actions/donors-fund"

const IFIELDS_VERSION = "3.5.2607.1401"
const IFIELDS_BASE = `https://cdn.cardknox.com/ifields/${IFIELDS_VERSION}`
const IFIELDS_KEY = process.env.NEXT_PUBLIC_SOLA_IFIELDS_KEY ?? ""

export const solaCardsEnabled = IFIELDS_KEY.length > 0

declare global {
  interface Window {
    setAccount?: (key: string, softwareName: string, softwareVersion: string) => void
    setIfieldStyle?: (field: string, style: Record<string, string>) => void
    enableAutoFormatting?: (separator?: string) => void
    getTokens?: (onSuccess: () => void, onError: () => void, timeoutMs: number) => void
  }
}

interface SolaCardModalProps {
  isOpen: boolean
  onClose: () => void
  plan: DonorsFundPlan
  entries: number
  monthlyAmount: number
  consent: { email: boolean; sms: boolean }
}

const inputClass =
  "w-full bg-transparent border border-teal/25 px-3.5 py-3 text-teal text-base placeholder:text-teal/35 focus:outline-none focus:border-gold transition-colors"
const labelClass = "block text-[0.6rem] tracking-[0.3em] uppercase text-teal/60 mb-1.5"
const iframeClass = "block w-full h-12 border border-teal/25 focus-within:border-gold transition-colors"

const IFIELD_STYLE = {
  border: "none",
  outline: "none",
  width: "100%",
  height: "100%",
  padding: "0 14px",
  "font-size": "16px",
  "font-family": "monospace",
  color: "#1b4a4d",
  background: "transparent",
  "box-sizing": "border-box",
}

function formatExp(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

export function SolaCardModal({ isOpen, onClose, plan, entries, monthlyAmount, consent }: SolaCardModalProps) {
  const [scriptReady, setScriptReady] = useState(typeof window !== "undefined" && !!window.getTokens)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [exp, setExp] = useState("")
  const [tokenizing, setTokenizing] = useState(false)
  const [result, setResult] = useState<SolaCardResponse | null>(null)
  const [isPending, startTransition] = useTransition()
  const cardTokenRef = useRef<HTMLInputElement>(null)
  const cvvTokenRef = useRef<HTMLInputElement>(null)
  const errorRef = useRef<HTMLLabelElement>(null)

  useEffect(() => {
    if (!isOpen || !scriptReady || !window.setAccount) return
    window.setAccount(IFIELDS_KEY, "Watch & Learn", "1.0.0")
    window.setIfieldStyle?.("card-number", IFIELD_STYLE)
    window.setIfieldStyle?.("cvv", IFIELD_STYLE)
    window.enableAutoFormatting?.(" ")
  }, [isOpen, scriptReady])

  if (!isOpen) return null

  const handleClose = () => {
    setResult(null)
    onClose()
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!window.getTokens) {
      setResult({ ok: false, error: "The secure card form is still loading. Please try again in a moment." })
      return
    }
    setResult(null)
    setTokenizing(true)
    window.getTokens(
      () => {
        setTokenizing(false)
        const cardToken = cardTokenRef.current?.value ?? ""
        const cvvToken = cvvTokenRef.current?.value ?? ""
        startTransition(async () => {
          const response = await submitSolaCardDonation({ plan, name, email, cardToken, cvvToken, exp, consent })
          setResult(response)
          if (response.ok) setExp("")
        })
      },
      () => {
        setTokenizing(false)
        setResult({
          ok: false,
          error: errorRef.current?.textContent || "Please check your card number and CVV.",
        })
      },
      30_000,
    )
  }

  const busy = tokenizing || isPending
  const succeeded = result?.ok === true

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <Script src={`${IFIELDS_BASE}/ifields.min.js`} strategy="afterInteractive" onReady={() => setScriptReady(true)} />
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={handleClose} />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sola-title"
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
          <div className="text-[0.6rem] tracking-[0.4em] uppercase text-gold mb-2">OJC or Pledger Card</div>
          <h2 id="sola-title" className="font-heading text-2xl text-teal">
            {entries} {entries === 1 ? "Entry" : "Entries"}
          </h2>
          <p className="text-sm text-teal/60 mt-1">${monthlyAmount}/month from your charity card</p>
        </div>

        {succeeded ? (
          <div className="flex flex-col items-center gap-3 text-center py-4" role="status">
            <CheckCircle2 className="w-10 h-10 text-gold" aria-hidden="true" />
            <p className="font-heading text-xl text-teal">Thank you for your donation</p>
            <p className="text-sm text-teal/70 leading-relaxed">
              Your monthly donation of ${result.amount} is set up and you have {result.entries}{" "}
              {result.entries === 1 ? "entry" : "entries"} in every drawing.
              {result.confirmationNumber && <> Confirmation #{result.confirmationNumber}.</>}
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
              <label htmlFor="sola-name" className={labelClass}>
                Name on card
              </label>
              <input
                id="sola-name"
                required
                autoComplete="cc-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="sola-email" className={labelClass}>
                Email for receipt
              </label>
              <input
                id="sola-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <span id="sola-card-label" className={labelClass}>
                Card number
              </span>
              <iframe
                title="Card number"
                aria-labelledby="sola-card-label"
                data-ifields-id="card-number"
                data-ifields-placeholder="OJC or Pledger card number"
                src={`${IFIELDS_BASE}/ifield.htm`}
                className={iframeClass}
              />
              <input ref={cardTokenRef} data-ifields-id="card-number-token" type="hidden" />
            </div>
            <div className="flex gap-3">
              <div className="flex-1">
                <label htmlFor="sola-exp" className={labelClass}>
                  Expiration
                </label>
                <input
                  id="sola-exp"
                  required
                  autoComplete="cc-exp"
                  inputMode="numeric"
                  placeholder="MM/YY"
                  value={exp}
                  onChange={(e) => setExp(formatExp(e.target.value))}
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div className="flex-1">
                <span id="sola-cvv-label" className={labelClass}>
                  CVV
                </span>
                <iframe
                  title="CVV"
                  aria-labelledby="sola-cvv-label"
                  data-ifields-id="cvv"
                  data-ifields-placeholder="CVV"
                  src={`${IFIELDS_BASE}/ifield.htm`}
                  className={iframeClass}
                />
                <input ref={cvvTokenRef} data-ifields-id="cvv-token" type="hidden" />
              </div>
            </div>

            <label ref={errorRef} data-ifields-id="card-data-error" className="sr-only" />

            {result && !result.ok && (
              <p role="alert" className="text-sm text-destructive leading-relaxed">
                {result.error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy || !scriptReady}
              className="mt-1 w-full py-4 bg-teal text-gold text-[0.65rem] tracking-[0.3em] uppercase transition-all hover:bg-teal2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {busy ? "Processing..." : `Give $${monthlyAmount}/month`}
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[0.65rem] text-teal/45 text-center">
              <Lock className="w-3 h-3" aria-hidden="true" />
              Secured by Sola Payments. Card details never touch our servers.
            </p>
          </form>
        )}
      </div>
    </div>
  )
}
