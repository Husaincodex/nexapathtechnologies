import { decryptJsonToken, encryptJsonToken } from "@/lib/admin-auth"
import { dbGetCollection, dbQuery, dbSetCollection, isSqlDatabaseConfigured } from "@/lib/db"
import {
  smtpConfigInputSchema,
  type PublicSmtpConfig,
  type SmtpConfigInput,
  type SmtpSecureMode,
} from "@/lib/smtp-config-types"

const SQL_SMTP_SETTINGS_KEY = "smtp_config"
const COLLECTION_SMTP_KEY = "smtp-config"

export type StoredEncryptedSmtpRecord = {
  enabled: boolean
  host: string
  port: number
  secureMode: SmtpSecureMode
  user: string
  encryptedPass: string
  fromEmail: string
  fromName: string
  defaultRecipient: string
  updatedAt: string
}

export type ResolvedSmtpCredentials = {
  source: "admin" | "env"
  host: string
  port: number
  secureMode: SmtpSecureMode
  user: string
  pass: string
  fromEmail: string
  fromName: string
  defaultRecipient: string
}

export function cleanSmtpPassword(host: string, rawPass: string): string {
  const trimmed = rawPass.trim()
  if (host.toLowerCase().includes("gmail")) {
    return trimmed.replace(/\s+/g, "")
  }
  return trimmed
}

export function getEnvSmtpSnapshot(): {
  configured: boolean
  host: string
  port: number
  user: string
  pass: string
  fromEmail: string
  fromName: string
} {
  const user = (process.env.SMTP_USER || "").trim()
  const rawPass = (process.env.SMTP_PASS || "").trim()
  const pass = rawPass.replace(/\s+/g, "")
  let host = (process.env.SMTP_HOST || "").trim()
  if (!host && user.toLowerCase().endsWith("@gmail.com")) {
    host = "smtp.gmail.com"
  }
  const rawPort = (process.env.SMTP_PORT || "").trim()
  const port = rawPort ? Number(rawPort) : 465
  const fromEmail = (process.env.FROM_EMAIL || user).trim()
  const fromName = "Nexapath Technologies"
  const configured = Boolean(host && user && pass && Number.isFinite(port) && port > 0)

  return {
    configured,
    host,
    port: Number.isFinite(port) && port > 0 ? port : 465,
    user,
    pass,
    fromEmail,
    fromName,
  }
}

async function readStoredSmtpRecord(): Promise<StoredEncryptedSmtpRecord | null> {
  if (isSqlDatabaseConfigured()) {
    try {
      const rows = await dbQuery("SELECT value_json FROM cms_settings WHERE setting_key = ? LIMIT 1", [
        SQL_SMTP_SETTINGS_KEY,
      ])
      if (rows && rows.length > 0 && rows[0]?.value_json) {
        const parsed = JSON.parse(String(rows[0].value_json)) as Partial<StoredEncryptedSmtpRecord> | null
        if (parsed && typeof parsed.host === "string") {
          return {
            enabled: parsed.enabled !== false,
            host: parsed.host || "",
            port: Number(parsed.port) || 465,
            secureMode:
              parsed.secureMode === "ssl" ||
              parsed.secureMode === "tls" ||
              parsed.secureMode === "none"
                ? parsed.secureMode
                : "auto",
            user: String(parsed.user || ""),
            encryptedPass: String(parsed.encryptedPass || ""),
            fromEmail: String(parsed.fromEmail || ""),
            fromName: String(parsed.fromName || "Nexapath Technologies"),
            defaultRecipient: String(parsed.defaultRecipient || ""),
            updatedAt: String(parsed.updatedAt || ""),
          }
        }
      }
    } catch {
      // fall through cleanly
    }
    return null
  }

  try {
    const { data } = await dbGetCollection<Partial<StoredEncryptedSmtpRecord>>(COLLECTION_SMTP_KEY)
    if (data && typeof data.host === "string") {
      return {
        enabled: data.enabled !== false,
        host: data.host || "",
        port: Number(data.port) || 465,
        secureMode:
          data.secureMode === "ssl" ||
          data.secureMode === "tls" ||
          data.secureMode === "none"
            ? data.secureMode
            : "auto",
        user: String(data.user || ""),
        encryptedPass: String(data.encryptedPass || ""),
        fromEmail: String(data.fromEmail || ""),
        fromName: String(data.fromName || "Nexapath Technologies"),
        defaultRecipient: String(data.defaultRecipient || ""),
        updatedAt: String(data.updatedAt || ""),
      }
    }
  } catch {
    // ignore
  }
  return null
}

function decryptStoredPassword(encryptedPass: string): string {
  if (!encryptedPass) return ""
  const decoded = decryptJsonToken<{ p?: string }>(encryptedPass)
  return typeof decoded?.p === "string" ? decoded.p : ""
}

