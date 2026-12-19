import { createHmac, randomBytes } from "crypto"
import type { NextRequest } from "next/server"
import { z } from "zod"
import {
  dbGetCollection,
  dbQuery,
  dbSetCollection,
  getDatabaseStatus,
  isSqlDatabaseConfigured,
} from "@/lib/db"
import {
  inquiryNotificationSettingsSchema,
  normalizeMobileNumber,
  productInquirySchema,
  productInquiryStatusSchema,
  type InquiryNotificationSettings,
  type ProductInquiry,
  type ProductInquiryStatus,
  type ProductInquirySubmissionInput,
  type ProductInquiryUpdateInput,
} from "@/lib/product-inquiries-types"

const COLLECTION_KEY = "product-inquiries"
const SETTINGS_COLLECTION_KEY = "product-inquiry-settings"
const SQL_SETTINGS_KEY = "inquiry_notification_settings"
const MAX_INQUIRIES = 500
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000
const RATE_LIMIT_MAX_REQUESTS = 5
const DUPLICATE_COOLDOWN_MS = 90 * 1000
const TOKEN_DEDUP_WINDOW_MS = 30 * 60 * 1000

export type ProductInquiryStorageMode = "db" | "kv" | "repo" | "tmp"

export class ProductInquiryRateLimitError extends Error {
  constructor(message = "Too many inquiry requests. Please wait a few minutes before trying again.") {
    super(message)
    this.name = "ProductInquiryRateLimitError"
  }
}

export class ProductInquiryDuplicateError extends Error {
  readonly existingReferenceId?: string
  constructor(
    message = "An inquiry with this mobile number was recently submitted. Our team will contact you shortly.",
    existingReferenceId?: string,
  ) {
    super(message)
    this.name = "ProductInquiryDuplicateError"
    this.existingReferenceId = existingReferenceId
  }
}

export class ProductInquiryDatabaseError extends Error {
  constructor(message = "Unable to store your inquiry right now. Please try again shortly.") {
    super(message)
    this.name = "ProductInquiryDatabaseError"
  }
}

type MemoryRecord = ProductInquiry & {
  submissionToken?: string
  ipHash?: string
}

const memoryRateBucket = new Map<string, number[]>()
let memoryCache: MemoryRecord[] | null = null

function resolveStorageModeFromEngine(engine: string): ProductInquiryStorageMode {
  if (engine === "neon-postgres" || engine === "turso-sqlite") return "db"
  if (engine === "upstash-kv" || engine === "netlify-blobs") return "kv"
  if (engine === "node-fs") return "repo"
  return "tmp"
}

export function extractInquiryClientIp(request: NextRequest): string {
  const netlifyIp = request.headers.get("x-nf-client-connection-ip")?.trim()
  if (netlifyIp) return netlifyIp
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
  if (forwarded) return forwarded
  const realIp = request.headers.get("x-real-ip")?.trim()
  if (realIp) return realIp
  const cfIp = request.headers.get("cf-connecting-ip")?.trim()
  if (cfIp) return cfIp
  return "unknown"
}

export function hashInquiryClientIp(ip: string): string {
  const secret = process.env.ADMIN_SESSION_SECRET || "nexapath-inquiry-ip-key-2026"
  return createHmac("sha256", secret).update(ip || "unknown").digest("hex").slice(0, 24)
}

export function generateProductInquiryReferenceId(product = "NexaPOS"): string {
  const now = new Date()
  const y = String(now.getUTCFullYear()).slice(-2)
  const m = String(now.getUTCMonth() + 1).padStart(2, "0")
  const d = String(now.getUTCDate()).padStart(2, "0")
  const rand = randomBytes(2).toString("hex").toUpperCase()
  const prefix = product.toLowerCase().includes("hrms") ? "HRMS" : "POS"
  return `${prefix}-${y}${m}${d}-${rand}`
}

function parseJsonArray<T>(raw: unknown, fallback: T[] = []): T[] {
  if (Array.isArray(raw)) return raw as T[]
  if (typeof raw !== "string" || !raw.trim()) return fallback
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as T[]) : fallback
  } catch {
    return fallback
  }
}

