import { randomBytes, scryptSync, timingSafeEqual } from "crypto"
import { promises as fs } from "fs"
import path from "path"
import { deflateRawSync, inflateRawSync } from "zlib"
import type { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import {
  ADMIN_AUDIT_SYNC_COOKIE,
  ADMIN_USERS_SYNC_COOKIE,
  decryptJsonToken,
  encryptJsonToken,
  getAdminSessionFromRequest,
  getRootAdminCredentials,
  verifyAdminCredentials,
} from "@/lib/admin-auth"
import {
  dbBatch,
  dbGetCollection,
  dbQuery,
  dbSetCollection,
  getDatabaseStatus,
  isSqlDatabaseConfigured,
} from "@/lib/db"
import {
  ADMIN_PERMISSION_META,
  adminPermissionsSchema,
  adminRoleSchema,
  ROLE_DEFAULT_PERMISSIONS,
  type AdminAccessLog,
  type AdminChangeAction,
  type AdminChangeLog,
  type AdminChangeSection,
  type AdminPermissions,
  type AdminRole,
  type PublicAdminUser,
} from "@/lib/admin-users-types"
import type { CmsData } from "@/lib/cms-types"

const LEGACY_USERS_PATH = path.join(process.cwd(), "data", "admin-users.json")
const AUDIT_SEED_PATH = path.join(process.cwd(), "data", "admin-audit.json")
const MAX_ACCESS_LOGS = 2000
const MAX_CHANGE_LOGS = 2000
const MAX_DELETED_TOMBSTONES = 100
const PERMISSION_BIT_ORDER = [
  "projects",
  "jobs",
  "team",
  "testimonials",
  "aiChat",
  "socialLinks",
  "status",
  "inquiries",
  "publish",
  "users",
] as const

export type AdminUsersStorageMode = "db" | "kv" | "repo" | "tmp"

const storedUserSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  role: adminRoleSchema,
  active: z.boolean().default(true),
  isRoot: z.boolean().optional(),
  passwordHash: z.string().optional(),
  permissions: adminPermissionsSchema,
  loginCount: z.number().int().min(0).default(0),
  lastLoginAt: z.string().nullable().default(null),
  lastLoginLocation: z.string().nullable().default(null),
  lastLoginIp: z.string().nullable().default(null),
  lastLoginDevice: z.string().nullable().default(null),
  createdAt: z.string(),
})

const accessLogSchema = z.object({
  id: z.string().min(1),
  userId: z.string(),
  userName: z.string(),
  role: z.string(),
  status: z.enum(["success", "failed", "blocked"]),
  timestamp: z.string(),
  ip: z.string(),
  location: z.string(),
  device: z.string(),
  browser: z.string(),
  os: z.string(),
  reason: z.string().optional(),
})

const changeLogSchema = z.object({
  id: z.string().min(1),
  userId: z.string(),
  userName: z.string(),
  role: z.string(),
  action: z.enum(["create", "update", "delete", "publish", "reset"]),
  section: z.enum([
    "Projects",
    "Jobs / Careers",
    "About Us Team",
    "Testimonials",
    "AI Chat",
    "Social Media",
    "World Clocks",
    "Inquiries",
    "Site Publish",
    "Users & Permissions",
  ]),
  summary: z.string(),
  details: z.string().optional(),
  timestamp: z.string(),
  ip: z.string(),
  location: z.string(),
  device: z.string(),
})

const deletedUserTombstoneSchema = z.object({
  id: z.string().min(1),
  deletedAt: z.number().int().min(0),
})

const adminUsersStoreSchema = z.object({
  updatedAt: z.number().optional().default(0),
  users: z.array(storedUserSchema).default([]),
  deletedUsers: z.array(deletedUserTombstoneSchema).default([]),
  accessLogs: z.array(accessLogSchema).default([]),
  changeLogs: z.array(changeLogSchema).default([]),
})

type StoredAdminUser = z.infer<typeof storedUserSchema>
type DeletedUserTombstone = z.infer<typeof deletedUserTombstoneSchema>
type AdminUsersStore = z.infer<typeof adminUsersStoreSchema>

function encodeCompactHash(passwordHash?: string): string {
  if (!passwordHash) return ""
  const match = /^([0-9a-f]{32}):([0-9a-f]{128})$/i.exec(passwordHash)
  if (!match) return passwordHash
  return `b:${Buffer.from(match[1], "hex").toString("base64url")}:${Buffer.from(match[2], "hex").toString("base64url")}`
}

function decodeCompactHash(raw: string | undefined): string | undefined {
  if (!raw) return undefined
  if (!raw.startsWith("b:")) return raw
  const parts = raw.split(":")
  if (parts.length !== 3) return raw
  try {
    const salt = Buffer.from(parts[1], "base64url").toString("hex")
    const hash = Buffer.from(parts[2], "base64url").toString("hex")
    return salt && hash ? `${salt}:${hash}` : raw
  } catch {
    return raw
  }
}

function encodePermMask(permissions: AdminPermissions): number {
  let mask = 0
  PERMISSION_BIT_ORDER.forEach((key, idx) => {
    if (permissions[key]) mask |= 1 << idx
  })
  return mask
}

function decodePermMask(mask: number): AdminPermissions {
  const out = { ...ROLE_DEFAULT_PERMISSIONS["Viewer"] }
  PERMISSION_BIT_ORDER.forEach((key, idx) => {
    out[key] = Boolean(mask & (1 << idx))
  })
  return out
}

function normalizeDeletedUsers(tombstones: DeletedUserTombstone[] = []): DeletedUserTombstone[] {
  const map = new Map<string, DeletedUserTombstone>()
  for (const entry of tombstones) {
    const id = entry.id.trim()
    if (!id) continue
    const key = id.toLowerCase()
    const deletedAt = Number.isFinite(entry.deletedAt) ? Math.max(0, Math.floor(entry.deletedAt)) : 0
    const prev = map.get(key)
    if (!prev || deletedAt >= prev.deletedAt) {
      map.set(key, { id, deletedAt })
    }
  }
  return Array.from(map.values())
    .sort((a, b) => b.deletedAt - a.deletedAt)
    .slice(0, MAX_DELETED_TOMBSTONES)
}

function mergeDeletedUsers(
  a: DeletedUserTombstone[] = [],
  b: DeletedUserTombstone[] = [],
): DeletedUserTombstone[] {
  return normalizeDeletedUsers([...a, ...b])
}

function applyDeletedTombstones(
  users: StoredAdminUser[],
  tombstones: DeletedUserTombstone[] = [],
): { users: StoredAdminUser[]; removedCount: number } {
  const tombstoneMap = new Map<string, number>()
  for (const t of normalizeDeletedUsers(tombstones)) {
    tombstoneMap.set(t.id.toLowerCase(), t.deletedAt)
  }
  const seenIds = new Set<string>()
  const filtered: StoredAdminUser[] = []
  for (const u of users) {
    const key = u.id.trim().toLowerCase()
    if (!key || seenIds.has(key)) continue
    if (!u.isRoot) {
      const deletedAt = tombstoneMap.get(key)
      if (deletedAt !== undefined) {
        const createdAtMs = Date.parse(u.createdAt)
        if (!Number.isFinite(createdAtMs) || createdAtMs <= deletedAt) {
          continue
        }
      }
    }
    seenIds.add(key)
    filtered.push(u)
  }
  return { users: filtered, removedCount: users.length - filtered.length }
}

function toPublicUser(user: StoredAdminUser): PublicAdminUser {
  return {
    id: user.id,
    name: user.name,
    role: user.role,
    active: user.active,
    isRoot: user.isRoot,
    permissions: user.permissions,
    loginCount: user.loginCount,
    lastLoginAt: user.lastLoginAt,
    lastLoginLocation: user.lastLoginLocation,
    lastLoginIp: user.lastLoginIp,
    lastLoginDevice: user.lastLoginDevice,
    createdAt: user.createdAt,
  }
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex")
  const derived = scryptSync(password, salt, 64).toString("hex")
  return `${salt}:${derived}`
}

