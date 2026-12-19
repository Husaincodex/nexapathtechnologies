import { createCipheriv, createDecipheriv, createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto"
import type { NextRequest } from "next/server"

export const ADMIN_COOKIE_NAME = "nexapath_admin_session"
export const ADMIN_USERS_SYNC_COOKIE = "nexapath_users_sync"
export const ADMIN_AUDIT_SYNC_COOKIE = "nexapath_audit_sync"
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 24 * 365 // Persistent 365-day session (no idle auto-logout)

export function getAdminSessionCookieOptions(maxAge = ADMIN_SESSION_TTL_SECONDS) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  }
}

let cachedSecretSource = ""
let cachedAesKey: Buffer | null = null

export function getRootAdminCredentials() {
  return {
    id: (process.env.ADMIN_ID || "nexapath").trim(),
    password: process.env.ADMIN_PASSWORD || "Nexapath@2026",
  }
}

function getSessionSecret() {
  return process.env.ADMIN_SESSION_SECRET || "nexapath-admin-hmac-secret-2026"
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8")
  const bufB = Buffer.from(b, "utf8")
  if (bufA.length !== bufB.length) return false
  return timingSafeEqual(bufA, bufB)
}

export function verifyAdminCredentials(id: string, password: string): boolean {
  const expected = getRootAdminCredentials()
  return safeEqual(id.trim(), expected.id) && safeEqual(password, expected.password)
}

export function createAdminSessionToken(adminId: string): string {
  const exp = Math.floor(Date.now() / 1000) + ADMIN_SESSION_TTL_SECONDS
  const payload = Buffer.from(JSON.stringify({ id: adminId, exp }), "utf8").toString("base64url")
  const sig = createHmac("sha256", getSessionSecret()).update(payload).digest("base64url")
  return `${payload}.${sig}`
}

export function verifyAdminSessionToken(token: string | undefined): { id: string; exp: number } | null {
  if (!token) return null
  const parts = token.split(".")
  if (parts.length !== 2) return null

  const [payload, sig] = parts
  const expectedSig = createHmac("sha256", getSessionSecret()).update(payload).digest("base64url")
  if (!safeEqual(sig, expectedSig)) return null

  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      id?: string
      exp?: number
    }
    if (!decoded.id || typeof decoded.exp !== "number") return null
    if (decoded.exp <= Math.floor(Date.now() / 1000)) return null
    return { id: decoded.id, exp: decoded.exp }
  } catch {
    return null
  }
}

export function getAdminSessionFromRequest(request: NextRequest): { id: string; exp: number } | null {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value
  return verifyAdminSessionToken(token)
}

function getEncryptionKey(): Buffer {
  const secret = getSessionSecret()
  if (cachedAesKey && cachedSecretSource === secret) {
    return cachedAesKey
  }
  cachedSecretSource = secret
  cachedAesKey = scryptSync(secret, "nexapath-admin-sync-v1", 32)
  return cachedAesKey
}

export function encryptJsonToken(payload: unknown): string {
  const iv = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv)
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(payload), "utf8"), cipher.final()])
  const tag = cipher.getAuthTag()
  return `${iv.toString("base64url")}.${tag.toString("base64url")}.${encrypted.toString("base64url")}`
}

export function decryptJsonToken<T>(token: string | undefined): T | null {
  if (!token) return null
  const parts = token.split(".")
  if (parts.length !== 3) return null

  try {
    const iv = Buffer.from(parts[0], "base64url")
    const tag = Buffer.from(parts[1], "base64url")
    const data = Buffer.from(parts[2], "base64url")
    const decipher = createDecipheriv("aes-256-gcm", getEncryptionKey(), iv)
    decipher.setAuthTag(tag)
    const decrypted = Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8")
    return JSON.parse(decrypted) as T
  } catch {
    return null
  }
}
