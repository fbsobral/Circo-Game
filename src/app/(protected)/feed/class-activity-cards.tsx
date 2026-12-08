"use client"

import Link from "next/link"
import { Avatar } from "@/components/ui/avatar"
import { StarsDisplay } from "@/components/stars"
import { CommentPhoto } from "@/components/comment-image"
import { highlightMentions } from "@/components/mention-autocomplete"
import { formatDate, timeAgo } from "@/lib/utils"
import type { ClassCommentItem, ClassReviewItem, ClassStarsItem, FeedAuthor } from "@/lib/feed-types"

export type ClassActivityItem = ClassCommentItem | ClassReviewItem | ClassStarsItem

// Por seção, mostra só os mais recentes; o resto fica na página da aula.
const MAX_ROWS = 3
// Destaques (quem ganhou 💎): só os primeiros nomes, o resto vira "e mais N".
const MAX_NAMES = 3

function IconCalendar() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  )
}

function IconComment() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  )
}

function IconReview() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 3l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.8 6.2 20.9l1.1-6.5L2.6 9.8l6.5-.9z" />
    </svg>
  )
}

// Título pequeno de cada seção do cartão, com o total quando há mais do que o mostrado.
function SectionTitle({ icon, children, total }: { icon: React.ReactNode; children: React.ReactNode; total?: number }) {
  return (
    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest" style={{ color: "var(--muted)" }}>
      {icon}
      <span>{children}</span>
      {total !== undefined && <span className="font-normal normal-case tracking-normal">({total})</span>}
    </div>
  )
}

function MoreLink({ classId, hidden, one, many }: { classId: string; hidden: number; one: string; many: string }) {
  if (hidden <= 0) return null
  return (
    <Link href={`/aulas/${classId}`} className="inline-block text-xs text-[var(--muted)] hover:text-[var(--primary)] transition-colors">
      {hidden === 1 ? `Ver mais 1 ${one}` : `Ver mais ${hidden} ${many}`} na aula →
    </Link>
  )
}

function Person({ person, at }: { person: FeedAuthor; at: string }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 text-sm leading-snug">
      <Link href={`/perfil/${person.id}`} className="user-name font-semibold hover:underline">{person.name}</Link>
      <span className="text-xs text-[var(--muted)]">{timeAgo(at)}</span>
    </div>
  )
}

function Stat({ value, label, accent }: { value: React.ReactNode; label: string; accent?: string }) {
  return (
    <div className="rounded-xl px-2 py-2.5 text-center" style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}>
      <div className="text-2xl font-bold leading-none" style={{ fontFamily: "var(--font-cormorant)", color: accent ?? "var(--text)" }}>{value}</div>
      <div className="mt-1 text-[11px] leading-tight text-[var(--muted)]">{label}</div>
    </div>
  )
}

// "Ana, Felipe, Camila e mais 5", com link para cada perfil.
function People({ people }: { people: { id: string; name: string | null }[] }) {
  const shown = people.slice(0, MAX_NAMES)
  const extra = people.length - shown.length
  return (
    <>
      {shown.map((p, i) => (
        <span key={p.id}>
          {i > 0 && (i === shown.length - 1 && !extra ? " e " : ", ")}
          <Link href={`/perfil/${p.id}`} className="user-name font-medium hover:underline">{p.name ?? "Aluno"}</Link>
        </span>
      ))}
      {extra > 0 && <span> e mais {extra}</span>}
    </>
  )
}

function StarsSection({ item }: { item: ClassStarsItem }) {
  const { mine } = item
  const average = item.average !== null ? item.average.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : "—"
  return (
    <section className="px-4 py-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest" style={{ color: "var(--star-active)" }}>
            <span aria-hidden>★</span> Estrelas da aula
          </div>
          <p className="mt-0.5 text-xs text-[var(--muted)]">
            Registradas por <Link href={`/perfil/${item.registeredBy.id}`} className="user-name hover:underline" style={{ color: "var(--text)" }}>{item.registeredBy.name}</Link> · {timeAgo(item.createdAt)}
          </p>
        </div>
      </div>

      {/* O que mais importa para quem está vendo: a própria nota. */}
      {mine && (
        <div
          className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl px-3 py-2.5"
          style={mine.absent ? { background: "var(--surface-2)", border: "1px solid var(--border)" } : { background: "var(--primary-dim)", border: "1px solid rgba(201,168,76,0.3)" }}
        >
          {mine.absent ? (
            <span className="text-sm text-[var(--muted)]">Você faltou nesta aula.</span>
          ) : (
            <>
              <span className="text-sm font-medium" style={{ color: "var(--primary)" }}>Sua nota</span>
              <StarsDisplay value={mine.stars} size="md" />
              {mine.diamond && <span className="text-xs">💎 Diamante</span>}
              {mine.cake && <span className="text-xs">🎂 +1 pelo aniversário</span>}
            </>
          )}
        </div>
      )}

      <div className={`grid gap-2 ${item.diamonds.length > 0 ? "grid-cols-3" : "grid-cols-2"}`}>
        <Stat value={String(item.presentCount)} label={item.presentCount === 1 ? "presente" : "presentes"} />
        <Stat value={<>{average}<span className="ml-0.5 text-base">★</span></>} label="média da turma" accent="var(--star-active)" />
        {item.diamonds.length > 0 && <Stat value={String(item.diamonds.length)} label={item.diamonds.length === 1 ? "diamante 💎" : "diamantes 💎"} accent="#67e8f9" />}
      </div>

      {item.diamonds.length > 0 && (
        <p className="text-sm leading-snug text-[var(--muted)]">
          Quem ganhou <span style={{ filter: "drop-shadow(0 0 4px #67e8f9)" }}>💎</span>: <People people={item.diamonds} />
        </p>
      )}
      {item.birthdays.length > 0 && (
        <p className="text-sm leading-snug text-[var(--muted)]">
          🎂 <People people={item.birthdays} /> {item.birthdays.length === 1 ? "veio" : "vieram"} no dia do aniversário e {item.birthdays.length === 1 ? "ganhou" : "ganharam"} +1 ponto
        </p>
      )}
    </section>
  )
}

