"use client"

import Link from "next/link"
import { Avatar } from "@/components/ui/avatar"
import { StarsDisplay } from "@/components/stars"
import { CommentPhoto } from "@/components/comment-image"
import { highlightMentions } from "@/components/mention-autocomplete"
import { formatDateShort, timeAgo } from "@/lib/utils"
import type { ClassCommentItem, ClassReviewItem, ClassStarsItem, FeedAuthor, FeedClassRef } from "@/lib/feed-types"

const cardStyle = { background: "var(--surface)", border: "1px solid var(--border)" }

function IconCalendar() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  )
}

function Header({ person, action, at }: { person: FeedAuthor; action: string; at: string }) {
  return (
    <div className="flex items-center gap-3">
      <Link href={`/perfil/${person.id}`} className="flex-shrink-0">
        <Avatar name={person.name} image={person.image} size="sm" />
      </Link>
      <div className="flex-1 min-w-0 text-sm leading-snug">
        <Link href={`/perfil/${person.id}`} className="user-name font-semibold hover:underline">{person.name}</Link>
        <span className="text-[var(--muted)]"> {action}</span>
        <span className="text-xs text-[var(--muted)] ml-2">{timeAgo(at)}</span>
      </div>
    </div>
  )
}

// A aula a que o item se refere, sempre com link para a página dela.
function ClassChip({ cls }: { cls: FeedClassRef }) {
  return (
    <Link
      href={`/aulas/${cls.id}`}
      className="inline-flex max-w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors hover:border-[var(--primary)]"
      style={{ background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text)" }}
    >
      <span style={{ color: "var(--primary)" }}><IconCalendar /></span>
      <span className="truncate font-medium">{cls.title || "Aula"}</span>
      <span className="flex-shrink-0 text-[var(--muted)]">{formatDateShort(cls.date)}</span>
    </Link>
  )
}

function Quote({ text, mentionMap }: { text: string; mentionMap: Record<string, string> }) {
  return (
    <blockquote className="border-l-2 pl-3 text-sm leading-relaxed whitespace-pre-wrap line-clamp-6" style={{ borderColor: "var(--primary)", color: "var(--text)" }}>
      {highlightMentions(text, mentionMap)}
    </blockquote>
  )
}

function SeeClass({ id, label }: { id: string; label: string }) {
  return (
    <Link href={`/aulas/${id}`} className="inline-block text-xs text-[var(--muted)] hover:text-[var(--primary)] transition-colors">
      {label} →
    </Link>
  )
}

export function ClassCommentCard({ item }: { item: ClassCommentItem }) {
  return (
    <article className="rounded-2xl p-4 space-y-3" style={cardStyle}>
      <Header person={item.author} action="comentou numa aula" at={item.createdAt} />
      <ClassChip cls={item.class} />
      {item.content && <Quote text={item.content} mentionMap={item.mentionMap} />}
      {item.imageUrl && <CommentPhoto src={item.imageUrl} />}
      <SeeClass id={item.class.id} label="Ver a conversa na aula" />
    </article>
  )
}

export function ClassReviewCard({ item }: { item: ClassReviewItem }) {
  return (
    <article className="rounded-2xl p-4 space-y-3" style={cardStyle}>
      <Header person={item.author} action="avaliou uma aula" at={item.createdAt} />
      <ClassChip cls={item.class} />
      <div className="flex items-center gap-2">
        <StarsDisplay value={item.stars} size="md" />
        {item.diamond && <span className="text-lg" title="Diamante: amou a aula!" style={{ filter: "drop-shadow(0 0 6px #67e8f9)" }}>💎</span>}
      </div>
      {item.comment && <Quote text={item.comment} mentionMap={item.mentionMap} />}
      <SeeClass id={item.class.id} label="Ver a aula" />
    </article>
  )
}

const MAX_NAMES = 5

// "Ana, Bia e Carla", com link para cada perfil.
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

export function ClassStarsCard({ item }: { item: ClassStarsItem }) {
  const { mine } = item
  return (
    <article className="rounded-2xl p-4 space-y-3" style={{ ...cardStyle, borderColor: "rgba(201,168,76,0.3)", background: "linear-gradient(160deg, rgba(201,168,76,0.07), var(--surface) 55%)" }}>
      <Header person={item.registeredBy} action="registrou as estrelas de uma aula" at={item.createdAt} />
      <ClassChip cls={item.class} />

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full px-2.5 py-1" style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}>
          {item.presentCount} {item.presentCount === 1 ? "presente" : "presentes"}
        </span>
        {item.average !== null && (
          <span className="rounded-full px-2.5 py-1 font-medium" style={{ background: "var(--primary-dim)", border: "1px solid rgba(201,168,76,0.3)", color: "var(--star-active)" }}>
            média {item.average.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} ★
          </span>
        )}
      </div>

      {item.diamonds.length > 0 && (
        <p className="text-sm">
          <span style={{ filter: "drop-shadow(0 0 4px #67e8f9)" }}>💎</span>{" "}
          <People people={item.diamonds} /> {item.diamonds.length === 1 ? "ganhou um diamante" : "ganharam diamante"}
        </p>
      )}
      {item.birthdays.length > 0 && (
        <p className="text-sm">
          🎂 <People people={item.birthdays} /> {item.birthdays.length === 1 ? "veio" : "vieram"} à aula no dia do aniversário e {item.birthdays.length === 1 ? "ganhou" : "ganharam"} +1 ponto!
        </p>
      )}

      {mine && (
        <div className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm" style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}>
          {mine.absent ? (
            <span className="text-[var(--muted)]">Você faltou nesta aula.</span>
          ) : (
            <>
              <span className="text-[var(--muted)]">Sua nota:</span>
              <StarsDisplay value={mine.stars} size="sm" />
              {mine.diamond && <span title="Diamante">💎</span>}
              {mine.cake && <span title="Aula no dia do seu aniversário">🎂</span>}
            </>
          )}
        </div>
      )}

      <SeeClass id={item.class.id} label="Ver as estrelas da turma" />
    </article>
  )
}
