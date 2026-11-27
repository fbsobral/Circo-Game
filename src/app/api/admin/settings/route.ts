import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { setSetting, type SettingKey } from "@/lib/settings"

// Campos que a tela de Configurações pode alterar (os do canal são gravados pela conexão com o Google).
const EDITABLE: Partial<Record<SettingKey, number>> = {
  "youtube.clientId": 200,
  "youtube.clientSecret": 200,
  "email.resendApiKey": 200,
  "email.from": 200,
}

export async function PATCH(req: NextRequest) {
  const session = await auth()
  if ((session?.user as { role?: string })?.role !== "admin") {
    return NextResponse.json({ error: "Não autorizado" }, { status: 403 })
  }

  const body = await req.json().catch(() => ({}))
  const entries = Object.entries(body).filter(([key]) => key in EDITABLE) as [SettingKey, unknown][]
  if (entries.length === 0) return NextResponse.json({ error: "Nada para salvar" }, { status: 400 })

  for (const [key, value] of entries) {
    if (value !== null && typeof value !== "string") return NextResponse.json({ error: "Valor inválido" }, { status: 400 })
    const text = (value ?? "").trim()
    if (text.length > EDITABLE[key]!) return NextResponse.json({ error: "Valor longo demais" }, { status: 400 })
  }
  for (const [key, value] of entries) await setSetting(key, ((value as string | null) ?? "").trim() || null)

  return NextResponse.json({ ok: true })
}
