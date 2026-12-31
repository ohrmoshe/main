export function Winners() {
  const winners = [
    // Per Official Rules Section 12: first name, last initial, and state only.
    // List only winners who signed the publicity release.
    { month: "December 2026", name: "Gabriel A.", watch: "Rolex Sky-Dweller · Green dial", state: "Los Angeles, California" },
    { month: "November 2026", name: "Eliyahou D.", watch: "Rolex Datejust 41 · Blue dial", state: "California" },
    { month: "October 2026", name: "Isaac C.", watch: "Rolex GMT-Master II · Batgirl", state: "New Jersey" },
    { month: "September 2026", name: "Adam G.", watch: "Rolex Datejust 41 · Mint green dial", state: "California" },
    { month: "August 2026", name: "Kai A.", watch: "Rolex GMT-Master II · Bruce Wayne", state: "California" },
    { month: "July 2026", name: "Michael D.", watch: "Rolex GMT-Master II · Root Beer", state: "California" },
    { month: "May 2026", name: "Freddy S.", watch: "Rolex GMT-Master II · Full Gold", state: "New Jersey" },
    { month: "January 2026", name: "Yosef J.", watch: "Rolex Batman · GMT-Master II", state: "New Jersey" },
  ]

  return (
    <section className="py-10 md:py-14 px-5 lg:px-0 bg-cream2 scroll-mt-16" id="winners">
      <div className="w-full max-w-[1180px] mx-auto">
        <div className="text-center max-w-[740px] mx-auto mb-6 md:mb-8">
          <div className="text-[0.76rem] font-extrabold tracking-[0.16em] uppercase text-gold mb-2.5">
            Past Drawings
          </div>
          <h2 className="font-heading text-[clamp(2.2rem,4vw,4rem)] font-light text-text leading-none tracking-[-0.035em]">
            Previous Winners
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {winners.map((winner) => (
            <article
              key={winner.month}
              className="bg-cream2 rounded-[20px] p-4 md:p-5 border border-teal/[0.08] shadow-[0_14px_35px_rgba(18,54,54,0.07)]"
            >
              <h3 className="font-heading text-[1.15rem] md:text-[1.4rem] leading-tight text-teal">{winner.month}</h3>
              <p className="mt-2 text-sm font-semibold text-text">{winner.name}</p>
              <p className="mt-0.5 text-[0.8rem] md:text-sm leading-snug text-muted-foreground">{winner.watch}</p>
              <p className="mt-0.5 text-[0.8rem] md:text-sm leading-snug text-muted-foreground">{winner.state}</p>
            </article>
          ))}
        </div>

        {/* PENDING LEGAL REVIEW (Ellis Carter) before going live */}
        <p className="mt-8 text-center text-sm text-muted-foreground text-pretty">
          Missing a month? We&apos;re adding every past drawing to this list.{" "}
          <a
            href="mailto:amit@watchnlearn.org"
            className="text-teal underline underline-offset-2 hover:text-gold"
          >
            Email us
          </a>{" "}
          for the full record.
        </p>
      </div>
    </section>
  )
}
