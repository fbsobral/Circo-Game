import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { disconnectYouTube } from "@/lib/youtube"

export async function POST() {
  const session = await auth()
  if ((session?.user as { role?: string })?.role !== "admin") {
    return NextResponse.json({ error: "Não autorizado" }, { status: 403 })
  }
  await disconnectYouTube()
  return NextResponse.json({ ok: true })
}