export async function getEffectiveSmtpCredentials(options?: {
  includeDisabledAdmin?: boolean
}): Promise<ResolvedSmtpCredentials | null> {
  const stored = await readStoredSmtpRecord()
  if (stored && (stored.enabled || options?.includeDisabledAdmin) && stored.host && stored.user) {
    const decryptedPass = decryptStoredPassword(stored.encryptedPass)
    const cleanedPass = cleanSmtpPassword(stored.host, decryptedPass)
    if (cleanedPass) {
      return {
        source: "admin",
        host: stored.host,
        port: stored.port,
        secureMode: stored.secureMode,
        user: stored.user,
        pass: cleanedPass,
        fromEmail: stored.fromEmail || stored.user,
        fromName: stored.fromName || "Nexapath Technologies",
        defaultRecipient: stored.defaultRecipient || "",
      }
    }
  }

  const envCfg = getEnvSmtpSnapshot()
  if (envCfg.configured) {
    return {
      source: "env",
      host: envCfg.host,
      port: envCfg.port,
      secureMode: "auto",
      user: envCfg.user,
      pass: envCfg.pass,
      fromEmail: envCfg.fromEmail,
      fromName: envCfg.fromName,
      defaultRecipient: stored?.defaultRecipient || "",
    }
  }

  return null
}

export async function getPublicSmtpConfigForAdmin(): Promise<PublicSmtpConfig> {
  const [stored, envCfg] = await Promise.all([
    readStoredSmtpRecord(),
    Promise.resolve(getEnvSmtpSnapshot()),
  ])

  const decryptedPass = stored?.encryptedPass ? decryptStoredPassword(stored.encryptedPass) : ""
  const adminHasCompleteCreds = Boolean(stored?.enabled && stored?.host && stored?.user && decryptedPass)

  const activeSource: "admin" | "env" | "none" = adminHasCompleteCreds
    ? "admin"
    : envCfg.configured
      ? "env"
      : "none"

  return {
    enabled: stored ? stored.enabled : false,
    host: stored?.host || envCfg.host || "smtp.gmail.com",
    port: stored?.port || envCfg.port || 465,
    secureMode: stored?.secureMode || "auto",
    user: stored?.user || envCfg.user || "",
    fromEmail: stored?.fromEmail || envCfg.fromEmail || "",
    fromName: stored?.fromName || "Nexapath Technologies",
    defaultRecipient: stored?.defaultRecipient || "",
    hasPassword: Boolean(decryptedPass),
    updatedAt: stored?.updatedAt || null,
    activeSource,
    envConfigured: envCfg.configured,
    envHost: envCfg.host,
    envUser: envCfg.user,
    envPort: envCfg.port,
  }
}

export async function saveAdminSmtpConfig(input: SmtpConfigInput): Promise<PublicSmtpConfig> {
  const parsed = smtpConfigInputSchema.parse(input)
  const existing = await readStoredSmtpRecord()
  const existingPlainPass = existing?.encryptedPass ? decryptStoredPassword(existing.encryptedPass) : ""

  const nextPlainPass = parsed.pass?.trim()
    ? cleanSmtpPassword(parsed.host, parsed.pass)
    : existingPlainPass

  if (parsed.enabled && !nextPlainPass) {
    throw new Error("SMTP password or App Password is required when enabling SMTP.")
  }

  const normalizedSecureMode =
    parsed.port === 587 && parsed.secureMode === "ssl"
      ? "tls"
      : parsed.port === 465 && parsed.secureMode === "tls"
        ? "ssl"
        : parsed.secureMode

  const nowIso = new Date().toISOString()
  const record: StoredEncryptedSmtpRecord = {
    enabled: parsed.enabled,
    host: parsed.host.replace(/^(?:smtps?|https?):\/\//i, "").trim(),
    port: parsed.port,
    secureMode: normalizedSecureMode,
    user: parsed.user,
    encryptedPass: nextPlainPass ? encryptJsonToken({ p: nextPlainPass }) : "",
    fromEmail: parsed.fromEmail || parsed.user,
    fromName: parsed.fromName || "Nexapath Technologies",
    defaultRecipient: parsed.defaultRecipient || "",
    updatedAt: nowIso,
  }

  if (isSqlDatabaseConfigured()) {
    await dbQuery(
      `INSERT INTO cms_settings (setting_key, value_json, updated_at) VALUES (?, ?, ?) ON CONFLICT(setting_key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`,
      [SQL_SMTP_SETTINGS_KEY, JSON.stringify(record), nowIso],
    )
  } else {
    await dbSetCollection(COLLECTION_SMTP_KEY, record, { strictExternal: true })
  }

  return getPublicSmtpConfigForAdmin()
}

export async function clearAdminSmtpConfig(): Promise<PublicSmtpConfig> {
  if (isSqlDatabaseConfigured()) {
    await dbQuery("DELETE FROM cms_settings WHERE setting_key = ?", [SQL_SMTP_SETTINGS_KEY])
  } else {
    await dbSetCollection(COLLECTION_SMTP_KEY, null, { strictExternal: true })
  }
  return getPublicSmtpConfigForAdmin()
}
