export function HowItWorks({ oneTime = false }: { oneTime?: boolean }) {
  return (
    <section className="py-10 md:py-14 px-5 lg:px-0 bg-cream scroll-mt-16" id="how">
      <div className="w-full max-w-[1180px] mx-auto">
        <div className="text-center max-w-[740px] mx-auto mb-6 md:mb-8">
          <div className="text-[0.68rem] font-extrabold tracking-[0.16em] uppercase text-gold mb-2">
            The Process
          </div>
          <h2 className="font-heading text-[clamp(1.8rem,3.2vw,3rem)] font-light text-text leading-none tracking-[-0.035em]">
            How It Works
          </h2>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
          <Step
            number="1"
            title={oneTime ? "Make a One-Time Donation" : "Make a Donation"}
            description={
              oneTime
                ? "Choose the one-time gift that feels right. Every donation goes directly toward supporting Torah learning in our community. There is nothing to subscribe to and you will not be charged again."
                : "Choose a giving tier that feels right. Every donation goes directly toward supporting Torah learning in our community."
            }
          />
          <Step
            number="2"
            title="You're Entered"
            description={
              oneTime
                ? "As a token of appreciation, you're entered into this drawing only. You can also enter free by mail, and every entry has the same chance of winning."
                : "As a token of appreciation, you're entered into our monthly drawing. You can also enter free by mail, and every entry has the same chance of winning."
            }
          />
          <Step
            number="3"
            title="Live Drawing"
            description="Winners are drawn live on Zoom using WheelOfNames.com. You'll be notified by email — and celebrated by the entire community."
          />
        </ol>
      </div>
    </section>
  )
}

function Step({ number, title, description }: { number: string; title: string; description: string }) {
  return (
    <li className="flex gap-4 items-start bg-cream2 border border-teal/[0.08] rounded-[20px] p-4 md:p-6 shadow-[0_14px_35px_rgba(18,54,54,0.07)] md:flex-col md:gap-0">
      <div
        aria-hidden="true"
        className="shrink-0 size-10 md:size-11 rounded-full bg-teal text-gold2 font-heading text-xl flex items-center justify-center ring-4 ring-gold/25"
      >
        {number}
      </div>
      <div className="md:mt-4">
        <h3 className="text-[1.05rem] md:text-[1.2rem] font-semibold text-text leading-snug">{title}</h3>
        <p className="text-[0.85rem] md:text-[0.9rem] leading-relaxed text-muted-foreground mt-1">{description}</p>
      </div>
    </li>
  )
}
