import Image from "next/image"
import Link from "next/link"
import { getDrawingInfo } from "@/lib/drawing"
import { CURRENT_PRIZE, PRIZE_TBD_LABEL, PRIZE_VALUE_LABEL } from "@/lib/prize"
import { CountdownClock } from "./countdown-clock"
import { FREE_ENTRY_HREF } from "./sweepstakes-disclosure"

export function SaharHero() {
  const { dateLabel, timeLabel, targetTime } = getDrawingInfo()

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-teal text-cream py-14 md:py-20 px-5 lg:px-0"
      style={{
        backgroundImage:
          "radial-gradient(circle at 80% 5%, rgba(225,192,141,0.28), transparent 34%), linear-gradient(135deg, var(--teal), var(--teal2))",
      }}
    >
      <div className="w-full max-w-[1180px] mx-auto grid grid-cols-1 lg:grid-cols-[1.05fr_.95fr] gap-8 lg:gap-14 items-center">
        <div>
          <Image
            src="/images/watchnlearn-logo.png"
            alt="Watch & Learn"
            width={210}
            height={105}
            priority
            style={{ height: "auto" }}
            className="w-40 md:w-52 mb-6 drop-shadow-[0_4px_32px_rgba(200,155,92,0.18)]"
          />
          <h1 className="font-heading font-light text-[clamp(2.2rem,6vw,5.5rem)] leading-[0.95] tracking-[-0.03em] mb-4 text-balance">
            Timeless Watches.
            <span className="block text-gold2">Eternal Impact.</span>
          </h1>
          <div className="text-[0.66rem] font-extrabold tracking-[0.16em] uppercase text-gold mb-4">
            Support a Kollel · Win a {PRIZE_VALUE_LABEL ? `${PRIZE_VALUE_LABEL} ` : "Luxury "}Watch
          </div>
          <p className="text-[1.05rem] md:text-[1.1rem] leading-relaxed text-cream/85 max-w-[560px] text-pretty">
            {CURRENT_PRIZE ? (
              <>
                This drawing&apos;s prize is a {PRIZE_VALUE_LABEL} {CURRENT_PRIZE.shortName}, drawn{" "}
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

          <div className="mt-6 grid gap-3 max-w-[320px]">
            <Link
              href="#donate"
              className="flex flex-col items-center justify-center gap-0.5 rounded-[22px] px-3 py-3 text-center text-teal2 transition-transform hover:-translate-y-0.5"
              style={{
                background: "linear-gradient(135deg, var(--gold), var(--gold2))",
                boxShadow: "0 12px 30px rgba(200,155,92,0.32)",
              }}
            >
              <span className="text-xs font-extrabold uppercase tracking-[0.1em]">One-Time Entry</span>
              <span className="font-heading text-2xl leading-tight">From $180</span>
            </Link>
          </div>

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

        <aside className="rounded-[28px] border border-gold/70 bg-cream/[0.11] p-5 md:p-7 shadow-[0_24px_70px_rgba(200,155,92,0.22)]">
          {CURRENT_PRIZE ? (
            <>
              <div className="relative rounded-[22px] bg-cream2 p-2 md:p-3 flex flex-col items-center justify-center text-center mb-5 min-h-[220px] md:min-h-[300px] overflow-hidden">
                <div className="absolute top-3 left-3 z-10 text-[0.7rem] font-extrabold tracking-[0.18em] uppercase text-gold">
                  This Drawing&apos;s Prize
                </div>
                <Image
                  src={CURRENT_PRIZE.image}
                  alt={CURRENT_PRIZE.imageAlt}
                  width={900}
                  height={900}
                  className="h-auto w-full object-contain"
                />
              </div>
              <h2 className="font-heading text-3xl md:text-4xl font-light leading-none">{CURRENT_PRIZE.name}</h2>
              <p className="text-cream/70 text-xs mt-1.5">{CURRENT_PRIZE.details}</p>
              <div className="rounded-[20px] border border-gold/50 bg-teal2/50 px-5 py-4 mt-5 mb-5">
                <div className="text-[0.7rem] font-extrabold uppercase tracking-[0.16em] text-gold">Prize value</div>
                <div className="font-heading text-5xl md:text-6xl font-light leading-none text-gold2 mt-1">
                  {PRIZE_VALUE_LABEL}
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-[22px] border border-gold/50 bg-teal2/50 px-5 py-10 md:py-14 text-center mb-5">
              <div className="text-[0.7rem] font-extrabold tracking-[0.18em] uppercase text-gold">
                This Drawing&apos;s Prize
              </div>
              <h2 className="font-heading text-4xl md:text-5xl font-light leading-none text-gold2 mt-3 text-balance">
                {PRIZE_TBD_LABEL}
              </h2>
            </div>
          )}

          <div className="pt-5 border-t border-cream/15">
            <div className="text-[0.72rem] font-extrabold tracking-[0.16em] uppercase text-gold mb-1.5">
              Drawing · {dateLabel}
            </div>
            <p className="text-cream/85 text-sm mb-1">Live on Zoom at {timeLabel}</p>
            <CountdownClock targetTime={targetTime} />
          </div>

          <p className="text-cream/70 text-xs text-center mt-5">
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
