import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { FeedClient } from "./feed-client"
import { getFeedPage } from "@/lib/feed"
import { MiniRankingRow } from "./mini-ranking-row"
import { BirthdayCard } from "./birthday-card"
import { isYouTubeConnected } from "@/lib/youtube"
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
  const { items, nextCursor } = await getFeedPage({ cursor: null, viewerId: userId })

  return (
    <div className="space-y-4">
      <MiniRanking />
      <BirthdayCard currentUserId={userId} />
      <FeedClient
        initialItems={items}
        nextCursor={nextCursor}
        currentUserId={userId}
        currentUserName={session!.user.name ?? ""}
        currentUserImage={session!.user.image ?? null}
        videoEnabled={await isYouTubeConnected()}
      />
    </div>
  )
}
