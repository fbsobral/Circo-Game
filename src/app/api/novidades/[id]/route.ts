import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { validateAnnouncement } from "@/lib/announcements"
import { forbidden, requireAdmin } from "../admin"

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) return forbidden()
  const { id } = await params
  const existing = await db.announcement.findUnique({ where: { id }, select: { id: true } })
  if (!existing) return NextResponse.json({ error: "Novidade não encontrada" }, { status: 404 })

  const result = validateAnnouncement(await req.json().catch(() => ({})))
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: 400 })

  const { slides, ...rest } = result.data
  const announcement = await db.announcement.update({ where: { id }, data: { ...rest, slides: slides as object[] } })
  return NextResponse.json(announcement)
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) return forbidden()
  const { id } = await params
  await db.announcement.deleteMany({ where: { id } })
  return NextResponse.json({ ok: true })
}
