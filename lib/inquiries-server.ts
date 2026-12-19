import { randomBytes } from "crypto"
import { promises as fs } from "fs"
import path from "path"
import { z } from "zod"
import {
  dbBatch,
  dbGetCollection,
  dbQuery,
  dbSetCollection,
  getDatabaseStatus,
  isSqlDatabaseConfigured,
} from "@/lib/db"
import {
  contactInquirySchema,
  type ContactInquiry,
  type ContactSubmissionInput,
  type InquiryStatus,
} from "@/lib/inquiries-types"

const LEGACY_INQUIRIES_PATH = path.join(process.cwd(), "data", "inquiries.json")
const MAX_INQUIRIES = 300

export type InquiryStorageMode = "db" | "kv" | "repo" | "tmp"

const inquiriesArraySchema = z.array(contactInquirySchema)

let memoryCache: ContactInquiry[] | null = null

export function generateInquiryReferenceId(): string {
  const now = new Date()
  const y = String(now.getUTCFullYear()).slice(-2)
  const m = String(now.getUTCMonth() + 1).padStart(2, "0")
  const d = String(now.getUTCDate()).padStart(2, "0")
  const rand = randomBytes(2).toString("hex").toUpperCase()
  return `INQ-${y}${m}${d}-${rand}`
}

