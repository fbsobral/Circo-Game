import Link from "next/link"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: { absolute: "Circo Game · O picadeiro da sua evolução" },
  description:
    "O app da turma de circo: estrelas a cada aula, ranking por temporada, feed com fotos e vídeos e aniversários lembrados. Para alunos, professores e a administração da escola.",
}

const gold = "linear-gradient(135deg, #a07830 0%, #c9a84c 30%, #f0d080 60%, #c9a84c 100%)"

function GoldText({ children }: { children: React.ReactNode }) {
  return (
    <span style={{ background: gold, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
      {children}
    </span>
  )
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] font-semibold uppercase tracking-[0.3em]" style={{ color: "var(--primary)" }}>{children}</p>
}

function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value} de 3 estrelas`}>
      {[1, 2, 3].map((i) => (
        <span key={i} style={{ fontSize: size, color: i <= value ? "var(--star-active)" : "var(--star-empty)", textShadow: i <= value ? "0 0 8px var(--star-glow)" : undefined }}>★</span>
      ))}
    </span>
  )
}

// Prévia do ranking, com a mesma linguagem visual do app.
function RankingPreview() {
  const rows = [
    { medal: "🥇", initials: "AL", name: "Alice", detail: "24 aulas · 66 ★ · 2 💎", score: "2,94", first: true },
    { medal: "🥈", initials: "BR", name: "Bruno", detail: "12 aulas · 34 ★ · 1 🎂", score: "2,91" },
    { medal: "🥉", initials: "CA", name: "Carla", detail: "22 aulas · 58 ★ · 0 faltas", score: "2,87" },
    { medal: "4", initials: "DU", name: "Duda", detail: "20 aulas · 51 ★ · 1 falta", score: "2,70" },
  ]
  return (
    <div
      className="rounded-3xl p-4 sm:p-5"
      style={{ background: "linear-gradient(160deg, #1a1830 0%, #111120 100%)", border: "1px solid rgba(201,168,76,0.28)", boxShadow: "0 30px 80px rgba(0,0,0,0.55), 0 0 60px rgba(201,168,76,0.08)" }}
    >
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="text-lg font-bold" style={{ fontFamily: "var(--font-cormorant)", color: "var(--primary)" }}>RANKING</div>
          <div className="text-[11px]" style={{ color: "var(--primary)" }}>Temporada 2026 (ativa)</div>
        </div>
        <span className="text-[10px] px-2 py-1 rounded-full" style={{ border: "1px solid rgba(201,168,76,0.35)", color: "var(--muted)" }}>pontuação por aula</span>
      </div>
      <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid var(--border)", background: "var(--surface)" }}>
        {rows.map((r, i) => (
          <div key={r.name} className="flex items-center gap-3 px-3 py-2.5" style={{ borderTop: i ? "1px solid var(--border)" : undefined, background: r.first ? "rgba(201,168,76,0.06)" : undefined }}>
            <span className="w-6 text-center text-sm" style={{ color: "var(--muted)", fontFamily: "var(--font-cormorant)" }}>{r.medal}</span>
            <span className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-semibold" style={{ background: "var(--surface-2)", border: "1px solid var(--border-bright)" }}>{r.initials}</span>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium">{r.name}</div>
              <div className="text-[11px] truncate" style={{ color: "var(--muted)" }}>{r.detail}</div>
            </div>
            <span className="text-lg font-bold" style={{ fontFamily: "var(--font-cormorant)", color: r.first ? "var(--star-active)" : "var(--text)" }}>{r.score}<span className="text-xs ml-0.5" style={{ color: "var(--muted)" }}>★</span></span>
          </div>
        ))}
      </div>
    </div>
  )
}

function FloatingCard({ children, className, style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div
      className={`absolute rounded-2xl px-3.5 py-2.5 text-xs landing-float ${className ?? ""}`}
      style={{ background: "rgba(17,17,32,0.92)", border: "1px solid var(--border-bright)", boxShadow: "0 16px 40px rgba(0,0,0,0.5)", backdropFilter: "blur(8px)", ...style }}
    >
      {children}
    </div>
  )
}

const steps = [
  { n: "1", title: "Você vem para a aula", text: "O professor registra quem veio, quem faltou e como foi cada um no treino." },
  { n: "2", title: "Ganha estrelas", text: "Até 3 ★ por aula. Um dia brilhante pode render um 💎 de bônus, e vir no seu aniversário rende um 🎂." },
  { n: "3", title: "Sobe no ranking", text: "A pontuação é a média por aula esperada, dentro da temporada que a escola escolher." },
]

const features = [
  { icon: "★", title: "Estrelas a cada aula", text: "Feedback do professor em cada treino, com observações para você evoluir." },
  { icon: "🏆", title: "Ranking por temporada", text: "Semestre, ano ou o período que a escola definir. Dá para consultar temporadas antigas." },
  { icon: "📸", title: "Feed da turma", text: "Fotos e vídeos dos treinos, comentários, curtidas e menções com @." },
  { icon: "🎂", title: "Aniversários lembrados", text: "A turma recebe o aviso no dia, e quem comemora na aula ganha bônus." },
  { icon: "📝", title: "Avaliação das aulas", text: "Alunos dão estrelas e um 💎 para a aula, e os professores acompanham o retorno." },
  { icon: "🔔", title: "Avisos na hora", text: "Notificações de estrelas, menções e comentários, no app e por e-mail." },
]

const audiences = [
  { title: "Alunos", text: "Acompanhem a própria evolução, vejam a pontuação explicada passo a passo e compartilhem os treinos com a turma." },
  { title: "Professores", text: "Registrem presença e estrelas em segundos, deixem observações e vejam como as aulas estão sendo recebidas." },
  { title: "Administração", text: "Cadastre a turma, defina as temporadas do ranking e configure e-mails e vídeos em um só lugar." },
]

export default async function Home() {
  const session = await auth()
  if (session) redirect("/feed")

  return (
    <div className="relative overflow-hidden">
      {/* Holofote do picadeiro */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[900px]" style={{ background: "radial-gradient(ellipse 50% 60% at 50% 0%, rgba(240,200,120,0.16) 0%, rgba(201,168,76,0.05) 45%, transparent 75%)" }} />
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-[700px] w-[900px] -translate-x-1/2 landing-beam" style={{ background: "conic-gradient(from 180deg at 50% 0%, transparent 160deg, rgba(240,208,128,0.07) 172deg, rgba(240,208,128,0.11) 180deg, rgba(240,208,128,0.07) 188deg, transparent 200deg)" }} />

      {/* Topo */}
      <header className="sticky top-0 z-30 backdrop-blur-md" style={{ background: "rgba(8,8,16,0.72)", borderBottom: "1px solid rgba(201,168,76,0.08)" }}>
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-baseline gap-2" aria-label="Circo Game">
            <span className="text-2xl font-bold tracking-wide" style={{ fontFamily: "var(--font-cormorant)" }}><GoldText>CIRCO</GoldText></span>
            <span className="text-[11px] tracking-[0.35em]" style={{ color: "#8b6fd6" }}>GAME</span>
          </Link>
          <nav className="flex items-center gap-1 sm:gap-2 text-sm">
            <a href="#como-funciona" className="hidden sm:inline px-3 py-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--text)] transition-colors">Como funciona</a>
            <a href="#recursos" className="hidden sm:inline px-3 py-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--text)] transition-colors">Recursos</a>
            <Link href="/login" className="ml-1 rounded-lg px-4 py-2 text-sm font-semibold transition-all hover:brightness-110 active:scale-95" style={{ background: gold, color: "#1a1200" }}>
              Entrar
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:pt-24">
          <div className="landing-rise">
            <Eyebrow>O app da turma de circo</Eyebrow>
            <h1 className="mt-5 text-5xl font-bold leading-[0.95] sm:text-6xl lg:text-7xl" style={{ fontFamily: "var(--font-cormorant)" }}>
              Cada aula<br />vira <GoldText>espetáculo</GoldText>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed sm:text-lg" style={{ color: "#b4b2c8" }}>
              O Circo Game transforma os treinos em uma jornada: estrelas a cada aula, um ranking justo por temporada e um
              feed para a turma celebrar cada conquista junto.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/login" className="rounded-xl px-6 py-3 text-sm font-semibold transition-all hover:brightness-110 active:scale-95" style={{ background: gold, color: "#1a1200", boxShadow: "0 8px 30px rgba(201,168,76,0.25)" }}>
                Entrar no Circo Game
              </Link>
              <a href="#como-funciona" className="rounded-xl px-6 py-3 text-sm font-medium transition-colors hover:border-[var(--primary)]" style={{ border: "1px solid var(--border-bright)", color: "var(--text)" }}>
                Como funciona ↓
              </a>
            </div>
            <p className="mt-5 text-xs" style={{ color: "var(--muted)" }}>Uso exclusivo da escola: as contas são criadas pela administração.</p>
          </div>

          <div className="relative mx-auto w-full max-w-md pb-10 pt-12 landing-rise" style={{ animationDelay: "120ms" }}>
            <RankingPreview />
            <FloatingCard className="left-0 top-0 sm:-left-8" style={{ animationDelay: "0s" }}>
              <div className="flex items-center gap-2">
                <Stars value={3} />
                <span style={{ filter: "drop-shadow(0 0 6px #67e8f9)" }}>💎</span>
              </div>
              <div className="mt-0.5 text-[10px]" style={{ color: "var(--muted)" }}>Aula de trapézio · +1 bônus</div>
            </FloatingCard>
            <FloatingCard className="bottom-0 right-0 sm:-right-8" style={{ animationDelay: "1.2s", borderColor: "rgba(244,114,182,0.35)" }}>
              <span>🎂 Hoje é aniversário da <strong style={{ color: "#f472b6" }}>Bia</strong>!</span>
              <div className="mt-0.5 text-[10px]" style={{ color: "var(--muted)" }}>Deixe seus parabéns</div>
            </FloatingCard>
          </div>
        </section>

        {/* Faixa de valores */}
        <section aria-label="Destaques" style={{ borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", background: "rgba(17,17,32,0.55)" }}>
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-y-6 px-4 py-8 text-center sm:px-6 md:grid-cols-4">
            {[
              ["★★★", "até 3 estrelas por aula"],
              ["💎", "bônus do professor"],
              ["🎂", "bônus no aniversário"],
              ["+0,5", "na 2ª aula da semana"],
            ].map(([big, small]) => (
              <div key={small}>
                <div className="text-2xl font-bold" style={{ fontFamily: "var(--font-cormorant)", color: "var(--star-active)" }}>{big}</div>
                <div className="mt-1 text-xs" style={{ color: "var(--muted)" }}>{small}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Como funciona */}
        <section id="como-funciona" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 sm:px-6">
          <div className="max-w-2xl">
            <Eyebrow>Como funciona</Eyebrow>
            <h2 className="mt-4 text-4xl font-bold sm:text-5xl" style={{ fontFamily: "var(--font-cormorant)" }}>Do picadeiro ao <GoldText>pódio</GoldText></h2>
          </div>
          <ol className="mt-12 grid gap-5 md:grid-cols-3">
            {steps.map((s) => (
              <li key={s.n} className="relative rounded-3xl p-6" style={{ background: "var(--surface-gradient)", border: "1px solid var(--border)" }}>
                <span className="flex h-11 w-11 items-center justify-center rounded-full text-xl font-bold" style={{ fontFamily: "var(--font-cormorant)", background: "var(--primary-dim)", color: "var(--primary)", border: "1px solid rgba(201,168,76,0.35)" }}>{s.n}</span>
                <h3 className="mt-5 text-2xl font-bold" style={{ fontFamily: "var(--font-cormorant)" }}>{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: "#a9a7bd" }}>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Pontuação justa */}
        <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
          <div className="grid items-center gap-10 rounded-[2rem] p-6 sm:p-10 lg:grid-cols-2" style={{ background: "radial-gradient(ellipse at 0% 0%, rgba(201,168,76,0.10), transparent 60%), var(--surface)", border: "1px solid rgba(201,168,76,0.2)" }}>
            <div>
              <Eyebrow>Pontuação justa</Eyebrow>
              <h2 className="mt-4 text-4xl font-bold" style={{ fontFamily: "var(--font-cormorant)" }}>Vale o aproveitamento,<br />não só o acúmulo</h2>
              <ul className="mt-6 space-y-3 text-sm" style={{ color: "#b4b2c8" }}>
                <li className="flex gap-3"><span style={{ color: "var(--primary)" }}>✦</span>A nota é a média por aula, então quem vem menos não fica para trás só por isso.</li>
                <li className="flex gap-3"><span style={{ color: "var(--primary)" }}>✦</span>Quem vem duas vezes na semana ganha +0,5 na segunda aula, sem tirar nada de ninguém.</li>
                <li className="flex gap-3"><span style={{ color: "var(--primary)" }}>✦</span>Faltas contam como aula esperada, e cada perfil mostra a conta completa.</li>
              </ul>
            </div>
            <div className="rounded-2xl p-5 sm:p-6" style={{ background: "var(--bg)", border: "1px solid var(--border)" }}>
              <div className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: "var(--muted)" }}>Como sua pontuação é calculada</div>
              <div className="mt-4 rounded-xl px-4 py-3 text-center font-mono text-sm" style={{ background: "var(--surface-2)", color: "var(--primary)", border: "1px solid var(--border)" }}>
                (★ + 💎 + 🎂 + bônus 2ª aula) ÷ aulas esperadas
              </div>
              <dl className="mt-4 space-y-1.5 text-sm">
                {[
                  ["Estrelas ganhas", "52 ★"],
                  ["2ª aula na semana (+0,5 cada)", "10 semanas · +5"],
                  ["Total de pontos", "57"],
                  ["Aulas esperadas", "20"],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3"><dt style={{ color: "var(--muted)" }}>{k}</dt><dd className="font-medium">{v}</dd></div>
                ))}
                <div className="mt-2 flex justify-between gap-3 border-t pt-2 font-semibold" style={{ borderColor: "rgba(201,168,76,0.2)" }}>
                  <dt>Pontuação (57 ÷ 20)</dt><dd style={{ color: "var(--star-active)" }}>2,85 ★</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* Recursos */}
        <section id="recursos" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-24 sm:px-6">
          <div className="max-w-2xl">
            <Eyebrow>Recursos</Eyebrow>
            <h2 className="mt-4 text-4xl font-bold sm:text-5xl" style={{ fontFamily: "var(--font-cormorant)" }}>Tudo da turma <GoldText>num só lugar</GoldText></h2>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <article key={f.title} className="group rounded-3xl p-6 transition-colors hover:border-[rgba(201,168,76,0.4)]" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl text-2xl" style={{ background: "var(--surface-2)", border: "1px solid var(--border-bright)", color: "var(--star-active)" }}>{f.icon}</span>
                <h3 className="mt-5 text-xl font-bold" style={{ fontFamily: "var(--font-cormorant)" }}>{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: "#a9a7bd" }}>{f.text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Para quem */}
        <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
          <div className="grid gap-4 md:grid-cols-3">
            {audiences.map((a, i) => (
              <div key={a.title} className="rounded-3xl p-6" style={{ background: i === 0 ? "linear-gradient(160deg, rgba(201,168,76,0.12), rgba(17,17,32,0.9))" : "var(--surface)", border: `1px solid ${i === 0 ? "rgba(201,168,76,0.3)" : "var(--border)"}` }}>
                <Eyebrow>Para</Eyebrow>
                <h3 className="mt-2 text-3xl font-bold" style={{ fontFamily: "var(--font-cormorant)" }}>{a.title}</h3>
                <p className="mt-3 text-sm leading-relaxed" style={{ color: "#a9a7bd" }}>{a.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Chamada final */}
        <section className="relative px-4 pb-24 sm:px-6">
          <div className="relative mx-auto max-w-4xl overflow-hidden rounded-[2rem] px-6 py-14 text-center sm:px-12" style={{ background: "radial-gradient(ellipse 70% 90% at 50% 0%, rgba(240,200,120,0.18), transparent 70%), #100f1d", border: "1px solid rgba(201,168,76,0.3)" }}>
            <div className="text-4xl" aria-hidden>🎪</div>
            <h2 className="mt-4 text-4xl font-bold sm:text-5xl" style={{ fontFamily: "var(--font-cormorant)" }}>O show <GoldText>começa aqui</GoldText></h2>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed" style={{ color: "#b4b2c8" }}>
              Já faz parte da turma? Entre com o seu e-mail ou com a conta Google. Ainda não tem acesso? Fale com seu
              professor: as contas são criadas pela escola.
            </p>
            <Link href="/login" className="mt-8 inline-block rounded-xl px-8 py-3.5 text-sm font-semibold transition-all hover:brightness-110 active:scale-95" style={{ background: gold, color: "#1a1200", boxShadow: "0 8px 30px rgba(201,168,76,0.3)" }}>
              Entrar no Circo Game
            </Link>
          </div>
        </section>
      </main>

      <footer style={{ borderTop: "1px solid var(--border)" }}>
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs sm:flex-row sm:px-6" style={{ color: "var(--muted)" }}>
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold" style={{ fontFamily: "var(--font-cormorant)" }}><GoldText>CIRCO</GoldText></span>
            <span className="tracking-[0.3em]" style={{ color: "#8b6fd6" }}>GAME</span>
            <span className="ml-2">O app da turma de circo</span>
          </div>
          <nav className="flex gap-5">
            <Link href="/privacidade" className="hover:text-[var(--text)] transition-colors">Política de privacidade</Link>
            <Link href="/termos" className="hover:text-[var(--text)] transition-colors">Termos de uso</Link>
            <Link href="/login" className="hover:text-[var(--text)] transition-colors">Entrar</Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
