import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { FeedClient } from "./feed-client"
import { MiniRankingRow } from "./mini-ranking-row"
import { BirthdayCard } from "./birthday-card"
import { isYouTubeConnected } from "@/lib/youtube"
import { mentionLookupNames } from "@/lib/mention-text"
import { rankWithTies } from "@/lib/ranking"
import { SCORE_RECORD_SELECT, scoreRecords } from "@/lib/scoring"
import { getActiveSeason, seasonRecordWhere } from "@/lib/seasons"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Feed" }


async function MiniRanking() {
  const activeSeason = await getActiveSeason()
  const users = await db.user.findMany({
    where: { role: { in: ["student", "admin"] } },
    include: { starRecords: { where: seasonRecordWhere(activeSeason), select: SCORE_RECORD_SELECT } },
  })

  const ranked = rankWithTies(users
    .map((u) => ({ ...u, ...scoreRecords(u.starRecords, u.birthDate) }))
    .filter((u) => u.totalStars > 0))
    .filter((u) => u.rank <= 3)

  if (ranked.length < 1) return null

  const medals = ["🥇", "🥈", "🥉"]

  return (
    <MiniRankingRow
      entries={ranked.map((u) => ({
        id: u.id,
        medal: medals[u.rank - 1] ?? String(u.rank),
        name: u.name?.split(" ")[0] ?? "",
        score: u.score.toFixed(2),
        first: u.rank === 1,
      }))}
    />
  )
}

export default async function FeedPage() {
  const session = await auth()
  const userId = session!.user.id

  const initialData = await db.post.findMany({
    take: 10,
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

  const nextCursor = initialData.length === 10 ? initialData[initialData.length - 1].id : null

  const allNames = [...new Set(initialData.flatMap((p) => [
    ...mentionLookupNames(p.content),
    ...p.comments.flatMap((c) => mentionLookupNames(c.content)),
  ]))]
  const mentionedUsers = allNames.length
    ? await db.user.findMany({ where: { name: { in: allNames, mode: "insensitive" } }, select: { id: true, name: true } })
    : []
  const mentionMap = Object.fromEntries(mentionedUsers.map((u) => [u.name!.toLowerCase(), u.id]))

  const serialized = initialData.map(({ comments, ...p }) => ({
    ...p,
    createdAt: p.createdAt.toISOString(),
    recentComments: [...comments].reverse().map((c) => ({ ...c, createdAt: c.createdAt.toISOString() })),
    mentionMap,
  }))

  return (
    <div className="space-y-4">
      <MiniRanking />
      <BirthdayCard currentUserId={userId} />
      <FeedClient
        initialPosts={serialized}
        nextCursor={nextCursor}
        currentUserId={userId}
        currentUserName={session!.user.name ?? ""}
        currentUserImage={session!.user.image ?? null}
        videoEnabled={await isYouTubeConnected()}
      />
    </div>
  )
}