async function readLegacyInquiriesFile(): Promise<ContactInquiry[] | null> {
  try {
    const raw = await fs.readFile(LEGACY_INQUIRIES_PATH, "utf8")
    const parsed = inquiriesArraySchema.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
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

function mapSqlRowToInquiry(r: Record<string, unknown>): ContactInquiry {
  const statusRaw = String(r.status || "new")
  const status: InquiryStatus =
    statusRaw === "read" || statusRaw === "replied" ? statusRaw : "new"
  return {
    id: String(r.id || ""),
    referenceId: String(r.reference_id || ""),
    firstName: String(r.first_name || ""),
    lastName: String(r.last_name || ""),
    email: String(r.email || ""),
    phone: String(r.phone || ""),
    subject: String(r.subject || ""),
    message: String(r.message || ""),
    preferredContact: String(r.preferred_contact || "Email"),
    source: String(r.source || "contact-form"),
    status,
    notificationSent: Boolean(Number(r.notification_sent)),
    confirmationSent: Boolean(Number(r.confirmation_sent)),
    netlifySubmitted: Boolean(Number(r.netlify_submitted)),
    deliveryChannels: parseJsonArray<string>(r.delivery_channels_json, []),
    ...(r.delivery_note ? { deliveryNote: String(r.delivery_note) } : {}),
    createdAt: String(r.created_at || new Date().toISOString()),
  }
}

async function ensureSqlInquiriesSeeded(): Promise<void> {
  const metaRows = await dbQuery("SELECT meta_value FROM db_meta WHERE meta_key = ?", [
    "inquiries_seeded",
  ])
  if (metaRows && metaRows.length > 0 && String(metaRows[0]?.meta_value || "") === "1") {
    return
  }

  const now = new Date().toISOString()
  const legacy = (await readLegacyInquiriesFile()) || []
  const statements: Array<{ sql: string; params?: Array<string | number | boolean | null> }> = []

  if (legacy.length > 0) {
    const slice = legacy.slice(0, MAX_INQUIRIES)
    const placeholders = slice
      .map(() => "(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .join(", ")
    const params: Array<string | number | null> = []
    for (const item of slice) {
      params.push(
        item.id,
        item.referenceId,
        item.firstName,
        item.lastName,
        item.email,
        item.phone,
        item.subject,
        item.message,
        item.preferredContact,
        item.source,
        item.status,
        item.notificationSent ? 1 : 0,
        item.confirmationSent ? 1 : 0,
        item.netlifySubmitted ? 1 : 0,
        JSON.stringify(item.deliveryChannels || []),
        item.deliveryNote || null,
        item.createdAt,
      )
    }
    statements.push({
      sql: `INSERT INTO contact_inquiries (id, reference_id, first_name, last_name, email, phone, subject, message, preferred_contact, source, status, notification_sent, confirmation_sent, netlify_submitted, delivery_channels_json, delivery_note, created_at) VALUES ${placeholders} ON CONFLICT(id) DO NOTHING`,
      params,
    })
  }

  statements.push({
    sql: `INSERT INTO db_meta (meta_key, meta_value, updated_at) VALUES (?, ?, ?) ON CONFLICT(meta_key) DO UPDATE SET meta_value = excluded.meta_value, updated_at = excluded.updated_at`,
    params: ["inquiries_seeded", "1", now],
  })

  await dbBatch(statements)
}

export async function listContactInquiries(): Promise<{
  inquiries: ContactInquiry[]
  storage: InquiryStorageMode
}> {
  if (isSqlDatabaseConfigured()) {
    try {
      await ensureSqlInquiriesSeeded()
      const rows = await dbQuery(
        "SELECT * FROM contact_inquiries ORDER BY created_at DESC LIMIT ?",
        [MAX_INQUIRIES],
      )
      const list = (rows || []).map(mapSqlRowToInquiry)
      memoryCache = list
      return { inquiries: list, storage: "db" }
    } catch {
      // fall through cleanly if temporary DB hiccup
    }
  }

  const { data: stored, engine } = await dbGetCollection<unknown>("inquiries")
  const isPersistentCollection = engine === "upstash-kv" || engine === "netlify-blobs"
  const storage: InquiryStorageMode =
    isPersistentCollection ? "kv" : engine === "node-fs" ? "repo" : "tmp"

  if (stored) {
    const parsed = inquiriesArraySchema.safeParse(stored)
    if (parsed.success) {
      memoryCache = parsed.data
      return { inquiries: parsed.data, storage }
    }
  }

  const legacy = await readLegacyInquiriesFile()
  if (legacy) {
    memoryCache = legacy
    if (isPersistentCollection || engine === "node-fs") {
      await dbSetCollection("inquiries", legacy).catch(() => {})
    }
    return { inquiries: legacy, storage }
  }

  return { inquiries: memoryCache || [], storage }
}

async function saveContactInquiriesCollection(
  inquiries: ContactInquiry[],
): Promise<InquiryStorageMode> {
  const normalized = inquiries.slice(0, MAX_INQUIRIES)
  memoryCache = normalized
  const engine = await dbSetCollection("inquiries", normalized)
  return engine === "upstash-kv" || engine === "netlify-blobs" ? "kv" : engine === "node-fs" ? "repo" : "tmp"
}

export async function createContactInquiry(params: {
  data: ContactSubmissionInput
  referenceId: string
  notificationSent: boolean
  confirmationSent: boolean
  netlifySubmitted: boolean
  deliveryChannels: string[]
  deliveryNote?: string
}): Promise<{ inquiry: ContactInquiry; storage: InquiryStorageMode }> {
  const inquiry: ContactInquiry = {
    id: `${Date.now()}-${randomBytes(4).toString("hex")}`,
    referenceId: params.referenceId,
    firstName: params.data.firstName,
    lastName: params.data.lastName,
    email: params.data.email,
    phone: params.data.phone,
    subject: params.data.subject,
    message: params.data.message,
    preferredContact: params.data.preferredContact,
    source: params.data.source || "contact-form",
    status: "new",
    notificationSent: params.notificationSent,
    confirmationSent: params.confirmationSent,
    netlifySubmitted: params.netlifySubmitted,
    deliveryChannels: params.deliveryChannels,
    ...(params.deliveryNote ? { deliveryNote: params.deliveryNote } : {}),
    createdAt: new Date().toISOString(),
  }

  if (isSqlDatabaseConfigured()) {
    try {
      await ensureSqlInquiriesSeeded()
      await dbQuery(
        `INSERT INTO contact_inquiries (id, reference_id, first_name, last_name, email, phone, subject, message, preferred_contact, source, status, notification_sent, confirmation_sent, netlify_submitted, delivery_channels_json, delivery_note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          inquiry.id,
          inquiry.referenceId,
          inquiry.firstName,
          inquiry.lastName,
          inquiry.email,
          inquiry.phone,
          inquiry.subject,
          inquiry.message,
          inquiry.preferredContact,
          inquiry.source,
          inquiry.status,
          inquiry.notificationSent ? 1 : 0,
          inquiry.confirmationSent ? 1 : 0,
          inquiry.netlifySubmitted ? 1 : 0,
          JSON.stringify(inquiry.deliveryChannels),
          inquiry.deliveryNote || null,
          inquiry.createdAt,
        ],
      )
      memoryCache = [inquiry, ...(memoryCache || [])].slice(0, MAX_INQUIRIES)
      return { inquiry, storage: "db" }
    } catch {
      // fall through cleanly to fallback store
    }
  }

  const { inquiries } = await listContactInquiries()
  const storage = await saveContactInquiriesCollection([inquiry, ...inquiries])
  return { inquiry, storage }
}

export async function updateContactInquiryStatus(
  id: string,
  status: InquiryStatus,
): Promise<{ inquiries: ContactInquiry[]; storage: InquiryStorageMode; found: boolean }> {
  if (isSqlDatabaseConfigured()) {
    try {
      await ensureSqlInquiriesSeeded()
      const existing = await dbQuery("SELECT id FROM contact_inquiries WHERE id = ?", [id])
      if (!existing || existing.length === 0) {
        const list = await listContactInquiries()
        return { ...list, found: false }
      }
      await dbQuery("UPDATE contact_inquiries SET status = ? WHERE id = ?", [status, id])
      const list = await listContactInquiries()
      return { ...list, found: true }
    } catch {
      // fall through cleanly
    }
  }

  const { inquiries, storage } = await listContactInquiries()
  let found = false
  const next = inquiries.map((item) => {
    if (item.id === id) {
      found = true
      return { ...item, status }
    }
    return item
  })
  if (!found) {
    return { inquiries, storage, found: false }
  }
  const savedStorage = await saveContactInquiriesCollection(next)
  return { inquiries: next, storage: savedStorage, found: true }
}

export async function deleteContactInquiry(
  id: string,
): Promise<{ inquiries: ContactInquiry[]; storage: InquiryStorageMode }> {
  if (isSqlDatabaseConfigured()) {
    try {
      await ensureSqlInquiriesSeeded()
      await dbQuery("DELETE FROM contact_inquiries WHERE id = ?", [id])
      return listContactInquiries()
    } catch {
      // fall through cleanly
    }
  }

  const { inquiries } = await listContactInquiries()
  const next = inquiries.filter((item) => item.id !== id)
  const storage = await saveContactInquiriesCollection(next)
  return { inquiries: next, storage }
}

export async function clearContactInquiries(): Promise<{
  inquiries: ContactInquiry[]
  storage: InquiryStorageMode
}> {
  if (isSqlDatabaseConfigured()) {
    try {
      await ensureSqlInquiriesSeeded()
      await dbQuery("DELETE FROM contact_inquiries")
      memoryCache = []
      return { inquiries: [], storage: "db" }
    } catch {
      // fall through cleanly
    }
  }

  const storage = await saveContactInquiriesCollection([])
  return { inquiries: [], storage: getDatabaseStatus().engine === "tmp-fallback" ? "tmp" : storage }
}
