import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { headers } from "next/headers"
import Link from "next/link"
import { describeSettings } from "@/lib/settings"
import { youtubeRedirectUri } from "@/lib/youtube"
import { SettingsClient } from "./settings-client"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Configurações" }

export default async function ConfiguracoesPage({ searchParams }: { searchParams: Promise<{ youtube?: string; msg?: string }> }) {
  const session = await auth()
  if ((session!.user as { role: string }).role !== "admin") redirect("/feed")

  const { youtube, msg } = await searchParams
  const settings = await describeSettings()
  const h = await headers()
  const requestOrigin = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`

  const notice =
    youtube === "ok" ? { ok: true, text: "Canal do YouTube conectado!" }
    : youtube === "sem-cliente" ? { ok: false, text: "Preencha e salve o ID e o segredo do cliente antes de conectar." }
    : youtube === "erro" ? { ok: false, text: msg || "Não foi possível conectar o canal." }
    : null

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin" className="text-xs text-[var(--muted)] hover:text-[var(--text)]">← Painel Admin</Link>
        <h1 className="text-3xl font-bold mt-1" style={{ fontFamily: "var(--font-cormorant)" }}>Configurações</h1>
        <p className="text-sm text-[var(--muted)] mt-1">Chaves das integrações do app. Os segredos ficam criptografados e nunca aparecem de novo na tela.</p>
      </div>
      <SettingsClient
        settings={settings}
        redirectUri={youtubeRedirectUri(requestOrigin)}
        notice={notice}
      />
    </div>
  )
}