export function verifyPassword(password: string, storedHash?: string): boolean {
  if (!storedHash) return false
  const parts = storedHash.split(":")
  if (parts.length !== 2) return false
  const [salt, keyHex] = parts
  if (!salt || !keyHex) return false

  try {
    const keyBuf = Buffer.from(keyHex, "hex")
    const derivedBuf = scryptSync(password, salt, 64)
    if (keyBuf.length !== derivedBuf.length) return false
    return timingSafeEqual(keyBuf, derivedBuf)
  } catch {
    return false
  }
}

function ensureRootUser(store: AdminUsersStore): AdminUsersStore {
  const root = getRootAdminCredentials()
  const deletedUsers = normalizeDeletedUsers(store.deletedUsers || [])
  const { users: prunedUsers } = applyDeletedTombstones(store.users, deletedUsers)
  const existingIdx = prunedUsers.findIndex((u) => u.isRoot || u.id.toLowerCase() === root.id.toLowerCase())
  const fullPermissions = { ...ROLE_DEFAULT_PERMISSIONS["Super Admin"] }

  if (existingIdx >= 0) {
    const existing = prunedUsers[existingIdx]
    const updatedRoot: StoredAdminUser = {
      ...existing,
      id: root.id,
      isRoot: true,
      active: true,
      role: "Super Admin",
      permissions: fullPermissions,
    }
    const users = [...prunedUsers]
    users[existingIdx] = updatedRoot
    return { ...store, deletedUsers, users }
  }

  const rootUser: StoredAdminUser = {
    id: root.id,
    name: "Primary Administrator",
    role: "Super Admin",
    active: true,
    isRoot: true,
    permissions: fullPermissions,
    loginCount: 0,
    lastLoginAt: null,
    lastLoginLocation: null,
    lastLoginIp: null,
    lastLoginDevice: null,
    createdAt: new Date().toISOString(),
  }
  return { ...store, deletedUsers, users: [rootUser, ...prunedUsers] }
}

const adminAuditSeedSchema = z.object({
  updatedAt: z.number().optional().default(0),
  accessLogs: z.array(accessLogSchema).default([]),
  changeLogs: z.array(changeLogSchema).default([]),
})

type AdminAuditSeed = z.infer<typeof adminAuditSeedSchema>

function mergeLogsById<T extends { id: string; timestamp: string }>(
  limit: number,
  ...lists: Array<T[] | undefined>
): T[] {
  const byId = new Map<string, T>()
  for (const list of lists) {
    if (!Array.isArray(list)) continue
    for (const item of list) {
      if (!item?.id) continue
      if (!byId.has(item.id)) {
        byId.set(item.id, item)
      }
    }
  }
  return Array.from(byId.values())
    .sort((a, b) => {
      const ta = Date.parse(a.timestamp)
      const tb = Date.parse(b.timestamp)
      if (Number.isFinite(ta) && Number.isFinite(tb) && tb !== ta) return tb - ta
      return b.timestamp.localeCompare(a.timestamp)
    })
    .slice(0, limit)
}

