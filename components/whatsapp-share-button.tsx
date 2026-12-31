import { WhatsAppIcon } from "./whatsapp"

const SHARE_MESSAGE =
  "Take a look at Watch & Learn: a monthly gift to a Torah kollel, with a live watch drawing on Zoom. https://watchnlearn.org/?utm_source=whatsapp&utm_medium=share"

const SHARE_HREF = `https://wa.me/?text=${encodeURIComponent(SHARE_MESSAGE)}`

export function WhatsAppShareButton({ className = "" }: { className?: string }) {
  return (
    <a
      href={SHARE_HREF}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-gold/60 px-5 py-2.5 text-sm font-bold text-gold2 transition-colors hover:border-gold hover:bg-gold/10 ${className}`}
    >
      <WhatsAppIcon className="size-4" />
      Share on WhatsApp
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  )
}
