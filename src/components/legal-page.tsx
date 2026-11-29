import Link from "next/link"

// Layout das páginas públicas de política de privacidade e termos de uso.
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <main className="min-h-screen px-4 py-10" style={{ background: "var(--bg)" }}>
      <article className="mx-auto max-w-2xl space-y-5 text-sm leading-relaxed" style={{ color: "var(--text)" }}>
        <Link href="/login" className="text-xs text-[var(--muted)] hover:text-[var(--text)]">← Circo Game</Link>
        <header>
          <h1 className="text-3xl font-bold" style={{ fontFamily: "var(--font-cormorant)", color: "var(--primary)" }}>{title}</h1>
          <p className="text-xs text-[var(--muted)] mt-1">Última atualização: {updated}</p>
        </header>
        {children}
        <footer className="pt-6 border-t border-[var(--border)] text-xs text-[var(--muted)] flex gap-4">
          <Link href="/privacidade" className="hover:text-[var(--text)]">Política de privacidade</Link>
          <Link href="/termos" className="hover:text-[var(--text)]">Termos de uso</Link>
        </footer>
      </article>
    </main>
  )
}

export function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="text-base font-semibold pt-2" style={{ color: "var(--primary)" }}>{children}</h2>
}

export function A({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2" style={{ color: "var(--primary)" }}>{children}</a>
}
