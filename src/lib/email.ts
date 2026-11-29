import { Resend } from "resend"
import { escapeHtml } from "./security"
import { getSetting } from "./settings"

type EmailMessage = Omit<Parameters<Resend["emails"]["send"]>[0], "from">

// Chave e remetente vêm das Configurações do admin (ou das variáveis de ambiente).
async function sendEmail(message: EmailMessage) {
  const apiKey = await getSetting("email.resendApiKey")
  const from = (await getSetting("email.from")) ?? "Circo <noreply@circo.game>"
  return new Resend(apiKey ?? "placeholder").emails.send({ ...message, from } as Parameters<Resend["emails"]["send"]>[0])
}

// Envia um e-mail de teste e devolve o erro do Resend, se houver (os outros envios ignoram falhas).
export async function sendTestEmail(to: string): Promise<{ error: string | null; from: string }> {
  const apiKey = await getSetting("email.resendApiKey")
  const from = (await getSetting("email.from")) ?? "Circo <noreply@circo.game>"
  if (!apiKey) return { error: "Nenhuma chave do Resend configurada.", from }
  try {
    const { error } = await new Resend(apiKey).emails.send({
      from,
      to,
      subject: "Teste de e-mail do Circo Game ✅",
      html: `
        <div style="background:#0d0d14;color:#f0eeee;font-family:sans-serif;padding:40px;max-width:500px;margin:0 auto;border-radius:12px;">
          ${emailLogo}
          <p>Tudo certo! Se você está lendo isto, o envio de e-mails do Circo Game está funcionando.</p>
          <p style="color:#8888aa;font-size:12px;margin-top:32px;">Enviado pelo botão "Enviar e-mail de teste" em Admin → Configurações, com o remetente ${escapeHtml(from)}.</p>
        </div>
      `,
    })
    return { error: error ? error.message : null, from }
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Falha ao falar com o Resend", from }
  }
}

const emailLogo = `
  <div style="margin-bottom:28px;">
    <span style="color:#c9a84c;font-size:30px;font-weight:700;letter-spacing:0.06em;font-family:Georgia,'Times New Roman',serif;">CIRCO</span>
    <span style="color:#7c5cbf;font-size:13px;font-weight:300;letter-spacing:0.25em;font-family:Arial,sans-serif;margin-left:8px;vertical-align:middle;">GAME</span>
  </div>
`

export async function sendWelcomeEmail(email: string, name: string, loginUrl: string, tempPassword?: string) {
  await sendEmail({
    to: email,
    subject: "Bem-vindo ao Circo Game 🎪",
    html: `
      <div style="background:#0d0d14;color:#f0eeee;font-family:sans-serif;padding:40px;max-width:500px;margin:0 auto;border-radius:12px;">
        ${emailLogo}
        <p>Olá, <strong>${escapeHtml(name)}</strong>!</p>
        <p>Você acaba de ser cadastrado na plataforma <strong>Circo Game</strong>. Acompanhe seu progresso, veja suas estrelas e suba no ranking!</p>
        ${tempPassword ? `
        <div style="background:#16162a;border-radius:12px;padding:20px;margin:24px 0;border-left:3px solid #c9a84c;">
          <p style="margin:0 0 8px;font-size:13px;color:#8888aa;">Seus dados de acesso:</p>
          <p style="margin:0 0 4px;font-size:14px;">E-mail: <strong>${escapeHtml(email)}</strong></p>
          <p style="margin:0;font-size:14px;">Senha provisória: <strong style="color:#c9a84c;font-size:18px;letter-spacing:2px;">${escapeHtml(tempPassword)}</strong></p>
          <p style="margin:8px 0 0;font-size:12px;color:#8888aa;">Você será solicitado a criar uma nova senha no primeiro acesso.</p>
        </div>
        ` : ""}
        <a href="${escapeHtml(loginUrl)}" style="display:inline-block;background:#c9a84c;color:#0d0d14;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:700;margin:8px 0 24px;">
          Acessar minha conta
        </a>
        <p style="color:#8888aa;font-size:12px;margin-top:32px;">Se você não esperava este e-mail, pode ignorá-lo.</p>
      </div>
    `,
  })
}

