import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto"
import { db } from "./db"

// Configurações editáveis pelo admin. Cada uma pode cair na variável de ambiente
// correspondente quando não foi preenchida na tela.
export const SETTINGS = {
  // Projeto do Google separado do login com Google (ver docs/configurar-youtube.md), então sem variável de ambiente.
  "youtube.clientId": { secret: false, env: null },
  "youtube.clientSecret": { secret: true, env: null },
  "youtube.refreshToken": { secret: true, env: null },
  "youtube.channelId": { secret: false, env: null },
  "youtube.channelTitle": { secret: false, env: null },
  "email.resendApiKey": { secret: true, env: "RESEND_API_KEY" },
  "email.from": { secret: false, env: "RESEND_FROM" },
} as const

export type SettingKey = keyof typeof SETTINGS

// Chave de criptografia derivada do segredo do NextAuth (já obrigatório no deploy).
function encryptionKey(): Buffer {
  const secret = process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET
  if (!secret) throw new Error("NEXTAUTH_SECRET não configurado")
  return createHash("sha256").update(`circo-settings:${secret}`).digest()
}

function encrypt(plain: string): string {
  const iv = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv)
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()])
  return ["v1", iv.toString("base64"), cipher.getAuthTag().toString("base64"), data.toString("base64")].join(":")
}

function decrypt(stored: string): string | null {
  const [version, iv, tag, data] = stored.split(":")
  if (version !== "v1" || !iv || !tag || !data) return null
  try {
    const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), Buffer.from(iv, "base64"))
    decipher.setAuthTag(Buffer.from(tag, "base64"))
    return Buffer.concat([decipher.update(Buffer.from(data, "base64")), decipher.final()]).toString("utf8")
  } catch {
    // Segredo do NextAuth trocado: o valor antigo não abre mais e precisa ser cadastrado de novo.
    return null
  }
}

// Valor salvo na tela; se não houver, o da variável de ambiente.
export async function getSetting(key: SettingKey): Promise<string | null> {
  const row = await db.appSetting.findUnique({ where: { key } })
  if (row) {
    const value = SETTINGS[key].secret ? decrypt(row.value) : row.value
    if (value) return value
  }
  const env = SETTINGS[key].env
  return (env && process.env[env]) || null
}

export async function setSetting(key: SettingKey, value: string | null) {
  if (!value) {
    await db.appSetting.deleteMany({ where: { key } })
    return
  }
  const stored = SETTINGS[key].secret ? encrypt(value) : value
  await db.appSetting.upsert({ where: { key }, create: { key, value: stored }, update: { value: stored } })
}

// Para a tela: de onde vem cada valor, sem nunca devolver o conteúdo dos segredos.
export async function describeSettings() {
  const rows = await db.appSetting.findMany()
  const saved = new Map(rows.map((r) => [r.key, r.value]))
  const result = {} as Record<SettingKey, { source: "saved" | "env" | "none"; value: string | null }>
  for (const key of Object.keys(SETTINGS) as SettingKey[]) {
    const { secret, env } = SETTINGS[key]
    const raw = saved.get(key)
    if (raw && (!secret || decrypt(raw))) {
      result[key] = { source: "saved", value: secret ? null : raw }
    } else if (env && process.env[env]) {
      result[key] = { source: "env", value: secret ? null : process.env[env]! }
    } else {
      result[key] = { source: "none", value: null }
    }
  }
  return result
}
