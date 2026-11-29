import { db } from "./db"
import { sendNewsEmail } from "./email"
import { cleanText } from "./security"

export interface Slide {
  icon: string
  title: string
  body: string
}

const MAX_SLIDES = 6

// Slides gravados no banco (JSON) já validados; itens inválidos são ignorados.
export function parseSlides(value: unknown): Slide[] {
  if (!Array.isArray(value)) return []
  return value
    .map((s) => ({
      icon: typeof s?.icon === "string" ? s.icon.trim().slice(0, 8) : "",
      title: cleanText(s?.title, 60) ?? "",
      body: cleanText(s?.body, 300) ?? "",
    }))
    .filter((s) => s.title && s.body)
    .slice(0, MAX_SLIDES)
}

// Valida o formulário do admin. Retorna os dados ou a mensagem de erro.
export function validateAnnouncement(body: Record<string, unknown>): { data: { title: string; summary: string; slides: Slide[] } } | { error: string } {
  const title = cleanText(body.title, 80)
  const summary = cleanText(body.summary, 500)
  if (!title) return { error: "Informe o título (até 80 caracteres)" }
  if (!summary) return { error: "Informe o resumo (até 500 caracteres)" }
  const raw = Array.isArray(body.slides) ? body.slides : []
  if (raw.length > MAX_SLIDES) return { error: `No máximo ${MAX_SLIDES} slides` }
  const slides = parseSlides(raw)
  if (slides.length !== raw.length) return { error: "Cada slide precisa de título (até 60) e texto (até 300)" }
  return { data: { title, summary, slides } }
}

// Novidade mais recente com slides que a pessoa ainda não fechou (para o popup).
export async function pendingAnnouncement(userId: string) {
  const candidates = await db.announcement.findMany({
    where: { publishedAt: { not: null }, views: { none: { userId } } },
    orderBy: { publishedAt: "desc" },
    take: 5,
  })
  const found = candidates.find((a) => parseSlides(a.slides).length > 0)
  return found ? { id: found.id, title: found.title, slides: parseSlides(found.slides) } : null
}

export async function markAnnouncementSeen(userId: string, announcementId: string) {
  await db.announcementView.upsert({
    where: { userId_announcementId: { userId, announcementId } },
    create: { userId, announcementId },
    update: {},
  })
}

// Publica e avisa todo mundo (notificação no app e, se pedido, e-mail).
export async function publishAnnouncement(id: string, opts: { sendEmail: boolean; baseUrl: string }) {
  const announcement = await db.announcement.findUnique({ where: { id } })
  if (!announcement) return { error: "Novidade não encontrada" }
  if (announcement.publishedAt) return { error: "Essa novidade já foi publicada" }

  const published = await db.announcement.update({ where: { id }, data: { publishedAt: new Date() } })
  const users = await db.user.findMany({ select: { id: true, name: true, email: true } })
  const url = `/novidades#${id}`

  await db.notification.createMany({
    data: users.map((u) => ({ userId: u.id, type: "news", title: `Novidade: ${published.title}`, body: published.summary, url })),
  })

  if (opts.sendEmail) {
    // Em segundo plano e devagar, para respeitar o limite de envios do Resend.
    void (async () => {
      for (const u of users) {
        if (!u.email) continue
        await sendNewsEmail({
          to: u.email,
          name: u.name ?? "",
          title: published.title,
          summary: published.summary,
          slides: parseSlides(published.slides),
          url: `${opts.baseUrl}${url}`,
        }).catch(() => {})
        await new Promise((r) => setTimeout(r, 600))
      }
    })()
  }

  return { announcement: published, notified: users.length }
}