export async function sendPasswordResetEmail(email: string, name: string, resetUrl: string) {
  await sendEmail({
    to: email,
    subject: "Recuperação de senha — Circo Game",
    html: `
      <div style="background:#0d0d14;color:#f0eeee;font-family:sans-serif;padding:40px;max-width:500px;margin:0 auto;border-radius:12px;">
        ${emailLogo}
        <p>Olá, <strong>${escapeHtml(name)}</strong>!</p>
        <p>Recebemos uma solicitação para redefinir sua senha. Clique no botão abaixo para criar uma nova:</p>
        <a href="${escapeHtml(resetUrl)}" style="display:inline-block;background:#c9a84c;color:#0d0d14;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:700;margin:24px 0;">
          Redefinir senha
        </a>
        <p style="color:#8888aa;font-size:12px;">Este link expira em 1 hora. Se você não solicitou a recuperação, ignore este e-mail.</p>
      </div>
    `,
  })
}

export async function sendStarsNotificationEmail(
  email: string,
  studentName: string,
  classTitle: string,
  classDate: string,
  stars: number,
  note?: string | null,
  standing?: { position: number; tied: number; total: number; score: number },
  classUrl?: string,
) {
  const starEmoji = ["😴", "⭐", "⭐⭐", "⭐⭐⭐"][stars]
  const encouragement =
    stars === 3
      ? "Aula incrível! Continue assim! 🎪"
      : stars === 2
        ? "Boa aula! Você está evoluindo! 🤸"
        : stars === 1
          ? "Continue se dedicando, você vai chegar lá! 💪"
          : "Que tal aparecer na próxima aula? Te esperamos! 🌱"

  await sendEmail({
    to: email,
    subject: `${starEmoji} Suas estrelas da aula — Circo Game`,
    html: `
      <div style="background:#0d0d14;color:#f0eeee;font-family:sans-serif;padding:40px;max-width:500px;margin:0 auto;border-radius:12px;">
        ${emailLogo}
        <p>Olá, <strong>${escapeHtml(studentName)}</strong>!</p>
        <p>O professor registrou sua avaliação da aula <strong>${escapeHtml(classTitle || classDate)}</strong>:</p>
        <div style="background:#16162a;border-radius:12px;padding:24px;text-align:center;margin:24px 0;">
          <div style="font-size:48px;margin-bottom:8px;">${starEmoji || "—"}</div>
          <div style="color:#c9a84c;font-size:32px;font-weight:700;">${stars} ${stars === 1 ? "estrela" : "estrelas"}</div>
          ${note ? `<p style="color:#8888aa;font-size:14px;margin-top:12px;font-style:italic;">"${escapeHtml(note)}"</p>` : ""}
        </div>
        <p style="color:#c9a84c;">${encouragement}</p>
        ${standing ? `
        <div style="display:flex;gap:12px;margin:8px 0 16px;">
          <div style="flex:1;background:#16162a;border-radius:12px;padding:16px;text-align:center;">
            <div style="color:#8888aa;font-size:12px;">Posição no ranking</div>
            <div style="color:#c9a84c;font-size:28px;font-weight:700;">${standing.position}º</div>
            <div style="color:#8888aa;font-size:11px;">${standing.tied > 0 ? `empatado com ${standing.tied} ${standing.tied === 1 ? "pessoa" : "pessoas"}` : `de ${standing.total}`}</div>
          </div>
          <div style="flex:1;background:#16162a;border-radius:12px;padding:16px;text-align:center;">
            <div style="color:#8888aa;font-size:12px;">Pontuação</div>
            <div style="color:#f0c040;font-size:28px;font-weight:700;">${standing.score.toFixed(2)} ★</div>
            <div style="color:#8888aa;font-size:11px;">média por aula</div>
          </div>
        </div>` : ""}
        ${classUrl ? `<a href="${escapeHtml(classUrl)}" style="display:inline-block;background:#c9a84c;color:#0d0d14;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:700;margin:8px 0 8px;">Ver aula</a>` : ""}
      </div>
    `,
  })
}