function mapSqlRowToProductInquiry(r: Record<string, unknown>): MemoryRecord {
  const parsedStatus = productInquiryStatusSchema.safeParse(String(r.status || "New"))
  const status: ProductInquiryStatus = parsedStatus.success ? parsedStatus.data : "New"

  return {
    id: String(r.id || ""),
    referenceId: String(r.reference_id || ""),
    fullName: String(r.full_name || ""),
    businessName: String(r.business_name || ""),
    city: String(r.city || ""),
    mobileNumber: String(r.mobile_number || ""),
    normalizedMobile: String(r.normalized_mobile || ""),
    product: String(r.product || "NexaPOS"),
    source: String(r.source || "Website Popup"),
    sourcePage: String(r.source_page || "/"),
    status,
    assignedTo: String(r.assigned_to || ""),
    notes: String(r.notes || ""),
    ...(r.follow_up_date ? { followUpDate: String(r.follow_up_date) } : {}),
    notificationSent: Boolean(Number(r.notification_sent)),
    ...(r.notification_error ? { notificationError: String(r.notification_error) } : {}),
    deliveryChannels: parseJsonArray<string>(r.delivery_channels_json, ["database"]),
    ...(r.submission_token ? { submissionToken: String(r.submission_token) } : {}),
    ...(r.ip_hash ? { ipHash: String(r.ip_hash) } : {}),
    createdAt: String(r.created_at || new Date().toISOString()),
    updatedAt: String(r.updated_at || r.created_at || new Date().toISOString()),
  }
}

function stripInternalFields(record: MemoryRecord): ProductInquiry {
  const { submissionToken: _t, ipHash: _ip, ...publicRecord } = record
  return publicRecord
}

function enforceMemoryRateLimit(ipHash: string): void {
  if (!ipHash || ipHash === hashInquiryClientIp("unknown")) return
  const now = Date.now()
  const cutoff = now - RATE_LIMIT_WINDOW_MS
  const existing = (memoryRateBucket.get(ipHash) || []).filter((ts) => ts > cutoff)

  if (existing.length >= RATE_LIMIT_MAX_REQUESTS) {
    throw new ProductInquiryRateLimitError()
  }

  existing.push(now)
  memoryRateBucket.set(ipHash, existing)

  // Keep memory map bounded
  if (memoryRateBucket.size > 500) {
    for (const [k, stamps] of memoryRateBucket.entries()) {
      if (stamps.every((ts) => ts <= cutoff)) {
        memoryRateBucket.delete(k)
      }
    }
  }
}

async function listInternalProductInquiries(): Promise<{
  records: MemoryRecord[]
  storage: ProductInquiryStorageMode
}> {
  if (isSqlDatabaseConfigured()) {
    const rows = await dbQuery(
      "SELECT * FROM product_inquiries ORDER BY created_at DESC LIMIT ?",
      [MAX_INQUIRIES],
    )
    const list = (rows || []).map(mapSqlRowToProductInquiry)
    memoryCache = list
    return { records: list, storage: "db" }
  }

  const { data: stored, engine } = await dbGetCollection<unknown>(COLLECTION_KEY)
  const storage = resolveStorageModeFromEngine(engine)

  if (stored && Array.isArray(stored)) {
    const list: MemoryRecord[] = []
    for (const item of stored) {
      const parsed = productInquirySchema.safeParse(item)
      if (parsed.success) {
        const extra = item as { submissionToken?: string; ipHash?: string }
        list.push({
          ...parsed.data,
          ...(typeof extra.submissionToken === "string" ? { submissionToken: extra.submissionToken } : {}),
          ...(typeof extra.ipHash === "string" ? { ipHash: extra.ipHash } : {}),
        })
      }
    }
    memoryCache = list
    return { records: list, storage }
  }

  return { records: memoryCache || [], storage }
}

export async function listProductInquiries(): Promise<{
  inquiries: ProductInquiry[]
  storage: ProductInquiryStorageMode
}> {
  const { records, storage } = await listInternalProductInquiries()
  return {
    inquiries: records.map(stripInternalFields),
    storage,
  }
}

async function saveCollectionRecords(records: MemoryRecord[]): Promise<ProductInquiryStorageMode> {
  const sliced = records.slice(0, MAX_INQUIRIES)
  memoryCache = sliced
  const engine = await dbSetCollection(COLLECTION_KEY, sliced, { strictExternal: true })
  return resolveStorageModeFromEngine(engine)
}

