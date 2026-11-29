import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { validateAnnouncement } from "@/lib/announcements"
import { forbidden, requireAdmin } from "./admin"

// Cria uma novidade como rascunho.
export async function POST(req: NextRequest) {
  const session = await requireAdmin()
  if (!session) return forbidden()

  const result = validateAnnouncement(await req.json().catch(() => ({})))
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: 400 })

  const { slides, ...rest } = result.data
  const announcement = await db.announcement.create({ data: { ...rest, slides: slides as object[], createdById: session.user.id } })
  return NextResponse.json(announcement, { status: 201 })
}
