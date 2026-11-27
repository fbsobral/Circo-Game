import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { sendTestEmail } from "@/lib/email"
import { rateLimit, tooManyRequests } from "@/lib/rate-limit"

// Manda um e-mail de teste para o próprio admin, com a chave e o remetente em uso.
export async function POST() {
  const session = await auth()
  if ((session?.user as { role?: string })?.role !== "admin") {
    return NextResponse.json({ error: "Não autorizado" }, { status: 403 })
  }

  const limit = rateLimit(`test-email:${session!.user.id}`, 5, 10 * 60_000)
  if (!limit.ok) return tooManyRequests(limit.retryAfter)

  const me = await db.user.findUnique({ where: { id: session!.user.id }, select: { email: true } })
  if (!me?.email) return NextResponse.json({ error: "Sua conta não tem e-mail" }, { status: 400 })

  const { error, from } = await sendTestEmail(me.email)
  if (error) return NextResponse.json({ error: `O Resend recusou o envio: ${error}` }, { status: 502 })
  return NextResponse.json({ ok: true, to: me.email, from })
}