function Bubble({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-1 rounded-xl px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap break-words line-clamp-6" style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}>
      {children}
    </div>
  )
}

function ReviewsSection({ reviews, classId, mentionMap }: { reviews: ClassReviewItem[]; classId: string; mentionMap: Record<string, string> }) {
  return (
    <section className="px-4 py-4 space-y-3">
      <SectionTitle icon={<IconReview />} total={reviews.length}>Avaliações</SectionTitle>
      {reviews.slice(0, MAX_ROWS).map((r) => (
        <div key={r.id} className="flex gap-3">
          <Link href={`/perfil/${r.author.id}`} className="flex-shrink-0"><Avatar name={r.author.name} image={r.author.image} size="sm" /></Link>
          <div className="min-w-0 flex-1">
            <Person person={r.author} at={r.createdAt} />
            <div className="mt-0.5 flex items-center gap-1.5">
              <StarsDisplay value={r.stars} size="sm" />
              {r.diamond && <span title="Diamante: amou a aula!" style={{ filter: "drop-shadow(0 0 6px #67e8f9)" }}>💎</span>}
            </div>
            {r.comment && <Bubble>{highlightMentions(r.comment, mentionMap)}</Bubble>}
          </div>
        </div>
      ))}
      <MoreLink classId={classId} hidden={reviews.length - MAX_ROWS} one="avaliação" many="avaliações" />
    </section>
  )
}

function CommentsSection({ comments, classId, mentionMap }: { comments: ClassCommentItem[]; classId: string; mentionMap: Record<string, string> }) {
  return (
    <section className="px-4 py-4 space-y-3">
      <SectionTitle icon={<IconComment />} total={comments.length}>Comentários</SectionTitle>
      {comments.slice(0, MAX_ROWS).map((c) => (
        <div key={c.id} className="flex gap-3">
          <Link href={`/perfil/${c.author.id}`} className="flex-shrink-0"><Avatar name={c.author.name} image={c.author.image} size="sm" /></Link>
          <div className="min-w-0 flex-1">
            <Person person={c.author} at={c.createdAt} />
            {c.content && <Bubble>{highlightMentions(c.content, { ...mentionMap, ...c.mentionMap })}</Bubble>}
            {c.imageUrl && <CommentPhoto src={c.imageUrl} />}
          </div>
        </div>
      ))}
      <MoreLink classId={classId} hidden={comments.length - MAX_ROWS} one="comentário" many="comentários" />
    </section>
  )
}

// Tudo o que aconteceu seguido numa mesma aula vira um cartão só: a aula como cabeçalho e, por baixo,
// estrelas, avaliações e comentários cada um na sua seção.
export function ClassActivityGroup({ items, classMentionMap }: { items: ClassActivityItem[]; classMentionMap: Record<string, string> }) {
  const cls = items[0].class
  const stars = items.find((i): i is ClassStarsItem => i.kind === "class_stars") ?? null
  const reviews = items.filter((i): i is ClassReviewItem => i.kind === "class_review")
  const comments = items.filter((i): i is ClassCommentItem => i.kind === "class_comment")
  const reviewMentions = { ...classMentionMap, ...Object.assign({}, ...reviews.map((r) => r.mentionMap)) }

  return (
    <article className="rounded-2xl overflow-hidden" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
      <Link
        href={`/aulas/${cls.id}`}
        className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:brightness-125"
        style={{ background: "linear-gradient(135deg, rgba(201,168,76,0.14), rgba(201,168,76,0.04))", borderBottom: "1px solid rgba(201,168,76,0.22)" }}
      >
        <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl" style={{ background: "var(--primary-dim)", border: "1px solid rgba(201,168,76,0.3)", color: "var(--primary)" }}>
          <IconCalendar />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--primary)" }}>Aula</span>
          <span className="block truncate text-base font-semibold leading-tight">{cls.title || "Aula"}</span>
          <span className="block text-xs text-[var(--muted)]">{formatDate(cls.date)}</span>
        </span>
        <span className="flex-shrink-0 text-xs text-[var(--muted)]">Ver aula →</span>
      </Link>

      <div className="divide-y divide-[var(--border)]">
        {stars && <StarsSection item={stars} />}
        {reviews.length > 0 && <ReviewsSection reviews={reviews} classId={cls.id} mentionMap={reviewMentions} />}
        {comments.length > 0 && <CommentsSection comments={comments} classId={cls.id} mentionMap={classMentionMap} />}
      </div>
    </article>
  )
}