async function readLegacyUsersFile(): Promise<AdminUsersStore | null> {
  try {
    const raw = await fs.readFile(LEGACY_USERS_PATH, "utf8")
    const parsed = adminUsersStoreSchema.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
}

async function readAuditSeedFile(): Promise<AdminAuditSeed> {
  try {
    const raw = await fs.readFile(AUDIT_SEED_PATH, "utf8")
    const parsed = adminAuditSeedSchema.safeParse(JSON.parse(raw))
    if (parsed.success) return parsed.data
  } catch {
    // ignore missing or unreadable seed file
  }
  return { updatedAt: 0, accessLogs: [], changeLogs: [] }
}

function parseSqlJsonObject<T>(raw: unknown, fallback: T): T {
  if (raw && typeof raw === "object" && !Array.isArray(raw)) return raw as T
  if (typeof raw !== "string" || !raw.trim()) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

async function writeAdminStoreToSql(
  store: AdminUsersStore,
  options?: { seedAllLogs?: boolean },
): Promise<void> {
  const now = new Date().toISOString()
  const activeUsers = store.users.length > 0 ? store.users : ensureRootUser(store).users
  const deletedUsers = normalizeDeletedUsers(store.deletedUsers || [])
  const storeUpdatedAt = String(store.updatedAt || Date.now())

  const statements: Array<{ sql: string; params?: Array<string | number | boolean | null> }> = [
    {
      sql: `DELETE FROM admin_users WHERE LOWER(id) NOT IN (${activeUsers.map(() => "?").join(", ")})`,
      params: activeUsers.map((u) => u.id.toLowerCase()),
    },
  ]

  for (const u of activeUsers) {
    statements.push({
      sql: `INSERT INTO admin_users (id, name, role, active, is_root, password_hash, permissions_json, login_count, last_login_at, last_login_location, last_login_ip, last_login_device, created_at, updated_at)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
ON CONFLICT(id) DO UPDATE SET
  name = excluded.name,
  role = excluded.role,
  active = excluded.active,
  is_root = excluded.is_root,
  password_hash = excluded.password_hash,
  permissions_json = excluded.permissions_json,
  login_count = excluded.login_count,
  last_login_at = excluded.last_login_at,
  last_login_location = excluded.last_login_location,
  last_login_ip = excluded.last_login_ip,
  last_login_device = excluded.last_login_device,
  created_at = excluded.created_at,
  updated_at = excluded.updated_at`,
      params: [
        u.id,
        u.name,
        u.role,
        u.active ? 1 : 0,
        u.isRoot ? 1 : 0,
        u.passwordHash || null,
        JSON.stringify(u.permissions),
        u.loginCount || 0,
        u.lastLoginAt || null,
        u.lastLoginLocation || null,
        u.lastLoginIp || null,
        u.lastLoginDevice || null,
        u.createdAt,
        storeUpdatedAt,
      ],
    })
  }

  statements.push(
    {
      sql: `INSERT INTO db_meta (meta_key, meta_value, updated_at) VALUES (?, ?, ?) ON CONFLICT(meta_key) DO UPDATE SET meta_value = excluded.meta_value, updated_at = excluded.updated_at`,
      params: ["admin_deleted_users", JSON.stringify(deletedUsers), now],
    },
    {
      sql: `INSERT INTO db_meta (meta_key, meta_value, updated_at) VALUES (?, ?, ?) ON CONFLICT(meta_key) DO UPDATE SET meta_value = excluded.meta_value, updated_at = excluded.updated_at`,
      params: ["admin_updated_at", storeUpdatedAt, now],
    },
    {
      sql: `INSERT INTO db_meta (meta_key, meta_value, updated_at) VALUES (?, ?, ?) ON CONFLICT(meta_key) DO UPDATE SET meta_value = excluded.meta_value, updated_at = excluded.updated_at`,
      params: ["admin_seeded", "1", now],
    },
  )

  // Permanently append/retain login history in SQL (never DELETE historical login rows)
  const accessLimit = options?.seedAllLogs ? MAX_ACCESS_LOGS : 100
  const accessSlice = store.accessLogs.slice(0, accessLimit)
  for (let start = 0; start < accessSlice.length; start += 50) {
    const chunk = accessSlice.slice(start, start + 50)
    const placeholders = chunk.map(() => "(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").join(", ")
    const params: Array<string | number | null> = []
    chunk.forEach((log, idx) => {
      params.push(
        log.id,
        start + idx,
        log.userId,
        log.userName,
        log.role,
        log.status,
        log.timestamp,
        log.ip,
        log.location,
        log.device,
        log.browser,
        log.os,
        log.reason || null,
      )
    })
    statements.push({
      sql: `INSERT INTO admin_access_logs (id, sort_order, user_id, user_name, role, status, timestamp, ip, location, device, browser, os, reason) VALUES ${placeholders} ON CONFLICT(id) DO NOTHING`,
      params,
    })
  }

  // Permanently append/retain admin change audit history in SQL
  const changeLimit = options?.seedAllLogs ? MAX_CHANGE_LOGS : 100
  const changeSlice = (store.changeLogs || []).slice(0, changeLimit)
  for (let start = 0; start < changeSlice.length; start += 50) {
    const chunk = changeSlice.slice(start, start + 50)
    const placeholders = chunk.map(() => "(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").join(", ")
    const params: Array<string | number | null> = []
    chunk.forEach((chg, idx) => {
      params.push(
        chg.id,
        start + idx,
        chg.userId,
        chg.userName,
        chg.role,
        chg.action,
        chg.section,
        chg.summary,
        chg.details || null,
        chg.timestamp,
        chg.ip,
        chg.location,
        chg.device,
      )
    })
    statements.push({
      sql: `INSERT INTO admin_change_logs (id, sort_order, user_id, user_name, role, action, section, summary, details, timestamp, ip, location, device) VALUES ${placeholders} ON CONFLICT(id) DO NOTHING`,
      params,
    })
  }

  await dbBatch(statements)
}

async function readAdminStoreFromSql(): Promise<AdminUsersStore> {
  const [metaRows, auditSeed] = await Promise.all([
    dbQuery(
      "SELECT meta_key, meta_value FROM db_meta WHERE meta_key IN (?, ?, ?)",
      ["admin_seeded", "admin_deleted_users", "admin_updated_at"],
    ),
    readAuditSeedFile(),
  ])
  const metaMap = new Map(
    (metaRows || []).map((r) => [String(r.meta_key || ""), String(r.meta_value || "")]),
  )

  if (metaMap.get("admin_seeded") !== "1") {
    const legacy = await readLegacyUsersFile()
    const base = legacy || { updatedAt: Date.now(), users: [], deletedUsers: [], accessLogs: [], changeLogs: [] }
    const seed = ensureRootUser({
      ...base,
      accessLogs: mergeLogsById(MAX_ACCESS_LOGS, base.accessLogs, auditSeed.accessLogs),
      changeLogs: mergeLogsById(MAX_CHANGE_LOGS, base.changeLogs, auditSeed.changeLogs),
    })
    await writeAdminStoreToSql(seed, { seedAllLogs: true })
    return seed
  }

  let parsedDeleted: DeletedUserTombstone[] = []
  const rawDeletedMeta = metaMap.get("admin_deleted_users")
  if (rawDeletedMeta) {
    try {
      const checkDeleted = z.array(deletedUserTombstoneSchema).safeParse(JSON.parse(rawDeletedMeta))
      if (checkDeleted.success) parsedDeleted = normalizeDeletedUsers(checkDeleted.data)
    } catch {
      parsedDeleted = []
    }
  }

  const [userRows, accessRows, changeRows] = await Promise.all([
    dbQuery("SELECT * FROM admin_users"),
    dbQuery("SELECT * FROM admin_access_logs ORDER BY timestamp DESC, sort_order ASC"),
    dbQuery("SELECT * FROM admin_change_logs ORDER BY timestamp DESC, sort_order ASC"),
  ])

  const parsedUsers = z
    .array(storedUserSchema)
    .safeParse(
      (userRows || []).map((r) => ({
        id: String(r.id || ""),
        name: String(r.name || "Admin"),
        role: String(r.role || "Editor"),
        active: Boolean(Number(r.active ?? 1)),
        isRoot: Boolean(Number(r.is_root ?? 0)),
        ...(r.password_hash ? { passwordHash: String(r.password_hash) } : {}),
        permissions: parseSqlJsonObject(
          r.permissions_json,
          ROLE_DEFAULT_PERMISSIONS["Viewer"],
        ),
        loginCount: Number(r.login_count || 0),
        lastLoginAt: r.last_login_at ? String(r.last_login_at) : null,
        lastLoginLocation: r.last_login_location ? String(r.last_login_location) : null,
        lastLoginIp: r.last_login_ip ? String(r.last_login_ip) : null,
        lastLoginDevice: r.last_login_device ? String(r.last_login_device) : null,
        createdAt: String(r.created_at || new Date().toISOString()),
      })),
    )

  const parsedAccess = z
    .array(accessLogSchema)
    .safeParse(
      (accessRows || []).map((r) => ({
        id: String(r.id || ""),
        userId: String(r.user_id || ""),
        userName: String(r.user_name || ""),
        role: String(r.role || ""),
        status: String(r.status || "failed"),
        timestamp: String(r.timestamp || ""),
        ip: String(r.ip || ""),
        location: String(r.location || ""),
        device: String(r.device || ""),
        browser: String(r.browser || ""),
        os: String(r.os || ""),
        ...(r.reason ? { reason: String(r.reason) } : {}),
      })),
    )

  const parsedChanges = z
    .array(changeLogSchema)
    .safeParse(
      (changeRows || []).map((r) => ({
        id: String(r.id || ""),
        userId: String(r.user_id || ""),
        userName: String(r.user_name || ""),
        role: String(r.role || ""),
        action: String(r.action || "update"),
        section: String(r.section || "Site Publish"),
        summary: String(r.summary || ""),
        ...(r.details ? { details: String(r.details) } : {}),
        timestamp: String(r.timestamp || ""),
        ip: String(r.ip || ""),
        location: String(r.location || ""),
        device: String(r.device || ""),
      })),
    )

  const maxUpdatedAt = (userRows || []).reduce(
    (max, r) => Math.max(max, Number(r.updated_at || 0)),
    Number(metaMap.get("admin_updated_at") || 0) || 0,
  )

  return ensureRootUser({
    updatedAt: maxUpdatedAt || Date.now(),
    users: parsedUsers.success ? parsedUsers.data : [],
    deletedUsers: parsedDeleted,
    accessLogs: mergeLogsById(
      MAX_ACCESS_LOGS,
      parsedAccess.success ? parsedAccess.data : [],
      auditSeed.accessLogs,
    ),
    changeLogs: mergeLogsById(
      MAX_CHANGE_LOGS,
      parsedChanges.success ? parsedChanges.data : [],
      auditSeed.changeLogs,
    ),
  })
}

type DecodedSyncPayload = {
  updatedAt: number
  users: StoredAdminUser[]
  deletedUsers: DeletedUserTombstone[]
}

const compactSyncTupleSchema = z.tuple([
  z.string().min(1),
  z.string().min(1),
  adminRoleSchema,
  z.number().int(),
  z.number().int(),
  z.string(),
  z.number().int(),
  z.number().int().min(0),
  z.string(),
  z.string(),
])

const compactSyncInnerSchema = z.object({
  v: z.literal(2),
  u: z.number(),
  d: z.array(z.tuple([z.string().min(1), z.number().int().min(0)])).default([]),
  r: z.array(compactSyncTupleSchema).default([]),
})

function decodeSyncCookiePayload(rawSyncCookie: string | undefined): DecodedSyncPayload | null {
  if (!rawSyncCookie) return null
  const outer = decryptJsonToken<Record<string, unknown>>(rawSyncCookie)
  if (!outer || typeof outer !== "object") return null

  // New compact compressed format (v: 2)
  if (outer.v === 2 && typeof outer.z === "string") {
    try {
      const jsonStr = inflateRawSync(Buffer.from(outer.z, "base64url")).toString("utf8")
      const innerParsed = compactSyncInnerSchema.safeParse(JSON.parse(jsonStr))
      if (!innerParsed.success) return null
      const { u: updatedAt, d: deletedTuples, r: rows } = innerParsed.data
      const users: StoredAdminUser[] = rows.map((row) => ({
        id: row[0],
        name: row[1],
        role: row[2],
        active: Boolean(row[3]),
        ...(row[4] ? { isRoot: true } : {}),
        ...(row[5] ? { passwordHash: decodeCompactHash(row[5]) } : {}),
        permissions: decodePermMask(row[6]),
        loginCount: row[7],
        lastLoginAt: row[8] || null,
        lastLoginLocation: null,
        lastLoginIp: null,
        lastLoginDevice: null,
        createdAt: row[9],
      }))
      const deletedUsers = normalizeDeletedUsers(
        deletedTuples.map(([id, deletedAt]) => ({ id, deletedAt })),
      )
      return { updatedAt, users, deletedUsers }
    } catch {
      return null
    }
  }

  // Legacy uncompressed sync format fallback
  if (Array.isArray(outer.users)) {
    const parsedUsers = z.array(storedUserSchema).safeParse(outer.users)
    if (!parsedUsers.success) return null
    const parsedDeleted = z.array(deletedUserTombstoneSchema).safeParse(outer.deletedUsers || [])
    return {
      updatedAt: typeof outer.updatedAt === "number" ? outer.updatedAt : 0,
      users: parsedUsers.data,
      deletedUsers: parsedDeleted.success ? normalizeDeletedUsers(parsedDeleted.data) : [],
    }
  }

  return null
}

const compactAccessTupleSchema = z.tuple([
  z.string().min(1),
  z.string(),
  z.string(),
  z.string(),
  z.number().int().min(0).max(2),
  z.string(),
  z.string(),
  z.string(),
  z.string(),
  z.string(),
])

const compactChangeTupleSchema = z.tuple([
  z.string().min(1),
  z.string(),
  z.string(),
  z.string(),
  z.string(),
  z.string(),
  z.string(),
  z.string(),
  z.string(),
  z.string(),
  z.string(),
  z.string(),
])

const compactAuditInnerSchema = z.object({
  v: z.literal(1),
  a: z.array(compactAccessTupleSchema).default([]),
  c: z.array(compactChangeTupleSchema).default([]),
})

const ACCESS_STATUS_LIST: AdminAccessLog["status"][] = ["success", "failed", "blocked"]

function decodeAuditSyncCookiePayload(
  rawCookie: string | undefined,
): { accessLogs: AdminAccessLog[]; changeLogs: AdminChangeLog[] } | null {
  if (!rawCookie) return null
  const outer = decryptJsonToken<Record<string, unknown>>(rawCookie)
  if (!outer || outer.v !== 1 || typeof outer.z !== "string") return null
  try {
    const jsonStr = inflateRawSync(Buffer.from(outer.z, "base64url")).toString("utf8")
    const parsed = compactAuditInnerSchema.safeParse(JSON.parse(jsonStr))
    if (!parsed.success) return null
    const accessLogs: AdminAccessLog[] = parsed.data.a.map((row) => {
      const devParts = row[8].split(" on ")
      return {
        id: row[0],
        userId: row[1],
        userName: row[2],
        role: row[3],
        status: ACCESS_STATUS_LIST[row[4]] || "failed",
        timestamp: row[5],
        ip: row[6],
        location: row[7],
        device: row[8],
        browser: devParts[0] || "Browser",
        os: devParts[1] || "Unknown OS",
        ...(row[9] ? { reason: row[9] } : {}),
      }
    })
    const changeLogs = z
      .array(changeLogSchema)
      .safeParse(
        parsed.data.c.map((row) => ({
          id: row[0],
          userId: row[1],
          userName: row[2],
          role: row[3],
          action: row[4],
          section: row[5],
          summary: row[6],
          ...(row[7] ? { details: row[7] } : {}),
          timestamp: row[8],
          ip: row[9],
          location: row[10],
          device: row[11],
        })),
      )
    return {
      accessLogs,
      changeLogs: changeLogs.success ? changeLogs.data : [],
    }
  } catch {
    return null
  }
}

async function getStore(
  request?: NextRequest,
): Promise<{ store: AdminUsersStore; storage: AdminUsersStorageMode }> {
  if (isSqlDatabaseConfigured()) {
    try {
      const store = await readAdminStoreFromSql()
      return { store, storage: "db" }
    } catch (err) {
      console.error("[nexapath-admin] Failed to read from SQL database:", err)
      // fall through cleanly to secondary collection store
    }
  }

  let baseStore: AdminUsersStore | null = null
  const [{ data: storedCollection, engine }, auditSeed] = await Promise.all([
    dbGetCollection<unknown>("admin-users"),
    readAuditSeedFile(),
  ])
  const isPersistentCollection = engine === "upstash-kv" || engine === "netlify-blobs"
  const storage: AdminUsersStorageMode =
    isPersistentCollection ? "kv" : engine === "node-fs" ? "repo" : "tmp"

  if (storedCollection) {
    const parsed = adminUsersStoreSchema.safeParse(storedCollection)
    if (parsed.success) {
      baseStore = ensureRootUser(parsed.data)
    }
  }

  if (!baseStore) {
    const legacy = await readLegacyUsersFile()
    baseStore = ensureRootUser(
      legacy || { updatedAt: 0, users: [], deletedUsers: [], accessLogs: [], changeLogs: [] },
    )
    if (isPersistentCollection || engine === "node-fs") {
      await dbSetCollection("admin-users", baseStore).catch(() => {})
    }
  }

  // Always preserve committed repository audit seed history alongside active store logs
  const seedMergedAccess = mergeLogsById(MAX_ACCESS_LOGS, baseStore.accessLogs, auditSeed.accessLogs)
  const seedMergedChanges = mergeLogsById(MAX_CHANGE_LOGS, baseStore.changeLogs, auditSeed.changeLogs)
  const seedAddedLogs =
    seedMergedAccess.length !== baseStore.accessLogs.length ||
    seedMergedChanges.length !== (baseStore.changeLogs || []).length

  if (seedAddedLogs) {
    baseStore = {
      ...baseStore,
      accessLogs: seedMergedAccess,
      changeLogs: seedMergedChanges,
    }
  }

  // Cross-lambda sync fallback ONLY when no external persistent DB is configured
  if (!getDatabaseStatus().hasExternalDb) {
    const parsedCookie = decodeSyncCookiePayload(request?.cookies.get(ADMIN_USERS_SYNC_COOKIE)?.value)
    const parsedAuditCookie = decodeAuditSyncCookiePayload(
      request?.cookies.get(ADMIN_AUDIT_SYNC_COOKIE)?.value,
    )

    const mergedAccessLogs = mergeLogsById(
      MAX_ACCESS_LOGS,
      baseStore.accessLogs,
      parsedAuditCookie?.accessLogs,
    )
    const mergedChangeLogs = mergeLogsById(
      MAX_CHANGE_LOGS,
      baseStore.changeLogs,
      parsedAuditCookie?.changeLogs,
    )
    const auditLogsChanged =
      mergedAccessLogs.length !== baseStore.accessLogs.length ||
      mergedChangeLogs.length !== (baseStore.changeLogs || []).length

    if (parsedCookie || auditLogsChanged) {
      const cookieTime = parsedCookie?.updatedAt || 0
      const baseTime = baseStore.updatedAt || 0
      const mergedDeleted = mergeDeletedUsers(
        baseStore.deletedUsers || [],
        parsedCookie?.deletedUsers || [],
      )
      const useCookieUsers =
        Boolean(parsedCookie) &&
        (cookieTime > baseTime ||
          (baseTime === 0 && (parsedCookie?.users.length || 0) > baseStore.users.length))

      const baseMap = new Map(baseStore.users.map((u) => [u.id.toLowerCase(), u]))
      const sourceUsers =
        useCookieUsers && parsedCookie
          ? parsedCookie.users.map((u) => {
              const prev = baseMap.get(u.id.toLowerCase())
              return {
                ...u,
                passwordHash: u.passwordHash || prev?.passwordHash,
                lastLoginLocation: u.lastLoginLocation ?? prev?.lastLoginLocation ?? null,
                lastLoginIp: u.lastLoginIp ?? prev?.lastLoginIp ?? null,
                lastLoginDevice: u.lastLoginDevice ?? prev?.lastLoginDevice ?? null,
              }
            })
          : baseStore.users

      const { users: prunedUsers, removedCount } = applyDeletedTombstones(sourceUsers, mergedDeleted)
      const prevDeleted = baseStore.deletedUsers || []
      const deletedChanged =
        mergedDeleted.length !== prevDeleted.length ||
        mergedDeleted.some((t, idx) => {
          const prev = prevDeleted[idx]
          return !prev || prev.id !== t.id || prev.deletedAt !== t.deletedAt
        })

      if (useCookieUsers || removedCount > 0 || deletedChanged || auditLogsChanged || seedAddedLogs) {
        const merged = ensureRootUser({
          ...baseStore,
          updatedAt: Math.max(baseTime, cookieTime) || Date.now(),
          users: prunedUsers,
          deletedUsers: mergedDeleted,
          accessLogs: mergedAccessLogs,
          changeLogs: mergedChangeLogs,
        })
        await dbSetCollection("admin-users", merged).catch(() => {})
        return { store: merged, storage }
      }
    }
  }

  return { store: baseStore, storage }
}

async function saveStore(
  store: AdminUsersStore,
  options?: { strictPersistence?: boolean },
): Promise<{ storage: AdminUsersStorageMode; store: AdminUsersStore }> {
  const strict = options?.strictPersistence !== false
  const normalized = ensureRootUser({
    updatedAt: store.updatedAt || Date.now(),
    users: store.users,
    deletedUsers: normalizeDeletedUsers(store.deletedUsers || []),
    accessLogs: store.accessLogs.slice(0, MAX_ACCESS_LOGS),
    changeLogs: (store.changeLogs || []).slice(0, MAX_CHANGE_LOGS),
  })

  if (isSqlDatabaseConfigured()) {
    try {
      await writeAdminStoreToSql(normalized)
      return { storage: "db", store: normalized }
    } catch (err) {
      if (strict) {
        throw new Error(
          err instanceof Error
            ? `Failed to save admin user update to SQL database: ${err.message}`
            : "Failed to save admin user update to SQL database.",
        )
      }
      // non-blocking log writes can fall through cleanly
    }
  }

  const engine = await dbSetCollection("admin-users", normalized, { strictExternal: strict })
  const storage: AdminUsersStorageMode =
    engine === "upstash-kv" || engine === "netlify-blobs" ? "kv" : engine === "node-fs" ? "repo" : "tmp"
  return { storage, store: normalized }
}

function buildCompactSyncToken(syncStore: AdminUsersStore, maxTombstones: number, includeLoginTime: boolean): string {
  const payload = {
    v: 2 as const,
    u: syncStore.updatedAt || Date.now(),
    d: normalizeDeletedUsers(syncStore.deletedUsers || [])
      .slice(0, maxTombstones)
      .map((t) => [t.id, t.deletedAt] as const),
    r: syncStore.users.map(
      (u) =>
        [
          u.id,
          u.name,
          u.role,
          u.active ? 1 : 0,
          u.isRoot ? 1 : 0,
          encodeCompactHash(u.passwordHash),
          encodePermMask(u.permissions),
          u.loginCount || 0,
          includeLoginTime ? u.lastLoginAt || "" : "",
          u.createdAt,
        ] as const,
    ),
  }
  const compressed = deflateRawSync(Buffer.from(JSON.stringify(payload), "utf8")).toString("base64url")
  return encryptJsonToken({ v: 2, z: compressed })
}

function buildCompactAuditToken(
  syncStore: AdminUsersStore,
  maxAccess: number,
  maxChanges: number,
): string {
  const payload = {
    v: 1 as const,
    a: (syncStore.accessLogs || []).slice(0, maxAccess).map((log) => {
      const idx = ACCESS_STATUS_LIST.indexOf(log.status)
      return [
        log.id,
        log.userId,
        log.userName,
        log.role,
        idx >= 0 ? idx : 1,
        log.timestamp,
        log.ip,
        log.location,
        log.device,
        log.reason || "",
      ] as const
    }),
    c: (syncStore.changeLogs || []).slice(0, maxChanges).map((chg) => [
      chg.id,
      chg.userId,
      chg.userName,
      chg.role,
      chg.action,
      chg.section,
      chg.summary,
      chg.details || "",
      chg.timestamp,
      chg.ip,
      chg.location,
      chg.device,
    ] as const),
  }
  const compressed = deflateRawSync(Buffer.from(JSON.stringify(payload), "utf8")).toString("base64url")
  return encryptJsonToken({ v: 1, z: compressed })
}

export function attachAuditSyncCookie(response: NextResponse, syncStore?: AdminUsersStore): void {
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate")
  if (!syncStore || getDatabaseStatus().hasExternalDb) return
  try {
    const budgets: Array<[number, number]> = [
      [35, 15],
      [25, 8],
      [15, 4],
      [8, 0],
    ]
    for (const [maxA, maxC] of budgets) {
      const token = buildCompactAuditToken(syncStore, maxA, maxC)
      if (token.length <= 3900) {
        response.cookies.set(ADMIN_AUDIT_SYNC_COOKIE, token, {
          httpOnly: true,
          sameSite: "lax",
          secure: process.env.NODE_ENV === "production",
          path: "/",
          maxAge: 60 * 60 * 24 * 30,
        })
        break
      }
    }
  } catch {
    // ignore cookie serialization issues
  }
}

export function attachUsersSyncCookie(response: NextResponse, syncStore?: AdminUsersStore): void {
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate")
  if (!syncStore || getDatabaseStatus().hasExternalDb) return
  attachAuditSyncCookie(response, syncStore)
  try {
    let token = buildCompactSyncToken(syncStore, MAX_DELETED_TOMBSTONES, true)
    if (token.length > 3900) {
      token = buildCompactSyncToken(syncStore, 25, false)
    }
    if (token.length > 3900) {
      token = buildCompactSyncToken(syncStore, 10, false)
    }
    if (token.length <= 3900) {
      response.cookies.set(ADMIN_USERS_SYNC_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      })
    }
  } catch {
    // ignore cookie serialization issues
  }
}

function parseUserAgent(ua: string): { browser: string; os: string; device: string } {
  const source = ua || ""
  let browser = "Browser"
  if (/Edg\//i.test(source)) browser = "Edge"
  else if (/OPR\/|Opera/i.test(source)) browser = "Opera"
  else if (/Chrome\//i.test(source) && !/Edg\//i.test(source)) browser = "Chrome"
  else if (/Firefox\//i.test(source)) browser = "Firefox"
  else if (/Safari\//i.test(source) && !/Chrome\//i.test(source)) browser = "Safari"
  else if (/curl|Postman|insomnia/i.test(source)) browser = "API Client"

  let osName = "Unknown OS"
  if (/Windows NT/i.test(source)) osName = "Windows"
  else if (/iPhone|iPad|iOS/i.test(source)) osName = "iOS"
  else if (/Android/i.test(source)) osName = "Android"
  else if (/Mac OS X|Macintosh/i.test(source)) osName = "macOS"
  else if (/Linux/i.test(source)) osName = "Linux"

  return { browser, os: osName, device: `${browser} on ${osName}` }
}

function formatCountryCode(code?: string | null): string {
  if (!code) return ""
  const upper = code.trim().toUpperCase()
  if (upper.length !== 2) return code.trim()
  try {
    const dn = new Intl.DisplayNames(["en"], { type: "region" })
    return dn.of(upper) || upper
  } catch {
    return upper
  }
}

function safeDecodeHeader(val?: string | null): string {
  if (!val) return ""
  try {
    return decodeURIComponent(val.trim())
  } catch {
    return val.trim()
  }
}

function isPrivateOrLocalIp(ip: string): boolean {
  if (!ip) return true
  const clean = ip.replace(/^::ffff:/i, "").trim()
  return (
    clean === "::1" ||
    clean === "127.0.0.1" ||
    clean === "localhost" ||
    clean.startsWith("10.") ||
    clean.startsWith("192.168.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(clean)
  )
}

async function extractRequestTelemetry(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for")
  const rawIp =
    forwarded?.split(",")[0]?.trim() ||
    request.headers.get("cf-connecting-ip")?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    "Localhost"

  const ip = rawIp.replace(/^::ffff:/i, "") || "Localhost"
  const uaInfo = parseUserAgent(request.headers.get("user-agent") || "")

  const city =
    safeDecodeHeader(request.headers.get("x-vercel-ip-city")) ||
    safeDecodeHeader(request.headers.get("cf-ipcity")) ||
    safeDecodeHeader(request.headers.get("x-geo-city"))

  const region =
    safeDecodeHeader(request.headers.get("x-vercel-ip-country-region")) ||
    safeDecodeHeader(request.headers.get("cf-region"))

  const countryCode =
    safeDecodeHeader(request.headers.get("x-vercel-ip-country")) ||
    safeDecodeHeader(request.headers.get("cf-ipcountry")) ||
    safeDecodeHeader(request.headers.get("x-geo-country"))

  const country = formatCountryCode(countryCode)

  let location = [city, region, country].filter(Boolean).join(", ")

  const globalForGeo = globalThis as unknown as {
    __nexapathGeoCache?: Map<string, { value: string; expiresAt: number }>
  }
  const geoCache = globalForGeo.__nexapathGeoCache || (globalForGeo.__nexapathGeoCache = new Map())

  if (!location && isPrivateOrLocalIp(ip)) {
    location = "Localhost (Private Network)"
  } else if (!location && !isPrivateOrLocalIp(ip)) {
    const cachedGeo = geoCache.get(ip)
    if (cachedGeo && cachedGeo.expiresAt > Date.now()) {
      location = cachedGeo.value
    } else {
      // Non-blocking quick lookup with cache so Admin mutations stay fast
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 450)
      try {
        const geoRes = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}?fields=success,city,region,country`, {
          cache: "no-store",
          signal: controller.signal,
        })
        if (geoRes.ok) {
          const geo = (await geoRes.json()) as {
            success?: boolean
            city?: string
            region?: string
            country?: string
          }
          if (geo?.success) {
            location = [geo.city, geo.region, geo.country].filter(Boolean).join(", ")
            if (location) {
              geoCache.set(ip, { value: location, expiresAt: Date.now() + 15 * 60 * 1000 })
            }
          }
        }
      } catch {
        // ignore timeout/network failure
      } finally {
        clearTimeout(timer)
      }
    }
  }

  return {
    ip,
    location: location || `Remote (${ip})`,
    ...uaInfo,
  }
}

export async function authenticateAdminLogin(
  rawId: string,
  password: string,
  request: NextRequest,
): Promise<
  | { ok: true; user: PublicAdminUser; syncStore: AdminUsersStore }
  | { ok: false; status: number; error: string; syncStore?: AdminUsersStore }
> {
  const cleanId = rawId.trim()
  const root = getRootAdminCredentials()
  const [{ store }, telemetry] = await Promise.all([
    getStore(request),
    extractRequestTelemetry(request),
  ])

  const rootUser =
    store.users.find((u) => u.isRoot) ||
    store.users.find((u) => u.id.toLowerCase() === root.id.toLowerCase())
  const now = new Date().toISOString()

  const buildLog = (
    status: AdminAccessLog["status"],
    target?: StoredAdminUser,
    reason?: string,
  ): AdminAccessLog => ({
    id: `${Date.now()}-${randomBytes(4).toString("hex")}`,
    userId: target?.id || cleanId,
    userName: target?.name || cleanId,
    role: target?.role || "Unknown",
    status,
    timestamp: now,
    ip: telemetry.ip,
    location: telemetry.location,
    device: telemetry.device,
    browser: telemetry.browser,
    os: telemetry.os,
    ...(reason ? { reason } : {}),
  })

  if (cleanId.toLowerCase() !== root.id.toLowerCase()) {
    const legacyMatched = store.users.find((u) => u.id.toLowerCase() === cleanId.toLowerCase())
    const logStatus: AdminAccessLog["status"] = legacyMatched ? "blocked" : "failed"
    const logReason = legacyMatched
      ? "Secondary user access disabled (Primary Admin login only)"
      : "Unknown User Name"
    const savedFailed = await saveStore(
      {
        ...store,
        accessLogs: [buildLog(logStatus, legacyMatched, logReason), ...store.accessLogs],
      },
      { strictPersistence: false },
    )
    return {
      ok: false,
      status: legacyMatched ? 403 : 401,
      error: legacyMatched
        ? "Multi-user access has been removed. Only primary Admin login is allowed."
        : "Invalid User Name or Password",
      syncStore: savedFailed.store,
    }
  }

  const matched = rootUser
  if (!matched) {
    return {
      ok: false,
      status: 401,
      error: "Invalid User Name or Password",
    }
  }

  if (!verifyAdminCredentials(cleanId, password)) {
    const savedWrongPass = await saveStore(
      {
        ...store,
        accessLogs: [buildLog("failed", matched, "Wrong password"), ...store.accessLogs],
      },
      { strictPersistence: false },
    )
    return {
      ok: false,
      status: 401,
      error: "Invalid User Name or Password",
      syncStore: savedWrongPass.store,
    }
  }

  const updatedUser: StoredAdminUser = {
    ...matched,
    loginCount: (matched.loginCount || 0) + 1,
    lastLoginAt: now,
    lastLoginLocation: telemetry.location,
    lastLoginIp: telemetry.ip,
    lastLoginDevice: telemetry.device,
  }

  const updatedUsers = store.users.map((u) => (u.id === matched.id ? updatedUser : u))
  const saved = await saveStore(
    {
      ...store,
      updatedAt: Math.max(Date.now(), (store.updatedAt || 0) + 1),
      users: updatedUsers,
      accessLogs: [buildLog("success", updatedUser), ...store.accessLogs],
    },
    { strictPersistence: false },
  )

  return { ok: true, user: toPublicUser(updatedUser), syncStore: saved.store }
}

export async function getActiveAdminForRequest(request: NextRequest): Promise<PublicAdminUser | null> {
  const session = getAdminSessionFromRequest(request)
  if (!session) return null

  const root = getRootAdminCredentials()
  if (session.id.trim().toLowerCase() !== root.id.toLowerCase()) {
    return null
  }

  const { store } = await getStore(request)
  const found =
    store.users.find((u) => u.isRoot) ||
    store.users.find((u) => u.id.toLowerCase() === root.id.toLowerCase())
  if (!found || !found.active) return null
  return toPublicUser(found)
}

export async function listAdminUsersAndLogs(request?: NextRequest) {
  const { store, storage } = await getStore(request)
  return {
    users: store.users.map(toPublicUser),
    accessLogs: store.accessLogs,
    changeLogs: store.changeLogs || [],
    storage,
    syncStore: store,
  }
}

function makeChangeLogEntry(
  actor: PublicAdminUser,
  telemetry: { ip: string; location: string; device: string },
  entry: {
    action: AdminChangeAction
    section: AdminChangeSection
    summary: string
    details?: string
  },
): AdminChangeLog {
  return {
    id: `${Date.now()}-${randomBytes(4).toString("hex")}`,
    userId: actor.id,
    userName: actor.name,
    role: actor.role,
    action: entry.action,
    section: entry.section,
    summary: entry.summary,
    ...(entry.details ? { details: entry.details } : {}),
    timestamp: new Date().toISOString(),
    ip: telemetry.ip,
    location: telemetry.location,
    device: telemetry.device,
  }
}

export async function recordAdminChangeLog(params: {
  actor: PublicAdminUser
  request: NextRequest
  action: AdminChangeAction
  section: AdminChangeSection
  summary: string
  details?: string
}) {
  try {
    const [{ store }, telemetry] = await Promise.all([
      getStore(params.request),
      extractRequestTelemetry(params.request),
    ])
    const log = makeChangeLogEntry(params.actor, telemetry, params)
    await saveStore({
      ...store,
      changeLogs: [log, ...(store.changeLogs || [])],
    })
  } catch {
    // Non-blocking audit trail
  }
}

function diffSectionEntries<T extends { id: string | number }>(
  section: AdminChangeSection,
  singularLabel: string,
  prevList: T[],
  nextList: T[],
  getName: (item: T) => string,
): Array<{ action: AdminChangeAction; section: AdminChangeSection; summary: string; details?: string }> {
  const entries: Array<{ action: AdminChangeAction; section: AdminChangeSection; summary: string; details?: string }> =
    []
  const prevMap = new Map(prevList.map((item) => [String(item.id), item]))
  const nextMap = new Map(nextList.map((item) => [String(item.id), item]))

  const added = nextList.filter((item) => !prevMap.has(String(item.id)))
  const deleted = prevList.filter((item) => !nextMap.has(String(item.id)))
  const updated = nextList.filter((item) => {
    const prevItem = prevMap.get(String(item.id))
    return prevItem && JSON.stringify(prevItem) !== JSON.stringify(item)
  })

  if (added.length > 0) {
    const names = added.map(getName).slice(0, 3).join(", ")
    entries.push({
      action: "create",
      section,
      summary:
        added.length === 1
          ? `Added ${singularLabel}: ${names}`
          : `Added ${added.length} ${section} items`,
      details: added.length > 1 ? added.map(getName).join(", ") : undefined,
    })
  }
  if (updated.length > 0) {
    const names = updated.map(getName).slice(0, 3).join(", ")
    entries.push({
      action: "update",
      section,
      summary:
        updated.length === 1
          ? `Updated ${singularLabel}: ${names}`
          : `Updated ${updated.length} ${section} items`,
      details: updated.length > 1 ? updated.map(getName).join(", ") : undefined,
    })
  }
  if (deleted.length > 0) {
    const names = deleted.map(getName).slice(0, 3).join(", ")
    entries.push({
      action: "delete",
      section,
      summary:
        deleted.length === 1
          ? `Deleted ${singularLabel}: ${names}`
          : `Deleted ${deleted.length} ${section} items`,
      details: deleted.length > 1 ? deleted.map(getName).join(", ") : undefined,
    })
  }
  if (added.length === 0 && deleted.length === 0 && updated.length === 0) {
    const prevOrder = prevList.map((item) => String(item.id)).join(",")
    const nextOrder = nextList.map((item) => String(item.id)).join(",")
    if (prevOrder !== nextOrder) {
      entries.push({
        action: "update",
        section,
        summary: `Reordered ${section}`,
        details: nextList
          .map((item, i) => `#${i + 1} ${getName(item)}`)
          .slice(0, 6)
          .join(" · "),
      })
    }
  }
  return entries
}

export async function recordCmsChangeDiffs(
  actor: PublicAdminUser,
  request: NextRequest,
  prev: CmsData,
  next: CmsData,
) {
  try {
    const diffs = [
      ...diffSectionEntries("Projects", "project", prev.projects, next.projects, (p) => p.title),
      ...diffSectionEntries("Jobs / Careers", "job role", prev.jobs, next.jobs, (j) => j.title),
      ...diffSectionEntries(
        "About Us Team",
        "team member",
        prev.teamMembers,
        next.teamMembers,
        (m) => (m.designation?.trim() ? `${m.name} (${m.designation})` : m.name),
      ),
      ...diffSectionEntries(
        "Testimonials",
        "testimonial",
        prev.testimonials,
        next.testimonials,
        (t) => `${t.name} · ${t.project}`,
      ),
      ...(JSON.stringify(prev.aiChat) !== JSON.stringify(next.aiChat)
        ? [
            {
              action: "update" as const,
              section: "AI Chat" as const,
              summary:
                prev.aiChat.enabled !== next.aiChat.enabled
                  ? `Set AI Chat status to ${next.aiChat.enabled ? "Online" : "Offline"}`
                  : "Updated AI Chat settings & assistant behavior",
              details: `${next.aiChat.assistantName} · ${next.aiChat.enabled ? "Online" : "Offline"} · ${
                next.aiChat.responseMode === "ai-api" ? "External AI API" : "Smart Built-in AI"
              }`,
            },
          ]
        : []),
      ...(JSON.stringify(prev.systemStatus) !== JSON.stringify(next.systemStatus)
        ? [
            {
              action: "update" as const,
              section: "Site Publish" as const,
              summary: `Updated Live System Status to ${next.systemStatus.mode} (${next.systemStatus.label})`,
              details: next.systemStatus.showOnSite ? "Visible on site" : "Hidden on site",
            },
          ]
        : []),
      ...diffSectionEntries(
        "Social Media",
        "social link",
        prev.socialLinks || [],
        next.socialLinks || [],
        (s) => `${s.label} (${s.enabled ? "Visible" : "Hidden"})`,
      ),
      ...diffSectionEntries(
        "World Clocks",
        "world clock",
        prev.worldClocks || [],
        next.worldClocks || [],
        (c) => `${c.country} · ${c.city} (${c.enabled ? "Visible" : "Hidden"})`,
      ),
      ...(JSON.stringify(prev.ctaContact) !== JSON.stringify(next.ctaContact)
        ? [
            {
              action: "update" as const,
              section: "Site Publish" as const,
              summary: `Updated CTA Banner & Contact Details (${next.ctaContact.email})`,
              details: `${next.ctaContact.headline} · ${next.ctaContact.phone}`,
            },
          ]
        : []),
      ...(JSON.stringify(prev.siteSections) !== JSON.stringify(next.siteSections)
        ? [
            {
              action: "update" as const,
              section: "Site Publish" as const,
              summary: "Updated Dynamic Site Sections (Header Menu, Hero, Services, Tech Stack, Process, FAQ, or Footer)",
              details: `${next.siteSections.hero.slides.length} hero slides · ${next.siteSections.services.items.length} services · ${next.siteSections.techStack.items.length} techs · ${next.siteSections.faq.items.length} FAQs`,
            },
          ]
        : []),
    ]
    if (diffs.length === 0) return

    const [{ store }, telemetry] = await Promise.all([
      getStore(request),
      extractRequestTelemetry(request),
    ])
    const newLogs = diffs.map((d) => makeChangeLogEntry(actor, telemetry, d))
    await saveStore(
      {
        ...store,
        changeLogs: [...newLogs, ...(store.changeLogs || [])],
      },
      { strictPersistence: false },
    )
  } catch {
    // Non-blocking audit trail
  }
}

function summarizeGrantedPermissions(permissions: AdminPermissions): string {
  const labels = ADMIN_PERMISSION_META.filter((m) => permissions[m.key]).map((m) => m.label)
  return labels.length > 0 ? labels.join(", ") : "Read-Only Viewer"
}

export async function createAdminUser(
  input: {
    id: string
    name: string
    password: string
    role: AdminRole
    active: boolean
    permissions: AdminPermissions
  },
  actor?: PublicAdminUser,
  request?: NextRequest,
) {
  const { store } = await getStore(request)
  const cleanId = input.id.trim()
  if (store.users.some((u) => u.id.toLowerCase() === cleanId.toLowerCase())) {
    throw new Error(`User Name "${cleanId}" already exists.`)
  }

  const prevTombstone = (store.deletedUsers || []).find(
    (t) => t.id.toLowerCase() === cleanId.toLowerCase(),
  )
  const createdAtMs = Math.max(Date.now(), (prevTombstone?.deletedAt || 0) + 1)

  const newUser: StoredAdminUser = {
    id: cleanId,
    name: input.name.trim(),
    role: input.role,
    active: input.active,
    isRoot: false,
    passwordHash: hashPassword(input.password),
    permissions: input.permissions,
    loginCount: 0,
    lastLoginAt: null,
    lastLoginLocation: null,
    lastLoginIp: null,
    lastLoginDevice: null,
    createdAt: new Date(createdAtMs).toISOString(),
  }

  let nextChangeLogs = store.changeLogs || []
  if (actor && request) {
    const telemetry = await extractRequestTelemetry(request)
    nextChangeLogs = [
      makeChangeLogEntry(actor, telemetry, {
        action: "create",
        section: "Users & Permissions",
        summary: `Created admin user @${newUser.id} (${newUser.name})`,
        details: `Role: ${newUser.role} · Access: ${summarizeGrantedPermissions(newUser.permissions)}`,
      }),
      ...nextChangeLogs,
    ]
  }

  const nextStore: AdminUsersStore = {
    ...store,
    updatedAt: Math.max(Date.now(), (store.updatedAt || 0) + 1),
    users: [...store.users, newUser],
    changeLogs: nextChangeLogs,
  }
  const saved = await saveStore(nextStore)
  return {
    users: saved.store.users.map(toPublicUser),
    accessLogs: saved.store.accessLogs,
    changeLogs: saved.store.changeLogs,
    storage: saved.storage,
    syncStore: saved.store,
  }
}

export async function updateAdminUser(
  input: {
    id: string
    name: string
    password?: string
    role: AdminRole
    active: boolean
    permissions: AdminPermissions
  },
  actor: PublicAdminUser | string,
  request?: NextRequest,
) {
  const actorObj = typeof actor === "string" ? undefined : actor
  const actorId = typeof actor === "string" ? actor : actor.id

  const { store } = await getStore(request)
  const idx = store.users.findIndex((u) => u.id.toLowerCase() === input.id.trim().toLowerCase())
  if (idx < 0) {
    throw new Error("Admin user not found.")
  }

  const target = store.users[idx]
  if (target.isRoot) {
    const updatedRoot: StoredAdminUser = {
      ...target,
      name: input.name.trim() || target.name,
      role: "Super Admin",
      active: true,
      permissions: { ...ROLE_DEFAULT_PERMISSIONS["Super Admin"] },
    }
    const users = [...store.users]
    users[idx] = updatedRoot
    let nextChangeLogs = store.changeLogs || []
    if (actorObj && request) {
      const telemetry = await extractRequestTelemetry(request)
      nextChangeLogs = [
        makeChangeLogEntry(actorObj, telemetry, {
          action: "update",
          section: "Users & Permissions",
          summary: `Updated root admin profile @${updatedRoot.id} (${updatedRoot.name})`,
        }),
        ...nextChangeLogs,
      ]
    }
    const saved = await saveStore({
      ...store,
      updatedAt: Math.max(Date.now(), (store.updatedAt || 0) + 1),
      users,
      changeLogs: nextChangeLogs,
    })
    return {
      users: saved.store.users.map(toPublicUser),
      accessLogs: saved.store.accessLogs,
      changeLogs: saved.store.changeLogs,
      storage: saved.storage,
      syncStore: saved.store,
    }
  }

  const isSelf = target.id.toLowerCase() === actorId.toLowerCase()
  const effectivePermissions: AdminPermissions = isSelf
    ? { ...input.permissions, users: true }
    : input.permissions

  const hasNewPassword = Boolean(input.password && input.password.length >= 6)
  const updated: StoredAdminUser = {
    ...target,
    name: input.name.trim(),
    role: input.role,
    active: isSelf ? true : input.active,
    permissions: effectivePermissions,
    ...(hasNewPassword && input.password ? { passwordHash: hashPassword(input.password) } : {}),
  }

  const users = [...store.users]
  users[idx] = updated

  let nextChangeLogs = store.changeLogs || []
  if (actorObj && request) {
    const telemetry = await extractRequestTelemetry(request)
    const parts: string[] = [
      `Role: ${updated.role}`,
      `Status: ${updated.active ? "Active" : "Disabled"}`,
      `Permissions: ${summarizeGrantedPermissions(updated.permissions)}`,
    ]
    if (hasNewPassword) parts.push("Password reset")

    nextChangeLogs = [
      makeChangeLogEntry(actorObj, telemetry, {
        action: "update",
        section: "Users & Permissions",
        summary: `Updated user @${updated.id} (${updated.name})`,
        details: parts.join(" · "),
      }),
      ...nextChangeLogs,
    ]
  }

  const saved = await saveStore({
    ...store,
    updatedAt: Math.max(Date.now(), (store.updatedAt || 0) + 1),
    users,
    changeLogs: nextChangeLogs,
  })
  return {
    users: saved.store.users.map(toPublicUser),
    accessLogs: saved.store.accessLogs,
    changeLogs: saved.store.changeLogs,
    storage: saved.storage,
    syncStore: saved.store,
  }
}

export async function deleteAdminUser(
  targetId: string,
  actor: PublicAdminUser | string,
  request?: NextRequest,
) {
  const actorObj = typeof actor === "string" ? undefined : actor
  const actorId = typeof actor === "string" ? actor : actor.id

  const { store } = await getStore(request)
  const target = store.users.find((u) => u.id.toLowerCase() === targetId.trim().toLowerCase())
  if (!target) {
    throw new Error("Admin user not found.")
  }
  if (target.isRoot) {
    throw new Error("The primary root admin account cannot be deleted.")
  }
  if (target.id.toLowerCase() === actorId.toLowerCase()) {
    throw new Error("You cannot delete your own currently signed-in account.")
  }

  const targetCreatedMs = Date.parse(target.createdAt)
  const deletedAt = Math.max(Date.now(), Number.isFinite(targetCreatedMs) ? targetCreatedMs + 1 : 0)
  const users = store.users.filter((u) => u.id.toLowerCase() !== target.id.toLowerCase())
  const deletedUsers = mergeDeletedUsers(store.deletedUsers || [], [
    { id: target.id, deletedAt },
  ])

  let nextChangeLogs = store.changeLogs || []
  if (actorObj && request) {
    const telemetry = await extractRequestTelemetry(request)
    nextChangeLogs = [
      makeChangeLogEntry(actorObj, telemetry, {
        action: "delete",
        section: "Users & Permissions",
        summary: `Deleted admin user @${target.id} (${target.name})`,
        details: `Previous role: ${target.role}`,
      }),
      ...nextChangeLogs,
    ]
  }

  const saved = await saveStore({
    ...store,
    updatedAt: Math.max(Date.now(), (store.updatedAt || 0) + 1),
    users,
    deletedUsers,
    changeLogs: nextChangeLogs,
  })

  if (isSqlDatabaseConfigured()) {
    await dbBatch([
      { sql: "DELETE FROM admin_users WHERE LOWER(id) = LOWER(?)", params: [target.id] },
    ])
    const leftover = await dbQuery("SELECT id FROM admin_users WHERE LOWER(id) = LOWER(?)", [
      target.id,
    ])
    if (leftover && leftover.length > 0) {
      throw new Error(`SQL database did not delete user @${target.id}. Please check DB permissions.`)
    }
  }

  return {
    users: saved.store.users.map(toPublicUser),
    accessLogs: saved.store.accessLogs,
    changeLogs: saved.store.changeLogs,
    storage: saved.storage,
    syncStore: saved.store,
  }
}

export async function getPermanentAuditSnapshot(request?: NextRequest): Promise<{
  updatedAt: number
  accessLogs: AdminAccessLog[]
  changeLogs: AdminChangeLog[]
  storage: AdminUsersStorageMode
}> {
  const { store, storage } = await getStore(request)
  return {
    updatedAt: Date.now(),
    accessLogs: store.accessLogs.slice(0, MAX_ACCESS_LOGS),
    changeLogs: (store.changeLogs || []).slice(0, MAX_CHANGE_LOGS),
    storage,
  }
}

export async function clearAdminAccessLogs(_request?: NextRequest) {
  throw new Error("Login history is permanently protected and cannot be removed.")
}

export async function clearAdminChangeLogs(_request?: NextRequest) {
  throw new Error("Admin change history logs are permanently protected and cannot be removed.")
}
