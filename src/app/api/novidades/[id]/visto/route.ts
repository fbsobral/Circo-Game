import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { markAnnouncementSeen } from "@/lib/announcements"

// A pessoa fechou ou concluiu o popup da novidade: não mostrar de novo.
export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
  const { id } = await params
  const exists = await db.announcement.findFirst({ where: { id, publishedAt: { not: null } }, select: { id: true } })
  if (!exists) return NextResponse.json({ error: "Novidade não encontrada" }, { status: 404 })
  await markAnnouncementSeen(session.user.id, id)
  return NextResponse.json({ ok: true })
}
