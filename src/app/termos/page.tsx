import { LegalPage, H2, A } from "@/components/legal-page"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Termos de uso" }

export default function TermosPage() {
  return (
    <LegalPage title="Termos de uso" updated="29 de novembro de 2026">
      <p>
        O Circo Game é o app interno de uma escola de circo, para alunos, professores e administradores cadastrados
        por ela. Ao usar o app, você concorda com estes termos.
      </p>

      <H2>Conta</H2>
      <ul className="list-disc pl-5 space-y-1">
        <li>As contas são criadas pela administração da escola. Mantenha a sua senha em segredo.</li>
        <li>Você é responsável pelo que publica com a sua conta.</li>
        <li>A administração pode suspender ou excluir contas que desrespeitem estes termos.</li>
      </ul>

      <H2>O que você publica</H2>
      <ul className="list-disc pl-5 space-y-1">
        <li>Respeite colegas e professores. Não publique conteúdo ofensivo, discriminatório, violento ou ilegal.</li>
        <li>
          Só publique fotos e vídeos em que as pessoas que aparecem concordem com a publicação. Para menores de idade,
          é preciso a autorização dos responsáveis.
        </li>
        <li>
          Não publique conteúdo de terceiros sem autorização, incluindo músicas protegidas por direitos autorais nos
          vídeos. Prefira o som ambiente ou músicas livres de direitos.
        </li>
        <li>A administração pode remover posts, comentários e vídeos que desrespeitem estes termos.</li>
      </ul>

      <H2>Vídeos no YouTube</H2>
      <p>
        Os vídeos anexados aos posts são publicados como não listados no canal do YouTube da escola, por meio dos
        Serviços de API do YouTube. Ao enviar um vídeo, você concorda com os{" "}
        <A href="https://www.youtube.com/t/terms">Termos de Serviço do YouTube</A>. Vídeos não listados não aparecem
        em buscas, mas quem tiver o link pode assistir.
      </p>

      <H2>Ranking e pontuação</H2>
      <p>
        As estrelas, diamantes, bônus e o ranking servem para motivar a turma e são definidos pela escola. A forma de
        cálculo pode mudar, e a explicação atualizada fica sempre disponível na página do ranking.
      </p>

      <H2>Privacidade</H2>
      <p>
        O tratamento dos seus dados está descrito na <a href="/privacidade" className="underline underline-offset-2" style={{ color: "var(--primary)" }}>Política de privacidade</a>.
      </p>

      <H2>Mudanças</H2>
      <p>Estes termos podem ser atualizados; a data no topo da página indica a versão em vigor.</p>
    </LegalPage>
  )
}
