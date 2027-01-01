"use client"

import { useState } from "react"
import {
  getDonations,
  exportDonationsCSV,
  addManualDonation,
  deleteDonation,
} from "@/app/actions/admin"
import {
  cancelSubscriber,
  getStripeSubscriptionInfo,
  type StripeSubscriptionInfo,
} from "@/app/actions/subscriptions"
import { SubscriberEditor } from "./subscriber-editor"

type DonationFilter = "all" | "active" | "cancelled" | "one_time" | "completed"

const MAX_MONTHS_LIMIT = 120

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  entries: "",
  amount: "",
  status: "active" as "active" | "one_time",
  months: "",
}

type Donation = {
  id: number
  name: string
  email: string
  phone: string | null
  addressLine1: string | null
  addressCity: string | null
  addressState: string | null
  addressPostalCode: string | null
  entries: number
  bonusEntries?: number | null
  bonusEntriesUntil?: Date | string | null
  amountCents: number
  status: string
  stripeSubscriptionId?: string | null
  monthsLimit?: number | null
  monthsRecorded?: number | null
  endsAt?: Date | string | null
  createdAt: Date | null
  cancelledAt: Date | null
}

// "Month 3 of 12 · ends Jan 15, 2027" for a donation with a month limit.
function monthLimitSummary(d: Donation): string | null {
  if (!d.monthsLimit) return null
  const recorded = Math.min(d.monthsLimit, Math.max(1, d.monthsRecorded ?? 1))
  if (d.status !== "active") return `${recorded} of ${d.monthsLimit} months`
  const ends = d.endsAt
    ? new Date(d.endsAt).toLocaleDateString("en-US", {
        timeZone: "America/Los_Angeles",
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null
  return `Month ${recorded} of ${d.monthsLimit}${ends ? ` · ends ${ends}` : ""}`
}

// Whether a donor's promo bonus is still valid for the upcoming drawing.
function bonusActive(d: Donation): boolean {
  if (!d.bonusEntries || !d.bonusEntriesUntil) return false
  return new Date(d.bonusEntriesUntil).getTime() >= Date.now()
}

const FILTERS: Record<"subscriptions" | "donations", { value: DonationFilter; label: string }[]> = {
  subscriptions: [
    { value: "active", label: "Active" },
    { value: "cancelled", label: "Cancelled" },
  ],
  donations: [
    { value: "all", label: "All" },
    { value: "active", label: "Monthly" },
    { value: "one_time", label: "One-time" },
    { value: "cancelled", label: "Cancelled" },
    { value: "completed", label: "Completed" },
  ],
}

export function AdminDashboardClient({
  initialDonations,
  variant = "donations",
}: {
  initialDonations: Donation[]
  variant?: "subscriptions" | "donations"
}) {
  const isSubs = variant === "subscriptions"
  const [donations, setDonations] = useState<Donation[]>(() =>
    isSubs ? initialDonations.filter((d) => d.status === "active") : initialDonations,
  )
  const [filter, setFilter] = useState<DonationFilter>(isSubs ? "active" : "all")
  const [loading, setLoading] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)
  const [search, setSearch] = useState("")

  const [editing, setEditing] = useState<{
    donation: Donation
    stripeInfo: StripeSubscriptionInfo | "loading" | "error"
  } | null>(null)
  const [cancellingId, setCancellingId] = useState<number | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  // Add donation form fields
  const [form, setForm] = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)

  const refresh = async (f: DonationFilter = filter) => {
    const data = await getDonations(f)
    setDonations(Array.isArray(data) ? data : [])
  }

  const handleFilterChange = async (newFilter: DonationFilter) => {
    setFilter(newFilter)
    setLoading(true)
    try {
      await refresh(newFilter)
    } catch (error) {
      console.error("Error fetching donations:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleExport = async () => {
    setLoading(true)
    try {
      const csv = await exportDonationsCSV(filter)
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `watch-and-learn-donations-${filter}-${new Date().toISOString().split("T")[0]}.csv`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Error exporting:", error)
      alert("Failed to export. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim()) {
      alert("Name and email are required.")
      return
    }
    const months = form.status === "active" && form.months.trim() ? Number(form.months) : null
    if (months !== null && (!Number.isInteger(months) || months < 1 || months > MAX_MONTHS_LIMIT)) {
      alert(`Month limit must be a whole number between 1 and ${MAX_MONTHS_LIMIT}, or blank for no limit.`)
      return
    }
    setSubmitting(true)
    try {
      await addManualDonation({
        name: form.name,
        email: form.email,
        phone: form.phone,
        entries: Number(form.entries) || 0,
        amountDollars: Number(form.amount) || 0,
        status: form.status,
        monthsLimit: months,
      })
      setForm(EMPTY_FORM)
      setShowAddForm(false)
      await refresh()
    } catch (error) {
      console.error("Error adding donation:", error)
      alert("Failed to add donation. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  const [deletingId, setDeletingId] = useState<number | null>(null)

  const handleDelete = async (d: Donation) => {
    if (!confirm(`Delete "${d.name}" (${d.email})? This permanently removes the record and cannot be undone.`)) {
      return
    }
    setDeletingId(d.id)
    try {
      await deleteDonation(d.id)
      await refresh()
    } catch (error) {
      console.error("Error deleting donation:", error)
      alert("Failed to delete. Please try again.")
    } finally {
      setDeletingId(null)
    }
  }

  const startEdit = async (d: Donation) => {
    setNotice(null)
    const needsStripe = d.status === "active" && d.stripeSubscriptionId?.startsWith("sub_")
    setEditing({ donation: d, stripeInfo: needsStripe ? "loading" : { linked: false } })
    if (!needsStripe) return
    try {
      const info = await getStripeSubscriptionInfo(d.id)
      setEditing((cur) => (cur?.donation.id === d.id ? { ...cur, stripeInfo: info } : cur))
    } catch (error) {
      console.error("Error loading Stripe subscription:", error)
      setEditing((cur) => (cur?.donation.id === d.id ? { ...cur, stripeInfo: "error" } : cur))
    }
  }

  const handleSaved = async (message?: string) => {
    setEditing(null)
    setNotice(message ? `Saved. ${message}` : "Saved.")
    await refresh()
  }

  const handleCancelSubscription = async (d: Donation) => {
    const inStripe = d.stripeSubscriptionId?.startsWith("sub_")
    const prompt = inStripe
      ? `Cancel the monthly subscription for "${d.name}" (${d.email})?\n\nThis cancels it in Stripe immediately. They will not be charged again.`
      : `Mark the monthly donation for "${d.name}" (${d.email}) as cancelled?`
    if (!confirm(prompt)) return
    setNotice(null)
    setCancellingId(d.id)
    try {
      const result = await cancelSubscriber(d.id)
      if (!result.success) {
        alert(result.error)
        return
      }
      setNotice(`${d.name}'s subscription was cancelled${inStripe ? " in Stripe" : ""}.`)
      await refresh()
    } catch (error) {
      console.error("Error cancelling subscription:", error)
      alert("Failed to cancel. Please try again.")
    } finally {
      setCancellingId(null)
    }
  }

  const query = search.trim().toLowerCase()
  const visible = query
    ? donations.filter((d) =>
        [d.name, d.email, d.phone ?? ""].some((v) => v.toLowerCase().includes(query)),
      )
    : donations

  return (
    <section className="flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" aria-label="Filter" className="flex flex-wrap border border-gold/30 w-fit">
          {FILTERS[variant].map((f) => (
            <button
              key={f.value}
              role="tab"
              aria-selected={filter === f.value}
              onClick={() => handleFilterChange(f.value)}
              className={`px-4 py-2 text-xs tracking-[0.15em] uppercase transition-colors ${
                filter === f.value ? "bg-gold text-teal" : "text-gold2 hover:bg-gold/10"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <label className="sr-only" htmlFor={`${variant}-search`}>
            Search by name, email, or phone
          </label>
          <input
            id={`${variant}-search`}
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, phone"
            className="w-full sm:w-64 bg-teal2 border border-gold/30 text-cream placeholder:text-cream/40 px-3 py-2 text-sm focus:border-gold outline-none"
          />
          {!isSubs && (
            <button
              onClick={() => setShowAddForm((s) => !s)}
              className="px-4 py-2 border border-gold bg-gold text-teal text-xs tracking-[0.15em] uppercase transition-colors hover:bg-gold2"
            >
              {showAddForm ? "Close" : "+ Add donation"}
            </button>
          )}
          <button
            onClick={handleExport}
            disabled={loading}
            className="px-4 py-2 border border-gold/50 text-gold2 text-xs tracking-[0.15em] uppercase transition-colors hover:border-gold hover:bg-gold/10 disabled:opacity-50"
          >
            {loading ? "Loading..." : "Export CSV"}
          </button>
        </div>
      </div>

      {/* Add Donation Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="border border-gold/30 bg-teal2 p-6 mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <div className="flex flex-col gap-1">
            <label className="text-[0.6rem] tracking-[0.2em] uppercase text-gold">Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="bg-teal border border-gold/30 text-cream px-3 py-2 text-sm focus:border-gold outline-none"
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[0.6rem] tracking-[0.2em] uppercase text-gold">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="bg-teal border border-gold/30 text-cream px-3 py-2 text-sm focus:border-gold outline-none"
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[0.6rem] tracking-[0.2em] uppercase text-gold">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="bg-teal border border-gold/30 text-cream px-3 py-2 text-sm focus:border-gold outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[0.6rem] tracking-[0.2em] uppercase text-gold">Entries</label>
            <input
              type="number"
              min="0"
              value={form.entries}
              onChange={(e) => setForm({ ...form, entries: e.target.value })}
              className="bg-teal border border-gold/30 text-cream px-3 py-2 text-sm focus:border-gold outline-none"
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[0.6rem] tracking-[0.2em] uppercase text-gold">Amount ($)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="bg-teal border border-gold/30 text-cream px-3 py-2 text-sm focus:border-gold outline-none"
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="add-donation-type" className="text-[0.6rem] tracking-[0.2em] uppercase text-gold">
              Type
            </label>
            <select
              id="add-donation-type"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as "active" | "one_time" })}
              className="bg-teal border border-gold/30 text-cream px-3 py-2 text-sm focus:border-gold outline-none"
            >
              <option value="active">Monthly</option>
              <option value="one_time">One-Time</option>
            </select>
          </div>
          {form.status === "active" && (
            <div className="flex flex-col gap-1 sm:col-span-2 lg:col-span-3">
              <label htmlFor="add-donation-months" className="text-[0.6rem] tracking-[0.2em] uppercase text-gold">
                Month Limit (optional)
              </label>
              <input
                id="add-donation-months"
                type="number"
                min="1"
                max={MAX_MONTHS_LIMIT}
                step="1"
                inputMode="numeric"
                placeholder="No limit"
                value={form.months}
                onChange={(e) => setForm({ ...form, months: e.target.value })}
                aria-describedby="add-donation-months-help"
                className="bg-teal border border-gold/30 text-cream px-3 py-2 text-sm focus:border-gold outline-none sm:max-w-xs"
              />
              <p id="add-donation-months-help" className="text-xs text-cream/60 leading-relaxed">
                Number of monthly drawings this donor is entered in, starting with the next one (e.g. 2 or 12). After
                the last one the donation is marked completed. Leave blank to keep it running until you remove it.
              </p>
            </div>
          )}
          <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 border border-gold bg-gold text-teal text-xs tracking-[0.2em] uppercase transition-all hover:bg-gold2 disabled:opacity-50"
            >
              {submitting ? "Adding..." : "Add Donor"}
            </button>
          </div>
        </form>
      )}

      {notice && (
        <p role="status" className="mb-4 border border-gold/40 bg-gold/5 px-4 py-3 text-sm text-cream">
          {notice}
        </p>
      )}

      {editing && (
        <SubscriberEditor
          key={editing.donation.id}
          donation={editing.donation}
          stripeInfo={editing.stripeInfo}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}

      <p className="text-xs text-cream/50">
        Showing {visible.length} of {donations.length}
      </p>

      {/* Table */}
      <div className="border border-gold/20 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gold/20 bg-teal2">
              <th className="text-left px-4 py-3 text-[0.6rem] tracking-[0.2em] uppercase text-gold font-normal">
                {isSubs ? "Subscriber" : "Donor"}
              </th>
              {!isSubs && (
                <th className="text-left px-4 py-3 text-[0.6rem] tracking-[0.2em] uppercase text-gold font-normal">Location</th>
              )}
              <th className="text-left px-4 py-3 text-[0.6rem] tracking-[0.2em] uppercase text-gold font-normal">Entries</th>
              <th className="text-left px-4 py-3 text-[0.6rem] tracking-[0.2em] uppercase text-gold font-normal">
                {isSubs ? "Per month" : "Amount"}
              </th>
              <th className="text-left px-4 py-3 text-[0.6rem] tracking-[0.2em] uppercase text-gold font-normal">Status</th>
              <th className="text-left px-4 py-3 text-[0.6rem] tracking-[0.2em] uppercase text-gold font-normal">
                {isSubs ? "Started" : "Date"}
              </th>
              <th className="text-right px-4 py-3 text-[0.6rem] tracking-[0.2em] uppercase text-gold font-normal">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={isSubs ? 6 : 7} className="p-10 text-center text-cream/50">
                  {query
                    ? "No matches for your search"
                    : isSubs
                      ? filter === "active"
                        ? "No active subscriptions"
                        : "No cancelled subscriptions"
                      : "No donations found"}
                </td>
              </tr>
            ) : (
              visible.map((donation) => (
                <tr key={donation.id} className="border-b border-gold/10 last:border-b-0 hover:bg-gold/5 align-top">
                  <td className="px-4 py-3">
                    <div className="text-cream">{donation.name}</div>
                    <div className="text-xs text-cream/60">{donation.email}</div>
                    {donation.phone && <div className="text-xs text-cream/60">{donation.phone}</div>}
                  </td>
                  {!isSubs && (
                    <td className="px-4 py-3 text-cream/70">
                      {donation.addressCity && donation.addressState
                        ? `${donation.addressCity}, ${donation.addressState}`
                        : "-"}
                    </td>
                  )}
                  <td className="px-4 py-3 text-gold">
                    {bonusActive(donation) ? (
                      <span className="flex items-center gap-1">
                        <span>{donation.entries + (donation.bonusEntries || 0)}</span>
                        <span
                          className="text-[0.5rem] tracking-[0.1em] uppercase bg-gold/20 text-gold2 px-1 py-0.5 rounded"
                          title={`Base ${donation.entries} + ${donation.bonusEntries} promo bonus (this drawing only)`}
                        >
                          +{donation.bonusEntries} promo
                        </span>
                      </span>
                    ) : (
                      <span>{donation.entries}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-cream">${(donation.amountCents / 100).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 text-[0.55rem] tracking-[0.15em] uppercase ${
                        donation.status === "active"
                          ? "bg-green-500/20 text-green-400"
                          : donation.status === "one_time"
                          ? "bg-gold/20 text-gold2"
                          : donation.status === "completed"
                          ? "bg-cream/10 text-cream/70"
                          : "bg-red-500/20 text-red-400"
                      }`}
                    >
                      {donation.status === "one_time" ? "one-time" : donation.status}
                    </span>
                    {monthLimitSummary(donation) && (
                      <div className="mt-1.5 text-xs text-cream/60 whitespace-nowrap">
                        {monthLimitSummary(donation)}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-cream/60 text-xs whitespace-nowrap">
                    {donation.createdAt
                      ? new Date(donation.createdAt).toLocaleDateString("en-US", { timeZone: "America/Los_Angeles" })
                      : "-"}
                    {donation.status === "cancelled" && donation.cancelledAt && (
                      <div className="mt-1 text-red-400/80 whitespace-nowrap">
                        Cancelled {new Date(donation.cancelledAt).toLocaleDateString("en-US", { timeZone: "America/Los_Angeles" })}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => startEdit(donation)}
                        aria-label={`Edit ${donation.name}`}
                        className="text-[0.6rem] tracking-[0.15em] uppercase text-gold2 border border-gold/40 px-2.5 py-1 hover:border-gold hover:text-gold"
                      >
                        Edit
                      </button>
                      {donation.status === "active" && (
                        <button
                          onClick={() => handleCancelSubscription(donation)}
                          disabled={cancellingId === donation.id}
                          aria-label={`Cancel subscription for ${donation.name}`}
                          className="text-[0.6rem] tracking-[0.15em] uppercase text-red-400 border border-red-500/40 px-2.5 py-1 hover:border-red-500 disabled:opacity-50 whitespace-nowrap"
                        >
                          {cancellingId === donation.id ? "Cancelling..." : "Cancel"}
                        </button>
                      )}
                      {!isSubs && (
                        <button
                          onClick={() => handleDelete(donation)}
                          disabled={deletingId === donation.id}
                          aria-label={`Delete ${donation.name}`}
                          className="text-[0.6rem] tracking-[0.15em] uppercase text-cream/50 px-1 py-1 hover:text-red-400 disabled:opacity-50"
                        >
                          {deletingId === donation.id ? "..." : "Delete"}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
