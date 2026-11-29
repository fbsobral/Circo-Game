import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"

export default auth((req) => {
  const { pathname } = req.nextUrl
  const session = req.auth

  const isPublic = pathname === "/" || pathname === "/login" || pathname.startsWith("/api/auth") || pathname === "/api/forgot-password" || pathname.startsWith("/api/reset-password") || pathname.startsWith("/reset-password") || pathname.startsWith("/forgot-password") || pathname === "/trocar-senha" || pathname === "/api/change-password" || pathname === "/api/sair" || pathname === "/api/auth/login" || pathname === "/apple-icon" || pathname === "/icon" || pathname === "/opengraph-image" || pathname === "/privacidade" || pathname === "/termos"

  if (!session && !isPublic) {
    const loginUrl = new URL("/login", req.url)
    if (pathname !== "/" && pathname !== "/feed") loginUrl.searchParams.set("next", pathname + req.nextUrl.search)
    return NextResponse.redirect(loginUrl)
  }

  if (session && pathname === "/login") {
    return NextResponse.redirect(new URL("/feed", req.url))
  }

  if (session && (pathname === "/" || pathname === "/dashboard")) {
    return NextResponse.redirect(new URL("/feed", req.url))
  }

  const role = (session?.user as { role?: string })?.role
  const isProfessorOrAdmin = role === "professor" || role === "admin"
  const isAdmin = role === "admin"

  const mustChangePassword = (session?.user as { mustChangePassword?: boolean })?.mustChangePassword
  if (session && mustChangePassword && pathname !== "/trocar-senha") {
    if (!pathname.startsWith("/api/")) return NextResponse.redirect(new URL("/trocar-senha", req.url))
    const allowed = pathname === "/api/change-password" || pathname === "/api/sair" || pathname.startsWith("/api/auth/")
    if (!allowed) return NextResponse.json({ error: "Troque a senha provisória antes de continuar" }, { status: 403 })
  }

  if (pathname.startsWith("/admin") && !isAdmin) {
    return NextResponse.redirect(new URL("/feed", req.url))
  }

  if ((pathname.startsWith("/aulas/nova") || pathname.endsWith("/estrelas") || pathname.startsWith("/usuarios")) && !isProfessorOrAdmin) {
    return NextResponse.redirect(new URL("/aulas", req.url))
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
