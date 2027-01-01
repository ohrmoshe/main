import Image from "next/image"
import Link from "next/link"
import { getDrawingInfo } from "@/lib/drawing"
import { SAHAR_PRIZE, PRIZE_TBD_LABEL, SAHAR_PRIZE_VALUE_LABEL } from "@/lib/prize"
import { CountdownClock } from "./countdown-clock"
import { WhatsAppShareButton } from "./whatsapp-share-button"
import { FREE_ENTRY_HREF } from "./sweepstakes-disclosure"
import { TicketCounter } from "./ticket-counter"

const TRUST_POINTS = ["501(c)(3) nonprofit", "Live Zoom drawing", "Free mail-in entry"]

export function SaharHero({ remaining, cap }: { remaining: number; cap: number }) {
  const soldOut = remaining <= 0
  const { dateLabel, timeLabel, targetTime } = getDrawingInfo()

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-teal2 text-cream pt-[96px] pb-10 md:pt-[110px] md:pb-14 px-5 lg:px-0"
    >
      {/* Macro watch-movement photo, darkened so text stays readable */}
      <Image
        src="/images/hero-movement.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-center opacity-40"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(100deg, rgba(18,54,54,0.96) 0%, rgba(18,54,54,0.82) 45%, rgba(18,54,54,0.55) 100%), radial-gradient(circle at 85% 10%, rgba(225,192,141,0.22), transparent 40%)",
        }}
      />

      <div className="relative w-full max-w-[1180px] mx-auto grid grid-cols-1 lg:grid-cols-[1fr_440px] gap-7 lg:gap-14 items-center">
        {/* Copy + CTA */}
        <div>
          <div className="flex items-center gap-3 mb-4">
            <span aria-hidden="true" className="h-px w-8 bg-gold" />
            <p className="text-[0.66rem] md:text-[0.72rem] font-extrabold tracking-[0.18em] uppercase text-gold">
              Support a Kollel · Win a {SAHAR_PRIZE_VALUE_LABEL ? `${SAHAR_PRIZE_VALUE_LABEL} ` : "Luxury "}Watch
            </p>
          </div>

          <h1 className="font-heading font-light text-[clamp(2.6rem,6.4vw,4.9rem)] leading-[0.95] tracking-[-0.03em] text-balance">
            Timeless Watches.
            <span className="block text-gold2">Eternal Impact.</span>
          </h1>

          <p className="text-[0.98rem] md:text-[1.08rem] leading-relaxed text-cream/85 max-w-[540px] mt-4 text-pretty">
            {SAHAR_PRIZE ? (
              <>
                This drawing&apos;s prize is a {SAHAR_PRIZE_VALUE_LABEL} {SAHAR_PRIZE.shortName}, drawn{" "}
              </>
            ) : (
              <>This drawing&apos;s prize is to be determined, drawn </>
            )}
            <strong className="text-cream">live on Zoom</strong>. Make a one-time gift to support a Kollel of Torah
            learning, or you can{" "}
            <Link href={FREE_ENTRY_HREF} className="text-gold2 underline underline-offset-2 hover:text-gold">
              enter free by mail
            </Link>
            .
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 max-w-[320px]">
            {soldOut ? (
              <div className="flex flex-col items-center justify-center gap-0.5 rounded-[20px] border border-gold/60 px-3 py-3 text-center text-gold2">
                <span className="text-xs font-extrabold uppercase tracking-[0.1em]">One-Time Entry</span>
                <span className="font-heading text-2xl leading-tight">Sold Out</span>
              </div>
            ) : (
              <Link
                href="#donate"
                className="flex flex-col items-center justify-center gap-0.5 rounded-[20px] px-3 py-3 text-center text-teal2 transition-transform hover:-translate-y-0.5"
                style={{
                  background: "linear-gradient(135deg, var(--gold), var(--gold2))",
                  boxShadow: "0 12px 30px rgba(200,155,92,0.32)",
                }}
              >
                <span className="text-xs font-extrabold uppercase tracking-[0.1em]">One-Time Entry</span>
                <span className="font-heading text-2xl leading-tight">From $180</span>
              </Link>
            )}
            <TicketCounter remaining={remaining} cap={cap} className="mt-2" />
          </div>

          <ul className="hidden md:flex flex-wrap gap-x-5 gap-y-2 mt-6 text-[0.8rem] text-cream/80">
            {TRUST_POINTS.map((point) => (
              <li key={point} className="flex items-center gap-2">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-gold" />
                {point}
              </li>
            ))}
          </ul>

          <p className="text-cream/60 text-xs mt-4 leading-relaxed">
            Donations go to{" "}
            <Link
              href="https://kollelohrmoshe.org"
              target="_blank"
              className="text-gold2 underline underline-offset-2 hover:text-gold"
            >
              Kollel Ohr Moshe
            </Link>
            , a 501(c)(3) organization · Tax ID 33-3914717
          </p>
        </div>

        {/* Prize card */}
        <aside className="rounded-[26px] border border-gold/60 bg-teal2/70 backdrop-blur-sm p-4 md:p-5 shadow-[0_24px_70px_rgba(0,0,0,0.35)]">
          {SAHAR_PRIZE ? (
            <>
              <div className="relative rounded-[18px] bg-cream2 overflow-hidden">
                <div className="absolute top-3 left-3 z-10 text-[0.64rem] font-extrabold tracking-[0.18em] uppercase text-gold">
                  This Drawing&apos;s Prize
                </div>
                <Image
                  src={SAHAR_PRIZE.image}
                  alt={SAHAR_PRIZE.imageAlt}
                  width={900}
                  height={900}
                  className="mx-auto h-[210px] md:h-[280px] w-auto object-contain"
                />
              </div>

              <div className="flex items-end justify-between gap-4 mt-4">
                <div className="min-w-0">
                  <h2 className="font-heading text-[1.7rem] md:text-3xl font-light leading-none text-balance">
                    {SAHAR_PRIZE.name}
                  </h2>
                  <p className="text-cream/65 text-[0.7rem] mt-1.5 truncate">{SAHAR_PRIZE.details}</p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[0.6rem] font-extrabold uppercase tracking-[0.16em] text-gold">Value</div>
                  <div className="font-heading text-[2rem] md:text-4xl font-light leading-none text-gold2">
                    {SAHAR_PRIZE_VALUE_LABEL}
                  </div>
                </div>
              </div>

              <ul className="hidden md:flex flex-wrap gap-1.5 mt-3">
                {SAHAR_PRIZE.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="rounded-full border border-cream/25 px-2.5 py-0.5 text-[0.7rem] font-semibold text-cream/90"
                  >
                    {highlight}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="rounded-[18px] border border-gold/50 bg-teal2/50 px-5 py-10 text-center">
              <div className="text-[0.66rem] font-extrabold tracking-[0.18em] uppercase text-gold">
                This Drawing&apos;s Prize
              </div>
              <h2 className="font-heading text-4xl font-light leading-none text-gold2 mt-3 text-balance">
                {PRIZE_TBD_LABEL}
              </h2>
            </div>
          )}

          <div className="pt-4 mt-4 border-t border-cream/15">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 mb-1">
              <span className="text-[0.68rem] font-extrabold tracking-[0.16em] uppercase text-gold">
                Drawing · {dateLabel}
              </span>
              <span className="text-cream/75 text-xs">Live on Zoom at {timeLabel}</span>
            </div>
            <CountdownClock targetTime={targetTime} />
          </div>

          {soldOut ? (
            <div className="mt-4 w-full inline-flex items-center justify-center rounded-full border border-gold/60 px-5 py-3 text-sm font-bold text-gold2">
              All {cap.toLocaleString("en-US")} Entries Sold
            </div>
          ) : (
            <Link
              href="#donate"
              className="mt-4 w-full inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-bold text-teal2 transition-transform hover:-translate-y-0.5"
              style={{
                background: "linear-gradient(135deg, var(--gold), var(--gold2))",
                boxShadow: "0 12px 30px rgba(200,155,92,0.32)",
              }}
            >
              Enter to Win
            </Link>
          )}
          <WhatsAppShareButton className="mt-3" />
          <p className="text-cream/70 text-xs text-center mt-2.5">
            No donation necessary.{" "}
            <Link href={FREE_ENTRY_HREF} className="text-gold2 underline underline-offset-2 hover:text-gold">
              Enter free by mail
            </Link>
          </p>
        </aside>
      </div>
    </section>
  )
}
