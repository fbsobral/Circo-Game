// Reconhecimento de links de posts e Reels do Instagram (usado também no navegador).

const PATH = /^(p|reel|tv)\/[A-Za-z0-9_-]{5,40}$/

export function isInstagramPath(value: unknown): value is string {
  return typeof value === "string" && PATH.test(value)
}

// Aceita instagram.com/p/…, /reel/…, /reels/…, /tv/… (com ou sem o nome do perfil antes)
// e devolve o caminho normalizado, ex.: "reel/C1a2B3c4D5e".
export function parseInstagramUrl(value: unknown): string | null {
  if (typeof value !== "string") return null
  let url: URL
  try {
    url = new URL(value.trim())
  } catch {
    return null
  }
  if (!/^(www\.|m\.)?instagram\.com$/.test(url.hostname)) return null
  const match = url.pathname.match(/^\/(?:[A-Za-z0-9._]+\/)?(p|reels?|tv)\/([A-Za-z0-9_-]+)/)
  if (!match) return null
  const path = `${match[1] === "reels" ? "reel" : match[1]}/${match[2]}`
  return isInstagramPath(path) ? path : null
}

// Primeiro link do Instagram que aparece num texto (ex.: colado no post).
export function findInstagramPath(text: string): string | null {
  for (const match of text.matchAll(/https?:\/\/[^\s<>"]+/g)) {
    const path = parseInstagramUrl(match[0].replace(/[),.!?;:]+$/, ""))
    if (path) return path
  }
  return null
}
