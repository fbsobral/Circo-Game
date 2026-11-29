import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { connectYouTube, publicOrigin } from "@/lib/youtube"

// Volta da tela de autorização do Google.
export async function GET(req: NextRequest) {
  const session = await auth()
  if ((session?.user as { role?: string })?.role !== "admin") return NextResponse.redirect(new URL("/feed", publicOrigin(req.nextUrl.origin)))

  const back = (status: string, message?: string) => {
    const url = new URL("/admin/configuracoes", publicOrigin(req.nextUrl.origin))
    url.searchParams.set("youtube", status)
    if (message) url.searchParams.set("msg", message.slice(0, 200))
    const res = NextResponse.redirect(url)
    res.cookies.delete({ name: "yt_oauth_state", path: "/api/admin/youtube" })
    return res
  }

  const params = req.nextUrl.searchParams
  const state = req.cookies.get("yt_oauth_state")?.value
  if (!state || params.get("state") !== state) return back("erro", "A autorização expirou ou não veio deste navegador. Tente de novo.")
  if (params.get("error")) return back("erro", params.get("error") === "access_denied" ? "Autorização cancelada no Google." : params.get("error")!)

  const code = params.get("code")
  if (!code) return back("erro", "O Google não devolveu o código de autorização.")

  try {
    await connectYouTube(code, req.nextUrl.origin)
    return back("ok")
  } catch (err) {
    return back("erro", err instanceof Error ? err.message : "Falha ao conectar")
  }
}
