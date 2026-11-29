import { NextRequest, NextResponse } from "next/server"
import { randomBytes } from "crypto"
import { auth } from "@/lib/auth"
import { youtubeAuthUrl, publicOrigin } from "@/lib/youtube"

// Leva o admin para a tela de autorização do Google, para conectar o canal do Circo.
export async function GET(req: NextRequest) {
  const session = await auth()
  if ((session?.user as { role?: string })?.role !== "admin") return NextResponse.redirect(new URL("/feed", publicOrigin(req.nextUrl.origin)))

  const state = randomBytes(16).toString("hex")
  const url = await youtubeAuthUrl(req.nextUrl.origin, state)
  if (!url) return NextResponse.redirect(new URL("/admin/configuracoes?youtube=sem-cliente", publicOrigin(req.nextUrl.origin)))

  const res = NextResponse.redirect(url)
  res.cookies.set("yt_oauth_state", state, { httpOnly: true, sameSite: "lax", secure: publicOrigin(req.nextUrl.origin).startsWith("https:"), path: "/api/admin/youtube", maxAge: 600 })
  return res
}
