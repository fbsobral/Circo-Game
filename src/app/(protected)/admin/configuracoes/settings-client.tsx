"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type Source = "saved" | "env" | "none"
type Settings = Record<string, { source: Source; value: string | null }>

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl p-5 space-y-4" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
      <h2 className="text-sm font-semibold uppercase tracking-widest" style={{ color: "var(--muted)" }}>{title}</h2>
      {children}
    </section>
  )
}

function sourceHint(source: Source, envName: string, secret: boolean) {
  if (source === "saved") return secret ? "Configurado aqui (escondido). Deixe em branco para manter." : "Salvo aqui."
  if (source === "env") return `Usando a variável de ambiente ${envName}.${secret ? " Preencha para substituir." : ""}`
  return "Não configurado."
}

function Field({ label, hint, children }: { label: string; hint: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-medium">{label}</span>
      {children}
      <span className="block text-[11px] text-[var(--muted)]">{hint}</span>
    </label>
  )
}

function Message({ msg }: { msg: { ok: boolean; text: string } | null }) {
  if (!msg) return null
  return <p className="text-sm" style={{ color: msg.ok ? "var(--primary)" : "var(--danger, #e05c7a)" }}>{msg.text}</p>
}

export function SettingsClient({ settings, redirectUri, notice }: {
  settings: Settings
  redirectUri: string
  notice: { ok: boolean; text: string } | null
}) {
  const router = useRouter()
  const [clientId, setClientId] = useState(settings["youtube.clientId"].source === "saved" ? settings["youtube.clientId"].value ?? "" : "")
  const [clientSecret, setClientSecret] = useState("")
  const [resendKey, setResendKey] = useState("")
  const [emailFrom, setEmailFrom] = useState(settings["email.from"].source === "saved" ? settings["email.from"].value ?? "" : "")
  const [saving, setSaving] = useState<string | null>(null)
  const [ytMsg, setYtMsg] = useState(notice)
  const [emailMsg, setEmailMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [copied, setCopied] = useState(false)

  const connected = settings["youtube.refreshToken"].source === "saved"
  const channelTitle = settings["youtube.channelTitle"].value

  async function save(section: "youtube" | "email", values: Record<string, string | null>, setMsg: (m: { ok: boolean; text: string }) => void) {
    setSaving(section)
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    })
    setSaving(null)
    const data = await res.json().catch(() => ({}))
    if (!res.ok) return setMsg({ ok: false, text: data.error ?? "Erro ao salvar" })
    setMsg({ ok: true, text: "Salvo!" })
    setClientSecret("")
    setResendKey("")
    router.refresh()
  }

  function saveYouTube(e: React.FormEvent) {
    e.preventDefault()
    save("youtube", { "youtube.clientId": clientId, ...(clientSecret ? { "youtube.clientSecret": clientSecret } : {}) }, setYtMsg)
  }

  async function testEmail() {
    setSaving("test-email")
    setEmailMsg(null)
    const res = await fetch("/api/admin/settings/test-email", { method: "POST" })
    setSaving(null)
    const data = await res.json().catch(() => ({}))
    setEmailMsg(res.ok
      ? { ok: true, text: `E-mail de teste enviado para ${data.to} (remetente: ${data.from}). Confira a caixa de entrada e o spam.` }
      : { ok: false, text: data.error ?? "Não foi possível enviar o e-mail de teste" })
  }

  function saveEmail(e: React.FormEvent) {
    e.preventDefault()
    save("email", { "email.from": emailFrom, ...(resendKey ? { "email.resendApiKey": resendKey } : {}) }, setEmailMsg)
  }

  async function disconnect() {
    if (!confirm("Desconectar o canal? Novos vídeos não poderão ser enviados até conectar de novo. Os vídeos já publicados continuam no YouTube e no feed.")) return
    setSaving("disconnect")
    await fetch("/api/admin/youtube/disconnect", { method: "POST" })
    setSaving(null)
    setYtMsg({ ok: true, text: "Canal desconectado." })
    router.refresh()
  }

  async function copyRedirect() {
    await navigator.clipboard.writeText(redirectUri).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const canConnect = settings["youtube.clientId"].source !== "none" && settings["youtube.clientSecret"].source !== "none"

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      <Card title="Vídeos no YouTube">
        <div className="flex items-center justify-between gap-3 rounded-xl px-4 py-3" style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}>
          <div className="min-w-0">
            <div className="text-sm font-medium truncate">{connected ? `Conectado: ${channelTitle}` : "Canal não conectado"}</div>
            <div className="text-[11px] text-[var(--muted)]">
              {connected ? "Vídeos dos posts vão para este canal como “Não listado”." : "Conecte o canal do Circo para liberar vídeos nos posts."}
            </div>
          </div>
          {connected ? (
            <Button size="sm" variant="outline" loading={saving === "disconnect"} onClick={disconnect}>Desconectar</Button>
          ) : (
            <a href={canConnect ? "/api/admin/youtube/connect" : undefined} aria-disabled={!canConnect}>
              <Button size="sm" disabled={!canConnect}>Conectar canal</Button>
            </a>
          )}
        </div>
        <Message msg={ytMsg} />

        <form onSubmit={saveYouTube} className="space-y-3">
          <Field label="ID do cliente OAuth" hint={sourceHint(settings["youtube.clientId"].source, "", false)}>
            <Input value={clientId} onChange={(e) => setClientId(e.target.value)} placeholder="123-abc.apps.googleusercontent.com" />
          </Field>
          <Field label="Segredo do cliente OAuth" hint={sourceHint(settings["youtube.clientSecret"].source, "", true)}>
            <Input type="password" autoComplete="off" value={clientSecret} onChange={(e) => setClientSecret(e.target.value)} placeholder={settings["youtube.clientSecret"].source === "none" ? "GOCSPX-..." : "••••••••"} />
          </Field>
          <div className="space-y-1">
            <span className="text-xs font-medium">URI de redirecionamento autorizado</span>
            <div className="flex gap-2">
              <code className="flex-1 min-w-0 truncate rounded-lg px-3 py-2 text-xs" style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}>{redirectUri}</code>
              <Button type="button" size="sm" variant="outline" onClick={copyRedirect}>{copied ? "Copiado!" : "Copiar"}</Button>
            </div>
            <span className="block text-[11px] text-[var(--muted)]">Cadastre exatamente este endereço no cliente OAuth, no Google Cloud. Passo a passo em docs/configurar-youtube.md.</span>
          </div>
          <Button type="submit" size="sm" loading={saving === "youtube"}>Salvar</Button>
        </form>
      </Card>

      <Card title="E-mail (Resend)">
        <form onSubmit={saveEmail} className="space-y-3">
          <Field label="Chave da API do Resend" hint={sourceHint(settings["email.resendApiKey"].source, "RESEND_API_KEY", true)}>
            <Input type="password" autoComplete="off" value={resendKey} onChange={(e) => setResendKey(e.target.value)} placeholder={settings["email.resendApiKey"].source === "none" ? "re_..." : "••••••••"} />
          </Field>
          <Field label="Remetente" hint={sourceHint(settings["email.from"].source, "RESEND_FROM", false)}>
            <Input value={emailFrom} onChange={(e) => setEmailFrom(e.target.value)} placeholder={settings["email.from"].source === "env" ? settings["email.from"].value ?? "" : "Circo Game <noreply@seudominio.com>"} />
          </Field>
          <Message msg={emailMsg} />
          <div className="flex flex-wrap gap-2">
            <Button type="submit" size="sm" loading={saving === "email"}>Salvar</Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              loading={saving === "test-email"}
              disabled={settings["email.resendApiKey"].source === "none" || saving !== null}
              title={settings["email.resendApiKey"].source === "none" ? "Salve uma chave do Resend primeiro" : "Envia um e-mail para você com a configuração salva"}
              onClick={testEmail}
            >
              Enviar e-mail de teste
            </Button>
          </div>
          <p className="text-[11px] text-[var(--muted)]">O teste usa a configuração já salva. Se mudou algo, salve antes de testar.</p>
        </form>
      </Card>
    </div>
  )
}
