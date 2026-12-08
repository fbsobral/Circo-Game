import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { isSafeImageList } from "@/lib/security"
import { rateLimit, tooManyRequests } from "@/lib/rate-limit"
import { db } from "@/lib/db"
import { notifyMentions } from "@/lib/mentions"
import { mentionLookupNames } from "@/lib/mention-text"
import { findYouTubeId, isYouTubeId, parseYouTubeUrl } from "@/lib/youtube-url"
import { findInstagramPath, parseInstagramUrl } from "@/lib/instagram-url"

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const cursor = searchParams.get("cursor")
  const take = 10

  const rawPosts = await db.post.findMany({
    take,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: { id: true, name: true, image: true } },
      likes: { include: { user: { select: { id: true, name: true, image: true } } } },
      _count: { select: { comments: true } },
      comments: {
        orderBy: { createdAt: "desc" },
        take: 3,
        include: {
          author: { select: { id: true, name: true, image: true } },
          likes: { select: { userId: true } },
        },
      },
    },
  })

  const allNames = [...new Set(rawPosts.flatMap((p) => [
    ...mentionLookupNames(p.content),
    ...p.comments.flatMap((c) => mentionLookupNames(c.content)),
  ]))]
  const mentionedUsers = allNames.length
    ? await db.user.findMany({ where: { name: { in: allNames, mode: "insensitive" } }, select: { id: true, name: true } })
    : []
  const mentionMap = Object.fromEntries(mentionedUsers.map((u) => [u.name!.toLowerCase(), u.id]))

  const posts = rawPosts.map(({ comments, ...p }) => ({ ...p, recentComments: [...comments].reverse(), mentionMap }))
  const nextCursor = posts.length === take ? posts[posts.length - 1].id : null
  return NextResponse.json({ posts, nextCursor })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

  const { content: rawContent, imageUrl, videoId: rawVideoId, videoUrl, instagramUrl, detectLink } = await req.json()
  const content = typeof rawContent === "string" ? rawContent : ""
  // Vídeo enviado pelo app (id), link informado ou o primeiro link do YouTube colado no texto.
  const videoId = isYouTubeId(rawVideoId)
    ? rawVideoId
    : videoUrl
      ? parseYouTubeUrl(videoUrl)
      : detectLink === false || instagramUrl ? null : findYouTubeId(content)
  if (videoUrl && !videoId) return NextResponse.json({ error: "Link do YouTube inválido" }, { status: 400 })
  // Sem vídeo do YouTube, um Reel/post público do Instagram colado no texto.
  const instagramPath = videoId
    ? null
    : instagramUrl
      ? parseInstagramUrl(instagramUrl)
      : detectLink === false ? null : findInstagramPath(content)
  if (instagramUrl && !instagramPath) return NextResponse.json({ error: "Link do Instagram inválido" }, { status: 400 })
  if (!content.trim() && !videoId && !instagramPath) return NextResponse.json({ error: "Conteúdo obrigatório" }, { status: 400 })
  if (content.length > 2000) return NextResponse.json({ error: "Máximo 2000 caracteres" }, { status: 400 })
  if (imageUrl && !isSafeImageList(imageUrl)) return NextResponse.json({ error: "Imagem inválida ou grande demais" }, { status: 400 })
  const limit = rateLimit(`post:${session.user.id}`, 20, 60_000)
  if (!limit.ok) return tooManyRequests(limit.retryAfter)

  const post = await db.post.create({
    data: {
      authorId: session.user.id,
      content: content.trim(),
      imageUrl: imageUrl || null,
      videoId,
      instagramPath,
    },
    include: {
      author: { select: { id: true, name: true, image: true } },
      likes: { select: { userId: true } },
      _count: { select: { comments: true } },
    },
  })

  const baseUrl = process.env.NEXTAUTH_URL ?? `https://${req.headers.get("host")}`
  notifyMentions(post.content, session.user.id, post.author.name ?? "Alguém", "post", post.id, baseUrl)

  return NextResponse.json(post, { status: 201 })
}
