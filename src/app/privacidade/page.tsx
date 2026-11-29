import { LegalPage, H2, A } from "@/components/legal-page"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Política de privacidade" }

export default function PrivacidadePage() {
  return (
    <LegalPage title="Política de privacidade" updated="29 de novembro de 2026">
      <p>
        O Circo Game é o app interno de uma escola de circo para acompanhar as aulas, o ranking e o feed da turma.
        Ele é usado só por alunos, professores e administradores cadastrados pela escola. Esta página explica quais
        dados guardamos, para que usamos e quais são os seus direitos, de acordo com a Lei Geral de Proteção de
        Dados (LGPD, Lei 13.709/2018).
      </p>

      <H2>Dados que guardamos</H2>
      <ul className="list-disc pl-5 space-y-1">
        <li><strong>Cadastro:</strong> nome, e-mail, papel (aluno, professor ou admin), foto de perfil, data de nascimento (opcional) e senha, guardada só de forma criptografada.</li>
        <li><strong>Login com Google:</strong> se você escolher entrar com o Google, recebemos seu nome, e-mail e foto da conta Google.</li>
        <li><strong>Aulas:</strong> presenças, faltas, estrelas, diamantes, observações dos professores e as avaliações que você faz das aulas.</li>
        <li><strong>Feed:</strong> posts, fotos, comentários, curtidas e menções que você publica.</li>
        <li><strong>Uso do app:</strong> notificações e os dados de sessão necessários para manter você conectado.</li>
      </ul>

      <H2>Para que usamos</H2>
      <p>
        Só para fazer o app funcionar: identificar você, mostrar o seu progresso e o ranking da turma, exibir o feed,
        enviar notificações e e-mails do próprio app (boas-vindas, troca de senha e avisos de aulas). Não vendemos,
        não alugamos e não usamos seus dados para publicidade.
      </p>

      <H2>Quem vê seus dados</H2>
      <p>
        Pessoas cadastradas no app veem o seu nome, foto, posts, pontuação e posição no ranking. Da data de
        nascimento, a turma vê só o dia e o mês. E-mail, data completa de nascimento, observações privadas e
        configurações ficam restritos a você e à administração da escola.
      </p>

      <H2>Vídeos e os Serviços de API do YouTube</H2>
      <p>
        Quando você anexa um vídeo a um post, o arquivo é enviado direto do seu aparelho para o canal do YouTube da
        escola, como vídeo <strong>não listado</strong>, usando os Serviços de API do YouTube. O Circo Game guarda só o
        código do vídeo, para mostrar o player no post. Ao enviar vídeos, você também concorda com os{" "}
        <A href="https://www.youtube.com/t/terms">Termos de Serviço do YouTube</A>, e o tratamento dos dados pelo
        Google segue a <A href="https://policies.google.com/privacy">Política de Privacidade do Google</A>.
      </p>
      <p>
        O acesso do Circo Game ao canal do YouTube da escola é autorizado pela administração e pode ser revogado a
        qualquer momento nas{" "}
        <A href="https://security.google.com/settings/security/permissions">permissões da Conta Google</A> ou na tela
        de Configurações do app. Para remover um vídeo, apague o post ou peça à administração.
      </p>

      <H2>Dados de usuário do Google</H2>
      <p>O Circo Game acessa dados de contas Google em duas situações, e só nelas:</p>
      <ul className="list-disc pl-5 space-y-1">
        <li>
          <strong>Login com Google</strong> (escopos <code>openid</code>, <code>email</code> e <code>profile</code>): recebemos
          nome, e-mail e foto para identificar a pessoa já cadastrada pela escola. Esses dados ficam no cadastro dela e
          podem ser apagados excluindo a conta.
        </li>
        <li>
          <strong>Canal do YouTube da escola</strong> (escopos <code>youtube.upload</code> e <code>youtube.readonly</code>):
          só a administração conecta a conta Google dona do canal. Com o escopo <code>youtube.upload</code>, o app envia
          para esse canal os vídeos que os alunos anexam aos posts, como não listados. Com o escopo{" "}
          <code>youtube.readonly</code>, o app lê apenas o nome e o identificador do canal, para mostrar à administração
          qual canal está conectado. Guardamos a autorização de acesso (criptografada), o nome e o identificador do canal
          e o código de cada vídeo publicado. Não lemos, alteramos nem apagamos outros vídeos, playlists, comentários
          ou dados do canal.
        </li>
      </ul>
      <p>
        Os dados de usuário do Google não são vendidos, não são compartilhados com terceiros, não são usados para
        publicidade e não são usados para treinar modelos de inteligência artificial. O uso e a transferência de
        informações recebidas das APIs do Google seguem a{" "}
        <A href="https://developers.google.com/terms/api-services-user-data-policy">Política de Dados do Usuário dos Serviços de API do Google</A>,
        incluindo os requisitos de Uso Limitado. A autorização é apagada quando a administração desconecta o canal
        nas Configurações do app ou revoga o acesso nas{" "}
        <A href="https://security.google.com/settings/security/permissions">permissões da Conta Google</A>.
      </p>

      <H2>Outros serviços que usamos</H2>
      <ul className="list-disc pl-5 space-y-1">
        <li><strong>Google:</strong> login com Google e envio de vídeos ao YouTube.</li>
        <li><strong>Resend:</strong> envio dos e-mails do app.</li>
        <li><strong>Hospedagem:</strong> o app e o banco de dados ficam em um servidor contratado pela escola.</li>
      </ul>

      <H2>Por quanto tempo guardamos</H2>
      <p>
        Enquanto a sua conta existir. Você pode excluir a sua conta a qualquer momento em <strong>Minha conta → Zona de
        perigo</strong>, o que apaga seu cadastro, posts, comentários e registros de aula. Vídeos já enviados ao YouTube
        são removidos pela administração quando você pedir.
      </p>

      <H2>Seus direitos</H2>
      <p>
        Você pode pedir acesso, correção, cópia ou exclusão dos seus dados, e tirar dúvidas sobre esta política,
        falando com a administração da sua escola de circo. Seus dados pessoais você também corrige e exclui
        sozinho, em <strong>Minha conta</strong>.
      </p>

      <H2>Segurança</H2>
      <p>
        Senhas e chaves de integração ficam criptografadas, o acesso é feito só por conexão segura (HTTPS) e cada
        pessoa só acessa o que o seu papel permite.
      </p>

      <H2>Mudanças nesta política</H2>
      <p>Quando esta política mudar, a data no topo da página será atualizada.</p>
    </LegalPage>
  )
}
