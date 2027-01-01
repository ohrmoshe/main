import { getDonations, getDonationStats } from "@/app/actions/admin"
import { getAffiliateStats } from "@/app/actions/affiliates"
import { getTransactionsByMonth, getNextRaffleEntrants } from "@/app/actions/transactions"
import { getOfferLinks } from "@/app/actions/offer"
import { getWheelRounds } from "@/app/actions/wheel-rounds"
import { WheelRoundsManager } from "./wheel-rounds-manager"
import { WHEEL_MAX } from "@/lib/products"
import { AdminDashboardClient } from "./client"
import { DrawingWheel } from "./drawing-wheel"
import { NextRaffle } from "./next-raffle"
import { TransactionsView } from "./transactions-view"
import { AffiliatesManager } from "./affiliates-manager"
import { OfferLinksManager } from "./offer-links-manager"
import { AdminLogin } from "./login"
import { AdminShell } from "./admin-shell"
import { headers } from "next/headers"
import { isAdminAuthenticated } from "@/lib/auth"
import { syncLimitedDonations } from "@/lib/manual-donations"

export const dynamic = "force-dynamic"

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  // FIX (#3): validate the signed session token instead of comparing the cookie to the password.
  if (!(await isAdminAuthenticated())) {
    return <AdminLogin />
  }

  // Must finish before the reads below so they see this cycle's manual charges
  // and any donation whose month limit has just run out.
  await syncLimitedDonations()

  const [donations, stats, affiliateStats, transactionMonths, nextRaffle, offerLinks, wheelRounds] = await Promise.all([
    getDonations("all"),
    getDonationStats(),
    getAffiliateStats(),
    getTransactionsByMonth(),
    getNextRaffleEntrants(),
    getOfferLinks(),
    getWheelRounds(),
  ])

  const donationsArray = Array.isArray(donations) ? donations : []
  const { tab } = await searchParams

  const headersList = await headers()
  const host = headersList.get("host") || "watchnlearn.org"
  const protocol = host.includes("localhost") ? "http" : "https"
  const baseUrl = `${protocol}://${host}`

  const money = (n: number) => `$${n.toLocaleString()}`

  return (
    <AdminShell
      initialTab={tab}
      tabs={[
        {
          id: "overview",
          label: "Overview",
          description: "Key numbers at a glance and who is entered in the next drawing.",
          content: (
            <>
              <StatGroup title="Donors">
                <StatCard label="Active subscriptions" value={stats.activeDonors} highlight />
                <StatCard label="Cancelled" value={stats.cancelledDonors} />
                <StatCard label="One-time" value={stats.oneTimeDonors} />
                <StatCard label="Total donors" value={stats.totalDonors} />
              </StatGroup>
              <StatGroup title="Revenue">
                <StatCard label="Monthly recurring" value={money(stats.monthlyRevenue)} highlight />
                <StatCard label="One-time" value={money(stats.oneTimeRevenue)} />
                <StatCard label="Total" value={money(stats.totalRevenue)} />
              </StatGroup>
              <StatGroup title="Raffle entries">
                <StatCard label="Monthly" value={stats.monthlyEntries} highlight />
                <StatCard label="One-time" value={stats.oneTimeEntries} />
                <StatCard label="Total" value={stats.totalEntries} />
              </StatGroup>
              <NextRaffle initialData={nextRaffle} />
            </>
          ),
        },
        {
          id: "subscriptions",
          label: "Subscriptions",
          description:
            "Every monthly subscriber. Edit price, entries, name, email, or phone, or cancel. Changes are sent to Stripe.",
          content: (
            <>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <StatCard label="Active" value={stats.activeDonors} highlight />
                <StatCard label="Cancelled" value={stats.cancelledDonors} />
                <StatCard label="Monthly revenue" value={money(stats.monthlyRevenue)} />
                <StatCard label="Monthly entries" value={stats.monthlyEntries} />
              </div>
              <AdminDashboardClient initialDonations={donationsArray} variant="subscriptions" />
            </>
          ),
        },
        {
          id: "donations",
          label: "All donations",
          description: "Every donor record, including one-time gifts. Add manual donations and export to CSV.",
          content: <AdminDashboardClient initialDonations={donationsArray} variant="donations" />,
        },
        {
          id: "transactions",
          label: "Transactions",
          description: "Every charge, grouped by month.",
          content: <TransactionsView initialMonths={transactionMonths} />,
        },
        {
          id: "raffle",
          label: "Raffle",
          description: "Run the live drawing and manage prize wheel rounds.",
          content: (
            <>
              <DrawingWheel donations={donationsArray} />
              <WheelRoundsManager initialInfo={wheelRounds} wheelMax={WHEEL_MAX} />
            </>
          ),
        },
        {
          id: "marketing",
          label: "Marketing",
          description: "Affiliate partners and win-back offer links.",
          content: (
            <>
              <AffiliatesManager initialAffiliates={affiliateStats} baseUrl={baseUrl} />
              <OfferLinksManager initialLinks={offerLinks} />
            </>
          ),
        },
      ]}
    />
  )
}

function StatGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-[0.65rem] tracking-[0.3em] uppercase text-gold">{title}</h2>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{children}</div>
    </section>
  )
}

function StatCard({ label, value, highlight = false }: { label: string; value: string | number; highlight?: boolean }) {
  return (
    <div className={`flex flex-col gap-1 p-4 border ${highlight ? "border-gold/50 bg-gold/5" : "border-gold/20 bg-teal2/40"}`}>
      <div className="text-xs text-cream/60">{label}</div>
      <div className="font-heading text-2xl text-cream">{value}</div>
    </div>
  )
}
