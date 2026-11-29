import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { parseSlides } from "@/lib/announcements"
import { NovidadesClient } from "./novidades-client"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Novidades" }

export default async function NovidadesPage() {
  const session = await auth()
  const isAdmin = (session!.user as { role: string }).role === "admin"

  const announcements = await db.announcement.findMany({
    where: isAdmin ? undefined : { publishedAt: { not: null } },
    orderBy: [{ publishedAt: { sort: "desc", nulls: "first" } }, { createdAt: "desc" }],
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-bold" style={{ fontFamily: "var(--font-cormorant)", background: "linear-gradient(135deg, #c9a84c 0%, #f0c878 50%, #c9a84c 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
          Novidades
        </h1>
        <p className="text-sm text-[var(--muted)] mt-1">Tudo o que chegou de novo no Circo Game.</p>
      </div>
      <NovidadesClient
        isAdmin={isAdmin}
        announcements={announcements.map((a) => ({
          id: a.id,
          title: a.title,
          summary: a.summary,
          slides: parseSlides(a.slides),
          publishedAt: a.publishedAt?.toISOString() ?? null,
        }))}
      />
    </div>
  )
}
