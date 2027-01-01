"use client"

import { useEffect, useRef, useState } from "react"
import { updateSubscriber, type StripeSubscriptionInfo } from "@/app/actions/subscriptions"

export type EditableDonation = {
  id: number
  name: string
  email: string
  phone: string | null
  entries: number
  amountCents: number
  status: string
  stripeSubscriptionId?: string | null
}

type Props = {
  donation: EditableDonation
  stripeInfo: StripeSubscriptionInfo | "loading" | "error"
  onClose: () => void
  onSaved: (message?: string) => void
}

const fieldClass =
  "bg-teal border border-gold/30 text-cream px-3 py-2 text-sm focus:border-gold outline-none disabled:opacity-50"
const labelClass = "text-[0.6rem] tracking-[0.2em] uppercase text-gold"

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}

export function SubscriberEditor({ donation, stripeInfo, onClose, onSaved }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const liveInfo =
    donation.status === "active" && typeof stripeInfo === "object" && stripeInfo.linked ? stripeInfo : null
  const isLiveStripe = liveInfo !== null

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="subscriber-editor-title"
      className="m-auto w-full max-w-lg bg-teal2 border border-gold/40 p-0 text-cream backdrop:bg-teal/80"
    >
      <div className="flex flex-col gap-5 p-6">
        <header className="flex items-start justify-between gap-4">
          <div>
            <div className={labelClass}>Edit donor</div>
            <h2 id="subscriber-editor-title" className="font-heading text-2xl text-cream text-balance">
              {donation.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="text-xs tracking-[0.2em] uppercase text-cream/60 hover:text-cream"
          >
            Close
          </button>
        </header>

        {stripeInfo === "loading" ? (
          <p className="text-sm text-cream/70">Loading Stripe details...</p>
        ) : (
          <>
            <StripeStatus donation={donation} info={stripeInfo} />
            <EditForm
              donation={donation}
              isLiveStripe={isLiveStripe}
              initialMonthlyCents={
                liveInfo?.monthlyCents ?? donation.amountCents
              }
              onCancel={() => dialogRef.current?.close()}
              onSaved={onSaved}
            />
          </>
        )}
      </div>
    </dialog>
  )
}

function StripeStatus({ donation, info }: { donation: EditableDonation; info: StripeSubscriptionInfo | "error" }) {
  if (info === "error") {
    return (
      <p role="alert" className="text-sm text-red-400 leading-relaxed">
        Could not load this subscription from Stripe. Saving may fail until Stripe is reachable.
      </p>
    )
  }
  if (!info.linked) {
    return (
      <p className="text-sm text-cream/70 leading-relaxed">
        {donation.status === "one_time"
          ? "One-time donation. Changes are saved to your records only; past charges in Stripe are not changed."
          : "Not linked to a Stripe subscription (added manually). Changes are saved to your records only."}
      </p>
    )
  }
  return (
    <dl className="grid grid-cols-2 gap-3 border border-gold/20 p-4 text-sm">
      <div className="flex flex-col gap-1">
        <dt className={labelClass}>Stripe status</dt>
        <dd className="text-cream">
          {info.status}
          {info.cancelAtPeriodEnd ? " (ending)" : ""}
        </dd>
      </div>
      <div className="flex flex-col gap-1">
        <dt className={labelClass}>Next charge</dt>
        <dd className="text-cream">
          {info.nextBillingAt ? formatDate(info.nextBillingAt) : "-"}
          {info.monthlyCents !== null && info.nextBillingAt ? ` · $${(info.monthlyCents / 100).toFixed(2)}` : ""}
        </dd>
      </div>
    </dl>
  )
}

function EditForm({
  donation,
  isLiveStripe,
  initialMonthlyCents,
  onCancel,
  onSaved,
}: {
  donation: EditableDonation
  isLiveStripe: boolean
  initialMonthlyCents: number
  onCancel: () => void
  onSaved: (message?: string) => void
}) {
  const [form, setForm] = useState({
    name: donation.name,
    email: donation.email,
    phone: donation.phone ?? "",
    entries: String(donation.entries),
    amount: (initialMonthlyCents / 100).toFixed(2),
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      const result = await updateSubscriber(donation.id, {
        name: form.name,
        email: form.email,
        phone: form.phone,
        entries: Number(form.entries),
        amountDollars: Number(form.amount),
      })
      if (result.success) onSaved(result.message)
      else setError(result.error)
    } catch {
      setError("Something went wrong. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  const amountLabel = donation.status === "one_time" ? "Amount ($)" : "Monthly price ($)"

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="edit-name" className={labelClass}>
          Name
        </label>
        <input
          id="edit-name"
          required
          maxLength={200}
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className={fieldClass}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor="edit-email" className={labelClass}>
            Email
          </label>
          <input
            id="edit-email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className={fieldClass}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="edit-phone" className={labelClass}>
            Phone
          </label>
          <input
            id="edit-phone"
            type="tel"
            maxLength={40}
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className={fieldClass}
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor="edit-entries" className={labelClass}>
            Entries
          </label>
          <input
            id="edit-entries"
            type="number"
            min="0"
            step="1"
            required
            value={form.entries}
            onChange={(e) => setForm({ ...form, entries: e.target.value })}
            className={fieldClass}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="edit-amount" className={labelClass}>
            {amountLabel}
          </label>
          <input
            id="edit-amount"
            type="number"
            min={isLiveStripe ? "0.50" : "0"}
            step="0.01"
            required
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            aria-describedby={isLiveStripe ? "edit-amount-help" : undefined}
            className={fieldClass}
          />
        </div>
      </div>
      {isLiveStripe && (
        <p id="edit-amount-help" className="text-xs text-cream/60 leading-relaxed">
          Saving updates this donor in Stripe. A new price is charged from the next billing date onward; the current
          month is not re-billed.
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-400 leading-relaxed">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-5 py-2 border border-gold/30 text-gold2 text-xs tracking-[0.2em] uppercase hover:border-gold"
        >
          Discard
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2 border border-gold bg-gold text-teal text-xs tracking-[0.2em] uppercase hover:bg-gold2 disabled:opacity-50"
        >
          {saving ? "Saving..." : isLiveStripe ? "Save & update Stripe" : "Save"}
        </button>
      </div>
    </form>
  )
}