export async function sendCommentNotificationEmail(
  email: string,
  postAuthorName: string,
  commenterName: string,
  commentPreview: string,
  postUrl: string,
) {
  await sendEmail({
    to: email,
    subject: `${commenterName} comentou no seu post — Circo Game`,
    html: `
      <div style="background:#0d0d14;color:#f0eeee;font-family:sans-serif;padding:40px;max-width:500px;margin:0 auto;border-radius:12px;">
        ${emailLogo}
        <p>Olá, <strong>${escapeHtml(postAuthorName)}</strong>!</p>
        <p><strong>${escapeHtml(commenterName)}</strong> comentou no seu post:</p>
        <div style="background:#16162a;border-radius:12px;padding:20px;margin:24px 0;border-left:3px solid #c9a84c;">
          <p style="margin:0;font-size:14px;color:#d0d0e0;font-style:italic;">"${escapeHtml(commentPreview)}"</p>
        </div>
        <a href="${escapeHtml(postUrl)}" style="display:inline-block;background:#c9a84c;color:#0d0d14;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:700;margin:8px 0 24px;">
          Ver no feed
        </a>
        <p style="color:#8888aa;font-size:12px;margin-top:32px;">Circo Game — Plataforma de gamificação para turmas de circo.</p>
      </div>
    `,
  })
}

export async function sendMentionEmail(
  email: string,
  mentionedName: string,
  authorName: string,
  context: "post" | "comment",
  postUrl: string,
  preview: string,
) {
  await sendEmail({
    to: email,
    subject: `${authorName} marcou você no feed — Circo Game`,
    html: `
      <div style="background:#0d0d14;color:#f0eeee;font-family:sans-serif;padding:40px;max-width:500px;margin:0 auto;border-radius:12px;">
        ${emailLogo}
        <p>Olá, <strong>${escapeHtml(mentionedName)}</strong>!</p>
        <p><strong>${escapeHtml(authorName)}</strong> marcou você em um ${context === "post" ? "post" : "comentário"} no feed:</p>
        <div style="background:#16162a;border-radius:12px;padding:20px;margin:24px 0;border-left:3px solid #c9a84c;">
          <p style="margin:0;font-size:14px;color:#d0d0e0;font-style:italic;">"${escapeHtml(preview)}"</p>
        </div>
        <a href="${escapeHtml(postUrl)}" style="display:inline-block;background:#c9a84c;color:#0d0d14;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:700;margin:8px 0 24px;">
          Ver no feed
        </a>
        <p style="color:#8888aa;font-size:12px;margin-top:32px;">Circo Game — Plataforma de gamificação para turmas de circo.</p>
      </div>
    `,
  })
}

export async function sendClassReviewEmail(
  email: string,
  teacherName: string,
  studentName: string,
  classTitle: string,
  classDate: string,
  stars: number,
  diamond: boolean,
  comment: string | null,
  classUrl: string,
) {
  const filled = "★".repeat(stars)
  const empty = "☆".repeat(3 - stars)
  await sendEmail({
    to: email,
    subject: `${studentName} avaliou a aula ${classTitle} — Circo Game`,
    html: `
      <div style="background:#0d0d14;color:#f0eeee;font-family:sans-serif;padding:40px;max-width:500px;margin:0 auto;border-radius:12px;">
        ${emailLogo}
        <p>Olá, <strong>${escapeHtml(teacherName)}</strong>!</p>
        <p><strong>${escapeHtml(studentName)}</strong> avaliou a aula <strong>${escapeHtml(classTitle)}</strong> (${escapeHtml(classDate)}):</p>
        <div style="background:#16162a;border-radius:12px;padding:24px;text-align:center;margin:24px 0;">
          <div style="color:#f0c040;font-size:32px;letter-spacing:4px;">${filled}<span style="color:#444466;">${empty}</span></div>
          <div style="color:#c9a84c;font-size:14px;margin-top:4px;">${stars} de 3</div>
          ${diamond ? `<div style="color:#67e8f9;font-size:14px;margin-top:8px;">💎 Diamante: o aluno amou a aula!</div>` : ""}
          ${comment ? `<p style="color:#d0d0e0;font-size:14px;margin-top:16px;font-style:italic;">"${escapeHtml(comment)}"</p>` : ""}
        </div>
        <a href="${escapeHtml(classUrl)}" style="display:inline-block;background:#c9a84c;color:#0d0d14;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:700;margin:8px 0 24px;">
          Ver avaliações da aula
        </a>
        <p style="color:#8888aa;font-size:12px;margin-top:32px;">Circo Game — Plataforma de gamificação para turmas de circo.</p>
      </div>
    `,
  })
}

