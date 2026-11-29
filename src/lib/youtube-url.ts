// Reconhecimento de links do YouTube, sem dependências do servidor (usado também no navegador).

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

// Primeiro link do YouTube que aparece num texto (ex.: colado no post).
export function findYouTubeId(text: string): string | null {
  for (const match of text.matchAll(/https?:\/\/[^\s<>"]+/g)) {
    const id = parseYouTubeUrl(match[0].replace(/[),.!?;:]+$/, ""))
    if (id) return id
  }
  return null
}
