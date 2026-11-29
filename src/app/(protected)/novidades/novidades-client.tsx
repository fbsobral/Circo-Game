"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NewsPopup } from "@/components/news-popup"
import { formatDate } from "@/lib/utils"

interface Slide { icon: string; title: string; body: string }
interface Item { id: string; title: string; summary: string; slides: Slide[]; publishedAt: string | null }

const emptySlide: Slide = { icon: "✨", title: "", body: "" }
const emptyForm = { title: "", summary: "", slides: [] as Slide[] }

const textareaClass = "w-full rounded-lg bg-[var(--surface-2)] border border-[var(--border)] px-4 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-colors resize-none"

function Editor({ initial, onCancel, onSaved }: { initial: Item | null; onCancel: () => void; onSaved: () => void }) {
  const [form, setForm] = useState(initial ? { title: initial.title, summary: initial.summary, slides: initial.slides } : emptyForm)
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)

  function updateSlide(i: number, patch: Partial<Slide>) {
    setForm((f) => ({ ...f, slides: f.slides.map((s, idx) => (idx === i ? { ...s, ...patch } : s)) }))
  }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError("")
    const res = await fetch(initial ? `/api/novidades/${initial.id}` : "/api/novidades", {
      method: initial ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    setSaving(false)
    const data = await res.json().catch(() => ({}))
    if (!res.ok) return setError(data.error ?? "Erro ao salvar")
    onSaved()
  }

  return (
    <form onSubmit={save} className="space-y-3 rounded-2xl p-5" style={{ background: "var(--surface)", border: "1px solid rgba(201,168,76,0.3)" }}>
      <Input placeholder="Título (ex.: Vídeos no feed!)" value={form.title} maxLength={80} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} required />
      <textarea placeholder="Resumo: vai na notificação, no e-mail e no histórico" value={form.summary} maxLength={500} rows={3} onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))} className={textareaClass} required />

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-widest text-[var(--muted)]">Slides do popup ({form.slides.length}/6)</span>
          <Button type="button" size="sm" variant="ghost" disabled={form.slides.length >= 6} onClick={() => setForm((f) => ({ ...f, slides: [...f.slides, { ...emptySlide }] }))}>+ Slide</Button>
        </div>
        {form.slides.length === 0 && <p className="text-xs text-[var(--muted)]">Sem slides, a novidade só aparece nas notificações e no histórico, sem popup.</p>}
        {form.slides.map((s, i) => (
          <div key={i} className="rounded-xl p-3 space-y-2" style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}>
            <div className="flex gap-2">
              <Input aria-label={`Ícone do slide ${i + 1}`} value={s.icon} maxLength={8} onChange={(e) => updateSlide(i, { icon: e.target.value })} className="!w-16 text-center" />
              <Input placeholder={`Título do slide ${i + 1}`} value={s.title} maxLength={60} onChange={(e) => updateSlide(i, { title: e.target.value })} />
              <button type="button" aria-label={`Remover slide ${i + 1}`} onClick={() => setForm((f) => ({ ...f, slides: f.slides.filter((_, idx) => idx !== i) }))} className="px-2 text-[var(--muted)] hover:text-[var(--text)]">✕</button>
            </div>
            <textarea placeholder="Texto do slide" value={s.body} maxLength={300} rows={2} onChange={(e) => updateSlide(i, { body: e.target.value })} className={textareaClass} />
          </div>
        ))}
      </div>

      {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
      <div className="flex justify-end gap-2">
        <Button type="button" size="sm" variant="ghost" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" size="sm" loading={saving}>Salvar rascunho</Button>
      </div>
    </form>
  )
}

