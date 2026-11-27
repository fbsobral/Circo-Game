import { getSetting, setSetting } from "./settings"

const SCOPES = [
  "https://www.googleapis.com/auth/youtube.upload",
  // Só para mostrar na tela qual canal foi conectado.
  "https://www.googleapis.com/auth/youtube.readonly",
]

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/

export function isYouTubeId(value: unknown): value is string {
  return typeof value === "string" && VIDEO_ID.test(value)
}

// Aceita links youtu.be, watch?v=, /shorts/, /embed/ e /live/ e devolve o id do vídeo.
export function parseYouTubeUrl(value: unknown): string | null {
  if (typeof value !== "string") return null
  let url: URL
  try {
    url = new URL(value.trim())
  } catch {
    return null
  }
  const host = url.hostname.replace(/^(www|m|music)\./, "")
  let id: string | null = null
  if (host === "youtu.be") id = url.pathname.slice(1).split("/")[0]
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    id = url.searchParams.get("v") ?? url.pathname.match(/^\/(?:shorts|embed|live)\/([^/?#]+)/)?.[1] ?? null
  }
  return isYouTubeId(id) ? id : null
}

// Endereço público do app (atrás do proxy de produção, o da requisição pode ser o interno).
export function publicOrigin(requestOrigin: string) {
  return process.env.NEXTAUTH_URL ? new URL(process.env.NEXTAUTH_URL).origin : requestOrigin
}

export function youtubeRedirectUri(origin: string) {
  return `${publicOrigin(origin)}/api/admin/youtube/callback`
}

async function oauthClient() {
  const clientId = await getSetting("youtube.clientId")
  const clientSecret = await getSetting("youtube.clientSecret")
  return clientId && clientSecret ? { clientId, clientSecret } : null
}

export async function youtubeAuthUrl(origin: string, state: string) {
  const client = await oauthClient()
  if (!client) return null
  const params = new URLSearchParams({
    client_id: client.clientId,
    redirect_uri: youtubeRedirectUri(origin),
    response_type: "code",
    scope: SCOPES.join(" "),
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
    state,
  })
  return `https://accounts.google.com/o/oauth2/v2/auth?${params}`
}

async function tokenRequest(body: Record<string, string>) {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error_description ?? data.error ?? `Google respondeu ${res.status}`)
  return data as { access_token: string; expires_in: number; refresh_token?: string }
}

let cachedToken: { token: string; expiresAt: number; refreshToken: string } | null = null

async function accessToken(): Promise<string | null> {
  const refreshToken = await getSetting("youtube.refreshToken")
  const client = await oauthClient()
  if (!refreshToken || !client) return null
  if (cachedToken && cachedToken.refreshToken === refreshToken && cachedToken.expiresAt > Date.now() + 60_000) {
    return cachedToken.token
  }
  const data = await tokenRequest({
    client_id: client.clientId,
    client_secret: client.clientSecret,
    refresh_token: refreshToken,
    grant_type: "refresh_token",
  })
  cachedToken = { token: data.access_token, expiresAt: Date.now() + data.expires_in * 1000, refreshToken }
  return data.access_token
}

// Troca o código da tela de autorização do Google pelo acesso permanente ao canal.
export async function connectYouTube(code: string, origin: string) {
  const client = await oauthClient()
  if (!client) throw new Error("Preencha o ID e o segredo do cliente antes de conectar")
  const data = await tokenRequest({
    code,
    client_id: client.clientId,
    client_secret: client.clientSecret,
    redirect_uri: youtubeRedirectUri(origin),
    grant_type: "authorization_code",
  })
  if (!data.refresh_token) throw new Error("O Google não devolveu o acesso permanente. Tente conectar de novo.")

  const channelRes = await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", {
    headers: { Authorization: `Bearer ${data.access_token}` },
  })
  const channel = (await channelRes.json().catch(() => ({}))).items?.[0]
  if (!channel) throw new Error("Essa conta Google não tem um canal do YouTube. Crie o canal e conecte de novo.")

  await setSetting("youtube.refreshToken", data.refresh_token)
  await setSetting("youtube.channelId", channel.id)
  await setSetting("youtube.channelTitle", channel.snippet?.title ?? "Canal do YouTube")
  cachedToken = null
}

export async function disconnectYouTube() {
  const refreshToken = await getSetting("youtube.refreshToken")
  if (refreshToken) {
    await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(refreshToken)}`, { method: "POST" }).catch(() => {})
  }
  await setSetting("youtube.refreshToken", null)
  await setSetting("youtube.channelId", null)
  await setSetting("youtube.channelTitle", null)
  cachedToken = null
}

export async function isYouTubeConnected() {
  return !!(await getSetting("youtube.refreshToken")) && !!(await oauthClient())
}

// Abre uma sessão de envio no canal do Circo. O navegador manda o arquivo direto
// para a URL devolvida, sem passar pelo nosso servidor.
export async function createUploadSession(opts: { title: string; description: string; size: number; mimeType: string; origin: string }) {
  const token = await accessToken()
  if (!token) return null
  const res = await fetch("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json; charset=UTF-8",
      "X-Upload-Content-Length": String(opts.size),
      "X-Upload-Content-Type": opts.mimeType,
      Origin: opts.origin,
    },
    body: JSON.stringify({
      snippet: { title: opts.title, description: opts.description, categoryId: "22" },
      status: { privacyStatus: "unlisted", selfDeclaredMadeForKids: false, embeddable: true },
    }),
  })
  const uploadUrl = res.headers.get("location")
  if (!res.ok || !uploadUrl) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error?.message ?? `YouTube respondeu ${res.status}`)
  }
  return uploadUrl
}
