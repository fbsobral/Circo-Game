import { NextRequest, NextResponse } from "next/server"
import { publishAnnouncement } from "@/lib/announcements"
import { publicOrigin } from "@/lib/youtube"
import { forbidden, requireAdmin } from "../../admin"

// Publica a novidade: notifica todo mundo no app e, se pedido, por e-mail.
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) return forbidden()
  const { id } = await params
  const { sendEmail } = await req.json().catch(() => ({}))

  const result = await publishAnnouncement(id, { sendEmail: sendEmail !== false, baseUrl: publicOrigin(req.nextUrl.origin) })
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: 400 })
  return NextResponse.json({ ok: true, notified: result.notified })
}
