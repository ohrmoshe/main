"use client"

import { useEffect, useRef, useState } from "react"
import { useChat } from "@ai-sdk/react"
import { MessageCircle, Send, X } from "lucide-react"

const SUGGESTIONS = [
  "How does the drawing work?",
  "Which plan should I pick?",
  "Is my donation tax-deductible?",
]

const GREETING =
  "Hi, I'm the Watch & Learn assistant. Ask me anything about the monthly drawing, the prize, or which plan fits you best."

export function SalesChat() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState("")
  const { messages, sendMessage, status, error } = useChat()
  const endRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const busy = status === "submitted" || status === "streaming"

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" })
  }, [messages, status, open])

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  function send(text: string) {
    const trimmed = text.trim()
    if (!trimmed || busy) return
    sendMessage({ text: trimmed })
    setInput("")
  }

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open chat assistant"
          className="fixed z-50 right-4 bottom-20 md:bottom-6 md:right-6 flex items-center gap-2 rounded-full bg-gold text-teal2 pl-4 pr-5 py-3 text-sm font-bold shadow-[0_10px_30px_rgba(18,54,54,0.35)] transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold2"
        >
          <MessageCircle className="size-5" aria-hidden="true" />
          Ask us
        </button>
      )}

      {open && (
        <section
          role="dialog"
          aria-label="Watch & Learn assistant"
          className="fixed z-50 inset-x-3 bottom-3 h-[min(560px,calc(100dvh-1.5rem))] md:inset-x-auto md:right-6 md:bottom-6 md:w-[380px] flex flex-col overflow-hidden rounded-3xl border border-gold/40 bg-cream shadow-[0_24px_70px_rgba(18,54,54,0.45)]"
        >
          <header className="flex items-center justify-between bg-teal text-cream px-5 py-3.5">
            <div>
              <h2 className="font-heading text-xl leading-none">Watch &amp; Learn</h2>
              <p className="text-xs text-cream/70 mt-1">Questions about the drawing? Ask away.</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="rounded-full p-2 text-cream/80 hover:text-gold2 hover:bg-cream/10 focus-visible:outline-2 focus-visible:outline-gold2"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3" aria-live="polite">
            <Bubble role="assistant">{GREETING}</Bubble>

            {messages.length === 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="rounded-full border border-teal/20 bg-cream2 px-3 py-1.5 text-[0.8rem] text-teal hover:border-gold hover:text-teal2 transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {messages.map((m) => {
              const text = m.parts.map((p) => (p.type === "text" ? p.text : "")).join("")
              if (!text) return null
              return (
                <Bubble key={m.id} role={m.role === "user" ? "user" : "assistant"}>
                  {text}
                </Bubble>
              )
            })}

            {status === "submitted" && (
              <Bubble role="assistant">
                <span className="text-muted-foreground">Typing…</span>
              </Bubble>
            )}

            {error && (
              <p className="text-[0.8rem] text-destructive text-center">
                Something went wrong. Please try again, or email amit@watchnlearn.com.
              </p>
            )}
            <div ref={endRef} />
          </div>

          <div className="border-t border-teal/10 bg-cream2 px-4 pt-3 pb-3">
            <a
              href="#donate"
              onClick={() => setOpen(false)}
              className="block text-center rounded-full bg-teal text-gold2 text-[0.82rem] font-bold py-2 mb-2.5 hover:bg-teal2 transition-colors"
            >
              See monthly plans
            </a>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                send(input)
              }}
              className="flex items-center gap-2"
            >
              <label htmlFor="sales-chat-input" className="sr-only">
                Your question
              </label>
              <input
                id="sales-chat-input"
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={500}
                placeholder="Type your question…"
                className="flex-1 min-w-0 rounded-full border border-teal/20 bg-cream px-4 py-2.5 text-base text-text placeholder:text-muted-foreground focus:outline-2 focus:outline-gold"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                aria-label="Send message"
                className="shrink-0 rounded-full bg-gold text-teal2 p-3 disabled:opacity-50 hover:bg-gold2 transition-colors"
              >
                <Send className="size-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        </section>
      )}
    </>
  )
}

function Bubble({ role, children }: { role: "user" | "assistant"; children: React.ReactNode }) {
  const isUser = role === "user"
  return (
    <div
      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[0.9rem] leading-relaxed whitespace-pre-wrap ${
        isUser
          ? "self-end bg-teal text-cream rounded-br-md"
          : "self-start bg-cream2 text-text border border-teal/10 rounded-bl-md"
      }`}
    >
      {children}
    </div>
  )
}