export async function sendThreadCommentEmail(
  email: string,
  recipientName: string,
  commenterName: string,
  description: string,
  commentPreview: string,
  url: string,
) {
  await sendEmail({
    to: email,
    subject: `${commenterName} fez um novo comentário — Circo Game`,
    html: `
      <div style="background:#0d0d14;color:#f0eeee;font-family:sans-serif;padding:40px;max-width:500px;margin:0 auto;border-radius:12px;">
        ${emailLogo}
        <p>Olá, <strong>${escapeHtml(recipientName)}</strong>!</p>
        <p><strong>${escapeHtml(commenterName)}</strong> fez um novo comentário em ${escapeHtml(description)} que você acompanha:</p>
        <div style="background:#16162a;border-radius:12px;padding:20px;margin:24px 0;border-left:3px solid #c9a84c;">
          <p style="margin:0;font-size:14px;color:#d0d0e0;font-style:italic;">"${escapeHtml(commentPreview)}"</p>
        </div>
        <a href="${escapeHtml(url)}" style="display:inline-block;background:#c9a84c;color:#0d0d14;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:700;margin:8px 0 24px;">
          Ver conversa
        </a>
        <p style="color:#8888aa;font-size:12px;margin-top:32px;">Circo Game — Plataforma de gamificação para turmas de circo.</p>
      </div>
    `,
  })
}

interface NewsSlide { icon: string; title: string; body: string }

// Os slides do popup viram os passos do e-mail (tabelas e estilos inline, para funcionar nos clientes de e-mail).
function newsSlidesHtml(slides: NewsSlide[]) {
  if (slides.length === 0) return ""
  const rows = slides.map((s, i) => `
    <tr>
      <td valign="top" width="56" style="padding:0 14px 18px 0;">
        <div style="width:48px;height:48px;line-height:48px;text-align:center;font-size:24px;border-radius:24px;background:#191930;border:1px solid #4a3f22;">${escapeHtml(s.icon || "✨")}</div>
      </td>
      <td valign="top" style="padding:0 0 18px 0;">
        ${slides.length > 1 ? `<div style="color:#c9a84c;font-size:11px;letter-spacing:0.15em;text-transform:uppercase;margin:2px 0 4px;">Passo ${i + 1}</div>` : ""}
        <div style="color:#f0eeee;font-size:16px;font-weight:700;margin:0 0 4px;">${escapeHtml(s.title)}</div>
        <div style="color:#b4b2c8;font-size:14px;line-height:1.55;">${escapeHtml(s.body)}</div>
      </td>
    </tr>`).join("")
  return `
    <div style="background:#111120;border:1px solid #22223a;border-radius:12px;padding:22px 20px 4px;margin:24px 0 8px;">
      ${slides.length > 1 ? `<p style="color:#8888aa;font-size:12px;letter-spacing:0.15em;text-transform:uppercase;margin:0 0 16px;">Como funciona</p>` : ""}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table>
    </div>`
}

// Devolve o erro do Resend (ou null), para o e-mail de teste mostrar o motivo de uma falha.
export async function sendNewsEmail(opts: { to: string; name: string; title: string; summary: string; slides: NewsSlide[]; url: string }): Promise<string | null> {
  const { to, name, title, summary, slides, url } = opts
  if (!(await getSetting("email.resendApiKey"))) return "Nenhuma chave do Resend configurada."
  const result = await sendEmail({
    to,
    subject: `✨ Novidade no Circo Game: ${title}`,
    html: `
      <div style="background:#0d0d14;color:#f0eeee;font-family:sans-serif;padding:32px 24px;max-width:520px;margin:0 auto;border-radius:12px;">
        ${emailLogo}
        <p style="color:#c9a84c;font-size:12px;letter-spacing:0.2em;text-transform:uppercase;margin:0 0 8px;">✨ Novidade</p>
        <h2 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;color:#f0eeee;font-size:26px;">${escapeHtml(title)}</h2>
        <p>Olá${name ? `, <strong>${escapeHtml(name.split(" ")[0])}</strong>` : ""}!</p>
        <p style="line-height:1.6;">${escapeHtml(summary)}</p>
        ${newsSlidesHtml(slides)}
        <a href="${escapeHtml(url)}" style="display:inline-block;background:#c9a84c;color:#0d0d14;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:700;margin:16px 0 24px;">
          Ver no Circo Game
        </a>
        <p style="color:#8888aa;font-size:12px;margin-top:32px;">Você recebeu este e-mail porque faz parte da turma no Circo Game.</p>
      </div>
    `,
  }).catch((err: unknown) => ({ error: { message: err instanceof Error ? err.message : "Falha ao falar com o Resend" } }))
  return result.error ? result.error.message : null
}
