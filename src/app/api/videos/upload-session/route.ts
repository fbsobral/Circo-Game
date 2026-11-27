import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { rateLimit, tooManyRequests } from "@/lib/rate-limit"
import { createUploadSession, publicOrigin } from "@/lib/youtube"

const MAX_SIZE = 2 * 1024 * 1024 * 1024 // 2 GB

// Abre o envio de um vídeo para o canal do Circo no YouTube (como "Não listado").
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

  const limit = rateLimit(`video:${session.user.id}`, 10, 60 * 60_000)
  if (!limit.ok) return tooManyRequests(limit.retryAfter)

  const { size, mimeType } = await req.json().catch(() => ({}))
  if (typeof size !== "number" || size <= 0 || size > MAX_SIZE) {
    return NextResponse.json({ error: "O vídeo precisa ter até 2 GB" }, { status: 400 })
  }
  if (typeof mimeType !== "string" || !mimeType.startsWith("video/")) {
    return NextResponse.json({ error: "Escolha um arquivo de vídeo" }, { status: 400 })
  }

  const author = session.user.name ?? "Alguém"
  try {
    const uploadUrl = await createUploadSession({
      title: `Circo Game · ${author} · ${new Date().toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}`,
      description: `Vídeo publicado por ${author} no feed do Circo Game.`,
      size,
      mimeType,
      origin: publicOrigin(req.nextUrl.origin),
    })
    if (!uploadUrl) {
      return NextResponse.json({ error: "O envio de vídeos ainda não foi configurado pelo admin" }, { status: 503 })
    }
    return NextResponse.json({ uploadUrl })
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Falha ao preparar o envio" }, { status: 502 })
  }
}
