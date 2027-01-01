"use client"

import { useState, type ReactNode } from "react"

export type AdminTab = {
  id: string
  label: string
  description: string
  content: ReactNode
}

export function AdminShell({ tabs, initialTab }: { tabs: AdminTab[]; initialTab?: string }) {
  const [active, setActive] = useState(
    tabs.some((t) => t.id === initialTab) ? (initialTab as string) : tabs[0].id,
  )

  const select = (id: string) => {
    setActive(id)
    const url = new URL(window.location.href)
    url.searchParams.set("tab", id)
    window.history.replaceState(null, "", url)
    window.scrollTo({ top: 0 })
  }

  const current = tabs.find((t) => t.id === active) ?? tabs[0]

  return (
    <div className="min-h-screen bg-teal">
      <header className="sticky top-0 z-30 border-b border-gold/20 bg-teal2">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 md:px-6">
          <div className="flex items-baseline gap-3">
            <span className="font-heading text-xl text-cream">Watch &amp; Learn</span>
            <span className="text-[0.6rem] tracking-[0.3em] uppercase text-gold">Admin</span>
          </div>
          <form action="/api/admin/logout" method="POST">
            <button className="border border-gold/30 px-3 py-1.5 text-[0.6rem] tracking-[0.2em] uppercase text-gold2 transition-colors hover:border-gold hover:text-gold">
              Log out
            </button>
          </form>
        </div>
        <nav aria-label="Admin sections" className="border-t border-gold/10 lg:hidden">
          <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 md:px-6">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => select(t.id)}
                aria-current={t.id === active ? "page" : undefined}
                className={`shrink-0 border-b-2 px-3 py-3 text-xs tracking-[0.15em] uppercase transition-colors ${
                  t.id === active ? "border-gold text-cream" : "border-transparent text-cream/60 hover:text-cream"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </nav>
      </header>

      <div className="mx-auto flex max-w-7xl gap-10 px-4 py-8 md:px-6 lg:py-10">
        <nav aria-label="Admin sections" className="hidden w-52 shrink-0 lg:block">
          <ul className="sticky top-24 flex flex-col gap-1">
            {tabs.map((t) => (
              <li key={t.id}>
                <button
                  onClick={() => select(t.id)}
                  aria-current={t.id === active ? "page" : undefined}
                  className={`w-full border-l-2 px-4 py-2.5 text-left text-sm transition-colors ${
                    t.id === active
                      ? "border-gold bg-gold/10 text-cream"
                      : "border-transparent text-cream/60 hover:bg-gold/5 hover:text-cream"
                  }`}
                >
                  {t.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <main className="min-w-0 flex-1">
          <div className="mb-8 border-b border-gold/20 pb-6">
            <h1 className="font-heading text-3xl text-cream text-balance md:text-4xl">{current.label}</h1>
            <p className="mt-2 text-sm leading-relaxed text-cream/60 text-pretty">{current.description}</p>
          </div>
          {tabs.map((t) => (
            <div key={t.id} hidden={t.id !== active} className="flex flex-col gap-10">
              {t.content}
            </div>
          ))}
        </main>
      </div>
    </div>
  )
}
