import Link from "next/link"

export const FREE_ENTRY_HREF = "/terms#free-entry"
export const TAX_RULES_HREF = "/terms#tax-deductibility"

type Tone = "dark" | "light"

const toneStyles: Record<Tone, { text: string; strong: string; link: string }> = {
  dark: { text: "text-cream/75", strong: "text-cream", link: "text-gold2 hover:text-gold" },
  light: { text: "text-teal/70", strong: "text-teal", link: "text-gold hover:text-gold2" },
}

export function SweepstakesDisclosure({
  tone = "dark",
  align = "center",
  className = "",
}: {
  tone?: Tone
  align?: "center" | "left"
  className?: string
}) {
  const styles = toneStyles[tone]
  return (
    <div
      className={`flex flex-col gap-1.5 text-sm leading-relaxed ${styles.text} ${
        align === "center" ? "text-center" : "text-left"
      } ${className}`}
    >
      <p>
        <strong className={styles.strong}>
          No purchase or donation necessary. A donation does not increase your chances of winning.
        </strong>{" "}
        <Link href={FREE_ENTRY_HREF} className={`underline underline-offset-2 ${styles.link}`}>
          How to enter free by mail
        </Link>
      </p>
      <p>
        Donations are welcome from everyone, everywhere. Donations from residents of New York and Florida are
        welcome, but they do not come with entries into the Sweepstakes. The prize drawing is open to legal U.S. residents 18 and
        older, excluding residents of New York and Florida. For tax
        treatment of donations, see{" "}
        <Link href={TAX_RULES_HREF} className={`underline underline-offset-2 ${styles.link}`}>
          Official Rules, Section 11
        </Link>
        .
      </p>
    </div>
  )
}
