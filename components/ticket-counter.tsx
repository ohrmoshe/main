type TicketCounterProps = {
  remaining: number
  cap: number
  className?: string
}

export function TicketCounter({ remaining, cap, className = "" }: TicketCounterProps) {
  const soldOut = remaining <= 0
  const percentLeft = Math.max(0, Math.min(100, (remaining / cap) * 100))

  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[0.68rem] font-extrabold tracking-[0.16em] uppercase text-gold">
          {soldOut ? "Sold Out" : "Tickets Remaining"}
        </span>
        <span className="text-cream/70 text-xs">of {cap.toLocaleString("en-US")}</span>
      </div>
      <div className="font-heading text-[2.4rem] leading-none text-cream mt-1.5 tabular-nums" aria-live="polite">
        {remaining.toLocaleString("en-US")}
      </div>
      <div
        role="progressbar"
        aria-label="Tickets remaining"
        aria-valuemin={0}
        aria-valuemax={cap}
        aria-valuenow={remaining}
        className="mt-2.5 h-1.5 w-full rounded-full bg-cream/15 overflow-hidden"
      >
        <div className="h-full rounded-full bg-gold" style={{ width: `${percentLeft}%` }} />
      </div>
    </div>
  )
}