export async function createProductInquiryWithGuards(params: {
  input: ProductInquirySubmissionInput
  ipHash: string
}): Promise<{
  inquiry: ProductInquiry
  storage: ProductInquiryStorageMode
  duplicate: boolean
}> {
  const { input, ipHash } = params
  const normalizedMobile = normalizeMobileNumber(input.mobileNumber)
  const nowIso = new Date().toISOString()
  const nowMs = Date.now()
  const rateCutoffIso = new Date(nowMs - RATE_LIMIT_WINDOW_MS).toISOString()
  const duplicateCutoffIso = new Date(nowMs - DUPLICATE_COOLDOWN_MS).toISOString()
  const tokenCutoffIso = new Date(nowMs - TOKEN_DEDUP_WINDOW_MS).toISOString()

  enforceMemoryRateLimit(ipHash)

  if (isSqlDatabaseConfigured()) {
    try {
      if (input.submissionToken) {
        const existingTokenRows = await dbQuery(
          "SELECT * FROM product_inquiries WHERE submission_token = ? AND created_at > ? LIMIT 1",
          [input.submissionToken, tokenCutoffIso],
        )
        if (existingTokenRows && existingTokenRows.length > 0) {
          return {
            inquiry: stripInternalFields(mapSqlRowToProductInquiry(existingTokenRows[0])),
            storage: "db",
            duplicate: true,
          }
        }
      }

      if (ipHash) {
        const recentIpRows = await dbQuery(
          "SELECT COUNT(*) AS cnt FROM product_inquiries WHERE ip_hash = ? AND created_at > ?",
          [ipHash, rateCutoffIso],
        )
        const count = Number(recentIpRows?.[0]?.cnt || 0)
        if (count >= RATE_LIMIT_MAX_REQUESTS) {
          throw new ProductInquiryRateLimitError()
        }
      }

      const recentDupRows = await dbQuery(
        "SELECT id, reference_id FROM product_inquiries WHERE normalized_mobile = ? AND product = ? AND created_at > ? LIMIT 1",
        [normalizedMobile, input.product, duplicateCutoffIso],
      )
      if (recentDupRows && recentDupRows.length > 0) {
        throw new ProductInquiryDuplicateError(
          "An inquiry for this mobile number was just received. Our team will contact you shortly.",
          String(recentDupRows[0].reference_id || ""),
        )
      }

      const record: MemoryRecord = {
        id: `${nowMs}-${randomBytes(4).toString("hex")}`,
        referenceId: generateProductInquiryReferenceId(input.product),
        fullName: input.fullName,
        businessName: input.businessName || "",
        city: input.city || "",
        mobileNumber: input.mobileNumber,
        normalizedMobile,
        product: input.product,
        source: input.source,
        sourcePage: input.sourcePage,
        status: "New",
        assignedTo: "",
        notes: "",
        notificationSent: false,
        deliveryChannels: ["database"],
        ...(input.submissionToken ? { submissionToken: input.submissionToken } : {}),
        ...(ipHash ? { ipHash } : {}),
        createdAt: nowIso,
        updatedAt: nowIso,
      }

      await dbQuery(
        `INSERT INTO product_inquiries (
          id, reference_id, full_name, business_name, city, mobile_number, normalized_mobile,
          product, source, source_page, status, assigned_to, notes,
          follow_up_date, notification_sent, notification_error,
          delivery_channels_json, submission_token, ip_hash, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          record.id,
          record.referenceId,
          record.fullName,
          record.businessName,
          record.city,
          record.mobileNumber,
          record.normalizedMobile,
          record.product,
          record.source,
          record.sourcePage,
          record.status,
          record.assignedTo,
          record.notes,
          null,
          0,
          null,
          JSON.stringify(record.deliveryChannels),
          record.submissionToken || null,
          record.ipHash || null,
          record.createdAt,
          record.updatedAt,
        ],
      )

      memoryCache = [record, ...(memoryCache || [])].slice(0, MAX_INQUIRIES)
      return {
        inquiry: stripInternalFields(record),
        storage: "db",
        duplicate: false,
      }
    } catch (error) {
      if (
        error instanceof ProductInquiryRateLimitError ||
        error instanceof ProductInquiryDuplicateError
      ) {
        throw error
      }
      console.error("[product-inquiries] SQL create failed:", error)
      throw new ProductInquiryDatabaseError()
    }
  }

  // Non-SQL engines (Upstash KV, Netlify Blobs, or Node local DB)
  let current: { records: MemoryRecord[]; storage: ProductInquiryStorageMode }
  try {
    current = await listInternalProductInquiries()
  } catch (error) {
    console.error("[product-inquiries] Storage read failed:", error)
    throw new ProductInquiryDatabaseError()
  }

  if (input.submissionToken) {
    const existingByToken = current.records.find(
      (item) =>
        item.submissionToken &&
        item.submissionToken === input.submissionToken &&
        item.createdAt > tokenCutoffIso,
    )
    if (existingByToken) {
      return {
        inquiry: stripInternalFields(existingByToken),
        storage: current.storage,
        duplicate: true,
      }
    }
  }

  if (ipHash) {
    const recentByIpCount = current.records.filter(
      (item) => item.ipHash === ipHash && item.createdAt > rateCutoffIso,
    ).length
    if (recentByIpCount >= RATE_LIMIT_MAX_REQUESTS) {
      throw new ProductInquiryRateLimitError()
    }
  }

  const recentDup = current.records.find(
    (item) =>
      item.normalizedMobile === normalizedMobile &&
      item.product === input.product &&
      item.createdAt > duplicateCutoffIso,
  )
  if (recentDup) {
    throw new ProductInquiryDuplicateError(
      "An inquiry for this mobile number was just received. Our team will contact you shortly.",
      recentDup.referenceId,
    )
  }

  const record: MemoryRecord = {
    id: `${nowMs}-${randomBytes(4).toString("hex")}`,
    referenceId: generateProductInquiryReferenceId(input.product),
    fullName: input.fullName,
    businessName: input.businessName || "",
    city: input.city || "",
    mobileNumber: input.mobileNumber,
    normalizedMobile,
    product: input.product,
    source: input.source,
    sourcePage: input.sourcePage,
    status: "New",
    assignedTo: "",
    notes: "",
    notificationSent: false,
    deliveryChannels: ["database"],
    ...(input.submissionToken ? { submissionToken: input.submissionToken } : {}),
    ...(ipHash ? { ipHash } : {}),
    createdAt: nowIso,
    updatedAt: nowIso,
  }

  try {
    const savedStorage = await saveCollectionRecords([record, ...current.records])
    return {
      inquiry: stripInternalFields(record),
      storage: savedStorage,
      duplicate: false,
    }
  } catch (error) {
    console.error("[product-inquiries] Collection write failed:", error)
    throw new ProductInquiryDatabaseError()
  }
}

export async function updateProductInquiryDeliveryStatus(
  id: string,
  update: {
    notificationSent: boolean
    notificationError?: string
    deliveryChannels: string[]
  },
): Promise<void> {
  const nowIso = new Date().toISOString()

  if (isSqlDatabaseConfigured()) {
    try {
      await dbQuery(
        "UPDATE product_inquiries SET notification_sent = ?, notification_error = ?, delivery_channels_json = ?, updated_at = ? WHERE id = ?",
        [
          update.notificationSent ? 1 : 0,
          update.notificationError ? update.notificationError.slice(0, 300) : null,
          JSON.stringify(update.deliveryChannels),
          nowIso,
          id,
        ],
      )
      return
    } catch (error) {
      console.error("[product-inquiries] Failed to update email delivery metadata:", error)
      return
    }
  }

  try {
    const { records } = await listInternalProductInquiries()
    const next = records.map((item) =>
      item.id === id
        ? {
            ...item,
            notificationSent: update.notificationSent,
            ...(update.notificationError
              ? { notificationError: update.notificationError.slice(0, 300) }
              : { notificationError: undefined }),
            deliveryChannels: update.deliveryChannels,
            updatedAt: nowIso,
          }
        : item,
    )
    await saveCollectionRecords(next)
  } catch (error) {
    console.error("[product-inquiries] Failed to update collection delivery metadata:", error)
  }
}

export async function updateProductInquiry(input: ProductInquiryUpdateInput): Promise<{
  inquiries: ProductInquiry[]
  storage: ProductInquiryStorageMode
  found: boolean
  updated?: ProductInquiry
}> {
  const nowIso = new Date().toISOString()

  if (isSqlDatabaseConfigured()) {
    const existingRows = await dbQuery("SELECT * FROM product_inquiries WHERE id = ? LIMIT 1", [
      input.id,
    ])
    if (!existingRows || existingRows.length === 0) {
      const list = await listProductInquiries()
      return { ...list, found: false }
    }

    const current = mapSqlRowToProductInquiry(existingRows[0])
    const nextStatus = input.status ?? current.status
    const nextAssigned = input.assignedTo !== undefined ? input.assignedTo : current.assignedTo
    const nextNotes = input.notes !== undefined ? input.notes : current.notes
    const nextFollowUp =
      input.followUpDate !== undefined ? input.followUpDate || null : current.followUpDate || null

    await dbQuery(
      "UPDATE product_inquiries SET status = ?, assigned_to = ?, notes = ?, follow_up_date = ?, updated_at = ? WHERE id = ?",
      [nextStatus, nextAssigned, nextNotes, nextFollowUp, nowIso, input.id],
    )

    const list = await listProductInquiries()
    const updatedItem = list.inquiries.find((i) => i.id === input.id)
    return { ...list, found: true, updated: updatedItem }
  }

  const { records, storage } = await listInternalProductInquiries()
  let updatedRecord: ProductInquiry | undefined
  let found = false

  const next = records.map((item) => {
    if (item.id !== input.id) return item
    found = true
    const nextFollowUp =
      input.followUpDate !== undefined ? input.followUpDate || undefined : item.followUpDate
    const nextItem: MemoryRecord = {
      ...item,
      status: input.status ?? item.status,
      assignedTo: input.assignedTo !== undefined ? input.assignedTo : item.assignedTo,
      notes: input.notes !== undefined ? input.notes : item.notes,
      ...(nextFollowUp ? { followUpDate: nextFollowUp } : {}),
      updatedAt: nowIso,
    }
    if (!nextFollowUp) delete nextItem.followUpDate
    updatedRecord = stripInternalFields(nextItem)
    return nextItem
  })

  if (!found) {
    return { inquiries: records.map(stripInternalFields), storage, found: false }
  }

  const savedStorage = await saveCollectionRecords(next)
  return {
    inquiries: next.map(stripInternalFields),
    storage: savedStorage,
    found: true,
    updated: updatedRecord,
  }
}

export async function deleteProductInquiry(id: string): Promise<{
  inquiries: ProductInquiry[]
  storage: ProductInquiryStorageMode
}> {
  if (isSqlDatabaseConfigured()) {
    await dbQuery("DELETE FROM product_inquiries WHERE id = ?", [id])
    return listProductInquiries()
  }

  const { records } = await listInternalProductInquiries()
  const next = records.filter((item) => item.id !== id)
  const savedStorage = await saveCollectionRecords(next)
  return {
    inquiries: next.map(stripInternalFields),
    storage: getDatabaseStatus().engine === "tmp-fallback" ? "tmp" : savedStorage,
  }
}

export async function getInquiryNotificationSettings(): Promise<InquiryNotificationSettings> {
  if (isSqlDatabaseConfigured()) {
    try {
      const rows = await dbQuery("SELECT value_json FROM cms_settings WHERE setting_key = ? LIMIT 1", [
        SQL_SETTINGS_KEY,
      ])
      if (rows && rows.length > 0 && rows[0]?.value_json) {
        const parsed = inquiryNotificationSettingsSchema.safeParse(
          JSON.parse(String(rows[0].value_json)),
        )
        if (parsed.success) return parsed.data
      }
    } catch {
      // fall through cleanly to defaults
    }
    return inquiryNotificationSettingsSchema.parse({})
  }

  try {
    const { data } = await dbGetCollection<unknown>(SETTINGS_COLLECTION_KEY)
    if (data) {
      const parsed = inquiryNotificationSettingsSchema.safeParse(data)
      if (parsed.success) return parsed.data
    }
  } catch {
    // ignore
  }
  return inquiryNotificationSettingsSchema.parse({})
}

export async function saveInquiryNotificationSettings(
  input: InquiryNotificationSettings,
): Promise<InquiryNotificationSettings> {
  const validated = inquiryNotificationSettingsSchema.parse(input)
  const nowIso = new Date().toISOString()

  if (isSqlDatabaseConfigured()) {
    await dbQuery(
      `INSERT INTO cms_settings (setting_key, value_json, updated_at) VALUES (?, ?, ?) ON CONFLICT(setting_key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`,
      [SQL_SETTINGS_KEY, JSON.stringify(validated), nowIso],
    )
    return validated
  }

  await dbSetCollection(SETTINGS_COLLECTION_KEY, validated, { strictExternal: true })
  return validated
}
