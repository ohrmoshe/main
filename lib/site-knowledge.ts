const PAGES = [
  { path: "/", label: "HOME PAGE" },
  { path: "/terms", label: "OFFICIAL RULES (/terms)" },
  { path: "/privacy", label: "PRIVACY POLICY (/privacy)" },
]

const CACHE_MS = 10 * 60_000
const MAX_CHARS_PER_PAGE = 14_000

let cache: { text: string; expires: number } | null = null
let inflight: Promise<string> | null = null

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#x27;": "'",
  "&#39;": "'",
  "&apos;": "'",
  "&nbsp;": " ",
  "&rsquo;": "'",
  "&lsquo;": "'",
  "&ldquo;": '"',
  "&rdquo;": '"',
  "&mdash;": "-",
  "&ndash;": "-",
  "&hellip;": "...",
}

function htmlToText(html: string): string {
  return html
    .replace(/<(script|style|noscript|svg|template)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<\/(p|div|section|article|li|h[1-6]|tr|header|footer|br)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, (e) => ENTITIES[e.toLowerCase()] ?? " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim()
}

function siteOrigin(requestUrl: string): string {
  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL
  if (process.env.VERCEL_ENV === "production" && prod) return `https://${prod}`
  return new URL(requestUrl).origin
}

async function readPages(origin: string): Promise<string> {
  const sections = await Promise.all(
    PAGES.map(async ({ path, label }) => {
      try {
        const res = await fetch(new URL(path, origin), {
          headers: { "x-site-knowledge": "1" },
          cache: "no-store",
          signal: AbortSignal.timeout(8000),
        })
        if (!res.ok) return ""
        const text = htmlToText(await res.text()).slice(0, MAX_CHARS_PER_PAGE)
        return text ? `=== ${label} ===\n${text}` : ""
      } catch {
        return ""
      }
    }),
  )
  return sections.filter(Boolean).join("\n\n")
}

/** Returns the current visible text of the public site, refreshed every 10 minutes. */
export async function getSiteKnowledge(requestUrl: string): Promise<string> {
  if (cache && cache.expires > Date.now()) return cache.text
  if (!inflight) {
    inflight = readPages(siteOrigin(requestUrl))
      .then((text) => {
        if (text) cache = { text, expires: Date.now() + CACHE_MS }
        return text || cache?.text || ""
      })
      .finally(() => {
        inflight = null
      })
  }
  return inflight
}
