import Image from "next/image"
import Link from "next/link"
import { WHATSAPP_GROUP_URL, WhatsAppIcon } from "./whatsapp"

export function Footer({ oneTime = false }: { oneTime?: boolean }) {
  return (
    <footer className="bg-teal2 text-cream py-14 px-5 lg:px-0">
      <div className="w-full max-w-[1180px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-[1.2fr_.8fr_.8fr] gap-8">
          {/* Branding */}
          <div>
            <h2 className="font-heading text-2xl">Watch &amp; Learn</h2>
            <p className="text-cream/80 text-sm mt-1">Support a Kollel · Win a Watch</p>
            <Image
              src="/images/kollel-logo.png"
              alt="Kollel Ohr Moshe Logo"
              width={82}
              height={82}
              className="w-[82px] h-auto mt-4"
            />
            <p className="text-cream/80 text-sm mt-3">
              A project of{" "}
              <Link href="https://kollelohrmoshe.org" target="_blank" className="hover:text-gold2 transition-colors">
                Kollel Ohr Moshe
              </Link>
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="font-semibold mb-3">Links</h3>
            <div className="flex flex-wrap gap-3 text-cream/80 text-sm">
              {!oneTime && <Link href="#how" className="hover:text-gold2 transition-colors">How It Works</Link>}
              <Link href="#top" className="hover:text-gold2 transition-colors">The Prize</Link>
              <Link href="#donate" className="hover:text-gold2 transition-colors">Donate</Link>
              {!oneTime && <Link href="#winners" className="hover:text-gold2 transition-colors">Winners</Link>}
              {!oneTime && (
                <Link href="/cancel" className="hover:text-gold2 transition-colors">Cancel Subscription</Link>
              )}
              <Link href="/terms" className="hover:text-gold2 transition-colors">Terms &amp; Conditions</Link>
              <Link href="/privacy" className="hover:text-gold2 transition-colors">Privacy Policy</Link>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold mb-3">Contact</h3>
            <p className="text-cream/80 text-sm leading-relaxed">
              <a href="mailto:amit@watchnlearn.org" className="hover:text-gold2 transition-colors">
                amit@watchNlearn.org
              </a>
              <br />
              <a href="tel:+13106924235" className="hover:text-gold2 transition-colors">
                (310) 692-4235
              </a>
              <br />
              <br />
              Los Angeles, California
            </p>
            <a
              href={WHATSAPP_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-gold/60 px-4 py-2.5 text-sm font-bold text-gold2 transition-colors hover:bg-gold2 hover:text-teal2"
            >
              <WhatsAppIcon className="size-4" />
              Join our WhatsApp group
            </a>
            <p className="text-cream/60 text-sm mt-2 leading-relaxed">Drawing updates and winner announcements.</p>
          </div>
        </div>

        <div className="border-t border-cream/12 mt-9 pt-6 text-cream/60 text-sm">
          © 2026 Watch &amp; Learn · A project of{" "}
          <Link href="https://kollelohrmoshe.org" target="_blank" className="hover:text-gold2 transition-colors">
            Kollel Ohr Moshe
          </Link>{" "}
          · Tax ID 33-3914717 · All Rights Reserved
        </div>
      </div>
    </footer>
  )
}
