import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { sendNewsEmail } from "@/lib/email"
import { parseSlides } from "@/lib/announcements"
import { rateLimit, tooManyRequests } from "@/lib/rate-limit"
import { publicOrigin } from "@/lib/youtube"
import { forbidden, requireAdmin } from "../../admin"

// Manda o e-mail da novidade só para o próprio admin, sem publicar.
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin()
  if (!session) return forbidden()

  const limit = rateLimit(`news-test-email:${session.user.id}`, 5, 10 * 60_000)
  if (!limit.ok) return tooManyRequests(limit.retryAfter)

  const { id } = await params
  const [announcement, me] = await Promise.all([
    db.announcement.findUnique({ where: { id }, select: { title: true, summary: true, slides: true } }),
    db.user.findUnique({ where: { id: session.user.id }, select: { email: true, name: true } }),
  ])
  if (!announcement) return NextResponse.json({ error: "Novidade não encontrada" }, { status: 404 })
  if (!me?.email) return NextResponse.json({ error: "Sua conta não tem e-mail" }, { status: 400 })

  const error = await sendNewsEmail({
    to: me.email,
    name: me.name ?? "",
    title: announcement.title,
    summary: announcement.summary,
    slides: parseSlides(announcement.slides),
    url: `${publicOrigin(req.nextUrl.origin)}/novidades#${id}`,
  })
  if (error) {
    const message = error.startsWith("Nenhuma chave") ? `${error} Cadastre a chave em Admin → Configurações.` : `O Resend recusou o envio: ${error}`
    return NextResponse.json({ error: message }, { status: 502 })
  }
  return NextResponse.json({ ok: true, to: me.email })
}
