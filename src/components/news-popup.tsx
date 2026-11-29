"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"

interface Slide { icon: string; title: string; body: string }

// Popup de onboarding de uma novidade. Aparece até a pessoa fechar ou concluir; depois nunca mais.
// Em "preview" (admin revendo ou testando um rascunho) não registra que foi visto.
export function NewsPopup({ announcement, preview = false, onClose }: {
  announcement: { id: string; title: string; slides: Slide[] }
  preview?: boolean
  onClose?: () => void
}) {
  const [open, setOpen] = useState(true)
  const [index, setIndex] = useState(0)
  const dialogRef = useRef<HTMLDivElement>(null)
  const { slides } = announcement
  const last = index === slides.length - 1
  const slide = slides[index]

  const close = useCallback(() => {
    setOpen(false)
    onClose?.()
    if (!preview) fetch(`/api/novidades/${announcement.id}/visto`, { method: "POST" }).catch(() => {})
  }, [announcement.id, preview, onClose])

  useEffect(() => {
    if (!open) return
    dialogRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close()
      if (e.key === "ArrowRight") setIndex((i) => Math.min(i + 1, slides.length - 1))
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(i - 1, 0))
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open, close, slides.length])

  if (!open || !slide) return null

  return (
    <div className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center p-4" style={{ background: "rgba(4,4,10,0.72)", backdropFilter: "blur(6px)" }} onClick={close}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="news-popup-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md overflow-hidden rounded-3xl outline-none animate-fade-up"
        style={{ background: "linear-gradient(170deg, #1b1830 0%, #111120 60%)", border: "1px solid rgba(201,168,76,0.3)", boxShadow: "0 30px 80px rgba(0,0,0,0.6), 0 0 60px rgba(201,168,76,0.1)" }}
      >
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-40" style={{ background: "radial-gradient(ellipse 60% 100% at 50% 0%, rgba(240,200,120,0.18), transparent 70%)" }} />

        <div className="relative flex items-center justify-between px-5 pt-5">
          <span className="text-[10px] font-semibold uppercase tracking-[0.25em] px-2 py-1 rounded-full" style={{ color: "#1a1200", background: "linear-gradient(135deg, #c9a84c, #f0d080)" }}>
            ✨ Novidade
          </span>
          <button type="button" onClick={close} aria-label="Fechar" className="w-8 h-8 rounded-full flex items-center justify-center text-sm transition-colors hover:bg-[var(--surface-2)]" style={{ color: "var(--muted)" }}>✕</button>
        </div>

        <div className="relative px-6 pb-6 pt-4 text-center" aria-live="polite">
          <p className="text-xs" style={{ color: "var(--primary)" }}>{announcement.title}</p>
          <div className="mx-auto mt-5 flex h-20 w-20 items-center justify-center rounded-full text-4xl" style={{ background: "var(--surface-2)", border: "1px solid rgba(201,168,76,0.35)", boxShadow: "0 0 30px rgba(201,168,76,0.15)" }}>
            {slide.icon || "✨"}
          </div>
          <h2 id="news-popup-title" className="mt-5 text-2xl font-bold" style={{ fontFamily: "var(--font-cormorant)" }}>{slide.title}</h2>
          <p className="mt-2 text-sm leading-relaxed min-h-[4.5rem]" style={{ color: "#b4b2c8" }}>{slide.body}</p>

          {slides.length > 1 && (
            <div className="mt-4 flex justify-center gap-1.5" aria-label={`Etapa ${index + 1} de ${slides.length}`}>
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Ir para a etapa ${i + 1}`}
                  className="h-1.5 rounded-full transition-all"
                  style={{ width: i === index ? 20 : 6, background: i === index ? "var(--primary)" : "var(--border-bright)" }}
                />
              ))}
            </div>
          )}

          <div className="mt-6 flex items-center justify-between gap-3">
            {index > 0 ? (
              <button type="button" onClick={() => setIndex(index - 1)} className="px-4 py-2 rounded-lg text-sm transition-colors hover:text-[var(--text)]" style={{ color: "var(--muted)" }}>Voltar</button>
            ) : (
              <Link href="/novidades" onClick={close} className="px-4 py-2 rounded-lg text-xs transition-colors hover:text-[var(--text)]" style={{ color: "var(--muted)" }}>Ver todas</Link>
            )}
            <button
              type="button"
              onClick={() => (last ? close() : setIndex(index + 1))}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold transition-all hover:brightness-110 active:scale-95"
              style={{ background: "linear-gradient(135deg, #c9a84c 0%, #f0c878 100%)", color: "#1a1200" }}
            >
              {last ? "Entendi!" : "Próximo"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
