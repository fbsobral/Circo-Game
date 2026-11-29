import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"

export async function requireAdmin() {
  const session = await auth()
  return (session?.user as { role?: string })?.role === "admin" ? session : null
}

export const forbidden = () => NextResponse.json({ error: "Não autorizado" }, { status: 403 })