export function NovidadesClient({ announcements, isAdmin }: { announcements: Item[]; isAdmin: boolean }) {
  const router = useRouter()
  const [editing, setEditing] = useState<Item | "new" | null>(null)
  const [preview, setPreview] = useState<Item | null>(null)
  const [publishing, setPublishing] = useState<Item | null>(null)
  const [sendEmail, setSendEmail] = useState(true)
  const [testMsg, setTestMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [message, setMessage] = useState("")

  const drafts = announcements.filter((a) => !a.publishedAt)
  const published = announcements.filter((a) => a.publishedAt)

  async function publish(item: Item) {
    setBusy(item.id)
    const res = await fetch(`/api/novidades/${item.id}/publicar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sendEmail }),
    })
    setBusy(null)
    setPublishing(null)
    const data = await res.json().catch(() => ({}))
    setMessage(res.ok ? `Publicada! ${data.notified} pessoas avisadas${sendEmail ? " (e-mails sendo enviados)" : ""}.` : data.error ?? "Erro ao publicar")
    router.refresh()
  }

  async function sendTest(item: Item) {
    setBusy(`test-${item.id}`)
    setTestMsg(null)
    const res = await fetch(`/api/novidades/${item.id}/email-teste`, { method: "POST" })
    setBusy(null)
    const data = await res.json().catch(() => ({}))
    setTestMsg(res.ok
      ? { ok: true, text: `E-mail de teste enviado para ${data.to}. Confira a caixa de entrada e o spam.` }
      : { ok: false, text: data.error ?? "Não foi possível enviar o e-mail de teste" })
  }

  async function remove(item: Item) {
    if (!confirm(`Apagar "${item.title}"?`)) return
    setBusy(item.id)
    await fetch(`/api/novidades/${item.id}`, { method: "DELETE" })
    setBusy(null)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      {isAdmin && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Rascunhos ({drafts.length})</h2>
            {editing === null && <Button size="sm" onClick={() => setEditing("new")}>+ Nova novidade</Button>}
          </div>
          {message && <p className="text-sm" style={{ color: "var(--primary)" }}>{message}</p>}
          {editing !== null && (
            <Editor key={editing === "new" ? "new" : editing.id} initial={editing === "new" ? null : editing} onCancel={() => setEditing(null)} onSaved={() => { setEditing(null); router.refresh() }} />
          )}
          {drafts.map((d) => (
            <article key={d.id} className="rounded-2xl p-4 space-y-2" style={{ background: "var(--surface)", border: "1px dashed var(--border-bright)" }}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{d.title}</div>
                  <p className="text-xs text-[var(--muted)] mt-0.5">{d.summary}</p>
                  <p className="text-[11px] text-[var(--muted)] mt-1">{d.slides.length ? `${d.slides.length} slide${d.slides.length > 1 ? "s" : ""} no popup` : "Sem popup"}</p>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full flex-shrink-0" style={{ border: "1px solid var(--border-bright)", color: "var(--muted)" }}>rascunho</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => { setPublishing(d); setSendEmail(true); setTestMsg(null) }}>Publicar</Button>
                {d.slides.length > 0 && <Button size="sm" variant="outline" onClick={() => setPreview(d)}>Ver popup</Button>}
                <Button size="sm" variant="ghost" onClick={() => setEditing(d)}>Editar</Button>
                <Button size="sm" variant="ghost" onClick={() => remove(d)}>Apagar</Button>
              </div>
              {publishing?.id === d.id && (
                <div className="rounded-xl p-3 space-y-3" style={{ background: "var(--primary-dim)", border: "1px solid rgba(201,168,76,0.35)" }}>
                  <p className="text-sm">Todo mundo vai receber uma notificação no app{d.slides.length ? " e ver o popup na próxima vez que entrar" : ""}.</p>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={sendEmail} onChange={(e) => setSendEmail(e.target.checked)} className="accent-[var(--primary)]" />
                      Enviar também por e-mail
                    </label>
                    <Button size="sm" variant="outline" loading={busy === `test-${d.id}`} onClick={() => sendTest(d)}>Enviar e-mail de teste para mim</Button>
                  </div>
                  {testMsg && <p className="text-xs" style={{ color: testMsg.ok ? "var(--primary)" : "var(--danger, #e05c7a)" }}>{testMsg.text}</p>}
                  <div className="flex gap-2">
                    <Button size="sm" loading={busy === d.id} onClick={() => publish(d)}>Confirmar publicação</Button>
                    <Button size="sm" variant="ghost" onClick={() => setPublishing(null)}>Cancelar</Button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </section>
      )}

      <section className="space-y-3">
        {isAdmin && <h2 className="text-base font-semibold">Publicadas</h2>}
        {published.map((a) => (
          <article key={a.id} id={a.id} className="scroll-mt-24 rounded-2xl p-5" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
            <div className="text-[11px] uppercase tracking-widest" style={{ color: "var(--primary)" }}>{formatDate(a.publishedAt!)}</div>
            <h3 className="mt-1 text-2xl font-bold" style={{ fontFamily: "var(--font-cormorant)" }}>{a.title}</h3>
            <p className="mt-1 text-sm leading-relaxed" style={{ color: "#b4b2c8" }}>{a.summary}</p>
            {a.slides.length > 0 && (
              <>
                <div className="mt-4 grid gap-2 sm:grid-cols-3">
                  {a.slides.map((s, i) => (
                    <div key={i} className="rounded-xl p-3" style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}>
                      <div className="text-xl">{s.icon}</div>
                      <div className="mt-1 text-sm font-medium">{s.title}</div>
                      <div className="mt-0.5 text-xs text-[var(--muted)] leading-relaxed">{s.body}</div>
                    </div>
                  ))}
                </div>
                <button type="button" onClick={() => setPreview(a)} className="mt-3 text-xs underline underline-offset-2" style={{ color: "var(--primary)" }}>Ver a apresentação de novo</button>
                {isAdmin && <button type="button" onClick={() => setEditing(a)} className="mt-3 ml-4 text-xs text-[var(--muted)] hover:text-[var(--text)]">Editar texto</button>}
              </>
            )}
          </article>
        ))}
        {published.length === 0 && (
          <div className="rounded-2xl py-12 text-center text-sm text-[var(--muted)]" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
            Nenhuma novidade publicada ainda.
          </div>
        )}
      </section>

      {preview && <NewsPopup key={preview.id} announcement={preview} preview onClose={() => setPreview(null)} />}
    </div>
  )
}
