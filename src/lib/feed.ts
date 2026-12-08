import { Prisma } from "@prisma/client"
import { db } from "./db"
import { mentionLookupNames } from "./mention-text"
import { isBirthdayClass } from "./scoring"
import type { ClassCommentItem, ClassReviewItem, ClassStarsItem } from "./feed-types"

const AUTHOR = { select: { id: true, name: true, image: true } } as const
const CLASS_REF = { select: { id: true, title: true, date: true } } as const

interface Cursor { at: Date; id: string }

// O cursor é "data|id" do último item mostrado. Aceita também só o id de um post (formato antigo,
// de abas abertas antes desta versão).
async function parseCursor(raw: string | null): Promise<Cursor | null> {
  if (!raw) return null
  const [iso, id] = raw.split("|")
  if (id) {
    const at = new Date(iso)
    return Number.isNaN(at.getTime()) ? null : { at, id }
  }
  const post = await db.post.findUnique({ where: { id: raw }, select: { id: true, createdAt: true } })
  return post ? { at: post.createdAt, id: post.id } : null
}

const before = (c: Cursor | null) => (c ? { OR: [{ createdAt: { lt: c.at } }, { createdAt: c.at, id: { lt: c.id } }] } : {})

function firstName(name: string | null) {
  return name?.split(" ")[0] ?? null
}

// Uma página do feed: posts, comentários e avaliações de aulas e registros de estrelas, do mais novo
// para o mais antigo. Cada item continua guardado só onde nasceu, então apagar ou editar na origem
// já vale no feed.
export async function getFeedPage({ cursor: rawCursor, viewerId, take = 10 }: { cursor: string | null; viewerId: string; take?: number }) {
  const cursor = await parseCursor(rawCursor)

  // Classes com estrelas registradas, pela hora do primeiro registro. Editar a aula depois não gera item novo.
  const starRows = cursor
    ? await db.$queryRaw<{ id: string; ts: Date }[]>(Prisma.sql`
        SELECT "classId" AS id, MIN("createdAt") AS ts FROM "StarRecord" GROUP BY "classId"
        HAVING MIN("createdAt") < ${cursor.at.toISOString()}::timestamp
            OR (MIN("createdAt") = ${cursor.at.toISOString()}::timestamp AND "classId" < ${cursor.id})
        ORDER BY ts DESC, id DESC LIMIT ${take}`)
    : await db.$queryRaw<{ id: string; ts: Date }[]>(Prisma.sql`
        SELECT "classId" AS id, MIN("createdAt") AS ts FROM "StarRecord" GROUP BY "classId"
        ORDER BY ts DESC, id DESC LIMIT ${take}`)

  const [posts, classComments, reviews, starClasses] = await Promise.all([
    db.post.findMany({
      take,
      where: before(cursor),
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      include: {
        author: AUTHOR,
        likes: { include: { user: AUTHOR } },
        _count: { select: { comments: true } },
        comments: {
          orderBy: { createdAt: "desc" },
          take: 3,
          include: { author: AUTHOR, likes: { select: { userId: true } } },
        },
      },
    }),
    db.classComment.findMany({
      take,
      where: before(cursor),
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      include: { author: AUTHOR, class: CLASS_REF },
    }),
    db.classReview.findMany({
      take,
      where: { showInFeed: true, ...before(cursor) },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      include: { student: AUTHOR, class: CLASS_REF },
    }),
    starRows.length
      ? db.class.findMany({
          where: { id: { in: starRows.map((r) => r.id) } },
          select: {
            id: true,
            title: true,
            date: true,
            starRecords: {
              orderBy: { createdAt: "asc" },
              select: {
                studentId: true,
                stars: true,
                absent: true,
                diamond: true,
                student: { select: { id: true, name: true, birthDate: true } },
                recordedBy: AUTHOR,
              },
            },
          },
        })
      : Promise.resolve([]),
  ])

  // Quem foi mencionado em qualquer texto desta página (um nome pode ter várias palavras).
  const names = [...new Set([
    ...posts.flatMap((p) => [...mentionLookupNames(p.content), ...p.comments.flatMap((c) => mentionLookupNames(c.content))]),
    ...classComments.flatMap((c) => mentionLookupNames(c.content)),
    ...reviews.flatMap((r) => (r.comment ? mentionLookupNames(r.comment) : [])),
  ])]
  const mentioned = names.length
    ? await db.user.findMany({ where: { name: { in: names, mode: "insensitive" } }, select: { id: true, name: true } })
    : []
  const mentionMap = Object.fromEntries(mentioned.map((u) => [u.name!.toLowerCase(), u.id]))
  const iso = (d: Date) => d.toISOString()

  const postItems = posts.map(({ comments, ...p }) => ({
    ...p,
    kind: "post" as const,
    createdAt: iso(p.createdAt),
    recentComments: [...comments].reverse().map((c) => ({ ...c, createdAt: iso(c.createdAt) })),
    mentionMap,
  }))

  const commentItems: ClassCommentItem[] = classComments.map((c) => ({
    kind: "class_comment",
    id: c.id,
    createdAt: iso(c.createdAt),
    author: c.author,
    content: c.content,
    imageUrl: c.imageUrl,
    class: { ...c.class, date: iso(c.class.date) },
    mentionMap,
  }))

  const reviewItems: ClassReviewItem[] = reviews.map((r) => ({
    kind: "class_review",
    id: r.id,
    createdAt: iso(r.createdAt),
    author: r.student,
    stars: r.stars,
    diamond: r.diamond,
    comment: r.comment,
    class: { ...r.class, date: iso(r.class.date) },
    mentionMap,
  }))

  const starsItems: ClassStarsItem[] = starRows.flatMap((row) => {
    const cls = starClasses.find((c) => c.id === row.id)
    const first = cls?.starRecords[0]
    if (!cls || !first) return []
    const present = cls.starRecords.filter((r) => !r.absent)
    const mine = cls.starRecords.find((r) => r.studentId === viewerId)
    const cake = (r: (typeof present)[number]) => isBirthdayClass(r.student.birthDate, cls.date)
    return [{
      kind: "class_stars" as const,
      id: cls.id,
      createdAt: iso(row.ts),
      registeredBy: first.recordedBy,
      class: { id: cls.id, title: cls.title, date: iso(cls.date) },
      presentCount: present.length,
      absentCount: cls.starRecords.length - present.length,
      average: present.length ? present.reduce((s, r) => s + r.stars, 0) / present.length : null,
      diamonds: present.filter((r) => r.diamond).map((r) => ({ id: r.student.id, name: firstName(r.student.name) })),
      birthdays: present.filter(cake).map((r) => ({ id: r.student.id, name: firstName(r.student.name) })),
      mine: mine ? { stars: mine.stars, absent: mine.absent, diamond: mine.diamond, cake: !mine.absent && cake(mine) } : null,
    }]
  })

  const all = [...postItems, ...commentItems, ...reviewItems, ...starsItems].sort(
    (a, b) => (a.createdAt === b.createdAt ? (a.id < b.id ? 1 : -1) : a.createdAt < b.createdAt ? 1 : -1),
  )
  const items = all.slice(0, take)
  const last = items[items.length - 1]
  return { items, nextCursor: items.length === take && last ? `${last.createdAt}|${last.id}` : null }
}
