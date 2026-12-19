import { getStore } from "@netlify/blobs"
import { promises as fs } from "fs"
import os from "os"
import path from "path"
import { isKvConfigured, kvGetJson, kvSetJson } from "@/lib/kv-store"

export type DatabaseEngine =
  | "neon-postgres"
  | "turso-sqlite"
  | "upstash-kv"
  | "netlify-blobs"
  | "node-fs"
  | "tmp-fallback"

export type DatabaseStatusInfo = {
  engine: DatabaseEngine
  engineLabel: string
  persistent: boolean
  isServerless: boolean
  hasExternalDb: boolean
  tablePrefix: string
}

type SqlParam = string | number | boolean | null | undefined

type SqlRow = Record<string, unknown>

type SqlDriver = {
  kind: "postgres" | "sqlite"
  engine: "neon-postgres" | "turso-sqlite"
  query: (sql: string, params?: SqlParam[]) => Promise<SqlRow[]>
  batch?: (statements: Array<{ sql: string; params?: SqlParam[] }>) => Promise<SqlRow[][]>
}

const LOCAL_DB_PATH = path.join(process.cwd(), "data", "nexapath-db.json")
const TMP_DB_PATH = path.join(os.tmpdir(), "nexapath-db.json")
const KV_DB_PREFIX = "nexapath:db:v1:"
const NETLIFY_BLOBS_STORE = "nexapath-db"

type LocalDbEnvelope = {
  meta: Record<string, string>
  collections: Record<string, unknown>
}

type GlobalDbState = {
  schemaPromise: Promise<void> | null
  schemaEngineKey: string
  blobsAvailable: boolean | null
  localEnvelope: LocalDbEnvelope | null
  localFilePath: string
  localMtimeMs: number
  localWriteChain: Promise<void>
}

const globalForDb = globalThis as unknown as {
  __nexapathDbState?: GlobalDbState
}

const dbState: GlobalDbState =
  globalForDb.__nexapathDbState ||
  (globalForDb.__nexapathDbState = {
    schemaPromise: null,
    schemaEngineKey: "",
    blobsAvailable: null,
    localEnvelope: null,
    localFilePath: "",
    localMtimeMs: 0,
    localWriteChain: Promise.resolve(),
  })

function hasExplicitBlobsContext(): boolean {
  const g = globalThis as { netlifyBlobsContext?: unknown }
  return Boolean(process.env.NETLIFY_BLOBS_CONTEXT || g.netlifyBlobsContext)
}

function tryOpenNetlifyBlobStore() {
  if (!hasExplicitBlobsContext() && !process.env.NETLIFY && !dbState.blobsAvailable) {
    return null
  }
  try {
    const store = getStore({ name: NETLIFY_BLOBS_STORE, consistency: "strong" })
    dbState.blobsAvailable = true
    return store
  } catch {
    return null
  }
}

function withLocalDbWriteLock<T>(fn: () => Promise<T>): Promise<T> {
  const previous = dbState.localWriteChain || Promise.resolve()
  const run = previous.then(fn, fn)
  dbState.localWriteChain = run.then(
    () => undefined,
    () => undefined,
  )
  return run
}

function isServerlessEnv(): boolean {
  return Boolean(
    process.env.VERCEL ||
      process.env.NETLIFY ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.NEXT_RUNTIME === "edge",
  )
}

function getNeonConnectionString(): string {
  const candidates = [
    process.env.NETLIFY_DB_URL,
    process.env.NETLIFY_DATABASE_URL,
    process.env.NEON_DATABASE_URL,
    process.env.DATABASE_URL,
    process.env.POSTGRES_URL,
    process.env.POSTGRES_PRISMA_URL,
  ]
  for (const raw of candidates) {
    const val = (raw || "").trim()
    if (!val) continue
    if (/^postgres(ql)?:\/\//i.test(val)) {
      return val
    }
  }
  return ""
}

function resolveNeonHttpEndpoint(connStr: string): string | null {
  const explicit = (process.env.NEON_HTTP_URL || "").trim()
  if (explicit) return explicit.replace(/\/+$/, "")

  try {
    const parsed = new URL(connStr)
    const host = parsed.hostname
    if (!host) return null
    const isExplicitNetlifyOrNeon =
      Boolean(process.env.NETLIFY_DB_URL?.trim()) ||
      Boolean(process.env.NETLIFY_DATABASE_URL?.trim()) ||
      Boolean(process.env.NEON_DATABASE_URL?.trim()) ||
      host.includes("neon.tech") ||
      host.includes("neon.database")
    if (!isExplicitNetlifyOrNeon) {
      return null
    }
    return `https://${host}/sql`
  } catch {
    return null
  }
}

function getTursoConfig(): { url: string; token: string; enabled: boolean } {
  const rawUrl = (process.env.TURSO_DATABASE_URL || process.env.LIBSQL_URL || "").trim()
  const token = (process.env.TURSO_AUTH_TOKEN || process.env.LIBSQL_AUTH_TOKEN || "").trim()
  if (!rawUrl || !token) {
    return { url: "", token: "", enabled: false }
  }
  const httpUrl = rawUrl
    .replace(/^libsql:\/\//i, "https://")
    .replace(/^turso:\/\//i, "https://")
    .replace(/\/+$/, "")
  return { url: `${httpUrl}/v2/pipeline`, token, enabled: /^https?:\/\//i.test(httpUrl) }
}

function toTursoArg(val: SqlParam) {
  if (val === null || val === undefined) {
    return { type: "null" }
  }
  if (typeof val === "boolean") {
    return { type: "integer", value: val ? "1" : "0" }
  }
  if (typeof val === "number") {
    if (!Number.isFinite(val)) return { type: "null" }
    return Number.isInteger(val)
      ? { type: "integer", value: String(val) }
      : { type: "float", value: val }
  }
  return { type: "text", value: String(val) }
}

function parseTursoCell(cell: { type?: string; value?: unknown } | undefined): unknown {
  if (!cell || cell.type === "null") return null
  if (cell.type === "integer") {
    const n = Number(cell.value)
    return Number.isNaN(n) ? cell.value : n
  }
  if (cell.type === "float") {
    const n = Number(cell.value)
    return Number.isNaN(n) ? cell.value : n
  }
  return cell.value ?? null
}

function getSqlDriver(): SqlDriver | null {
  const neonConn = getNeonConnectionString()
  if (neonConn) {
    const endpoint = resolveNeonHttpEndpoint(neonConn)
    if (endpoint) {
      return {
        kind: "postgres",
        engine: "neon-postgres",
        query: async (sql: string, params: SqlParam[] = []) => {
          const normalizedParams = params.map((p) =>
            p === undefined ? null : typeof p === "boolean" ? (p ? 1 : 0) : p,
          )
          const res = await fetch(endpoint, {
            method: "POST",
            cache: "no-store",
            headers: {
              "Content-Type": "application/json",
              "Neon-Connection-String": neonConn,
              "Neon-Array-Mode": "false",
            },
            body: JSON.stringify({ query: sql, params: normalizedParams }),
          })
          const text = await res.text()
          if (!res.ok) {
            throw new Error(`PostgreSQL HTTP error (${res.status}): ${text.slice(0, 200)}`)
          }
          const parsed = text ? (JSON.parse(text) as { rows?: SqlRow[] } | SqlRow[]) : []
          if (Array.isArray(parsed)) return parsed
          if (parsed && Array.isArray(parsed.rows)) return parsed.rows
          return []
        },
      }
    }
  }

  const turso = getTursoConfig()
  if (turso.enabled) {
    const runPipeline = async (statements: Array<{ sql: string; params?: SqlParam[] }>): Promise<SqlRow[][]> => {
      const requests = [
        ...statements.map((s) => ({
          type: "execute",
          stmt: {
            sql: s.sql,
            args: (s.params || []).map(toTursoArg),
          },
        })),
        { type: "close" },
      ]
      const res = await fetch(turso.url, {
        method: "POST",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${turso.token}`,
        },
        body: JSON.stringify({ requests }),
      })
      const text = await res.text()
      if (!res.ok) {
        throw new Error(`Turso HTTP error (${res.status}): ${text.slice(0, 200)}`)
      }
      const data = JSON.parse(text) as {
        results?: Array<{
          type?: string
          error?: { message?: string }
          response?: {
            result?: {
              cols?: Array<{ name?: string }>
              rows?: Array<Array<{ type?: string; value?: unknown }>>
            }
          }
        }>
      }
      const out: SqlRow[][] = []
      const results = data.results || []
      for (let i = 0; i < statements.length; i++) {
        const entry = results[i]
        if (!entry || entry.type === "error") {
          throw new Error(entry?.error?.message || "Turso statement failed")
        }
        const cols = entry.response?.result?.cols || []
        const rawRows = entry.response?.result?.rows || []
        const mapped: SqlRow[] = rawRows.map((row) => {
          const obj: SqlRow = {}
          for (let c = 0; c < cols.length; c++) {
            const colName = cols[c]?.name || `col_${c}`
            obj[colName] = parseTursoCell(row[c])
          }
          return obj
        })
        out.push(mapped)
      }
      return out
    }

    return {
      kind: "sqlite",
      engine: "turso-sqlite",
      query: async (sql: string, params: SqlParam[] = []) => {
        const rowsList = await runPipeline([{ sql, params }])
        return rowsList[0] || []
      },
      batch: runPipeline,
    }
  }

  return null
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS db_meta (
    meta_key TEXT PRIMARY KEY,
    meta_value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS cms_projects (
    id INTEGER PRIMARY KEY,
    sort_order INTEGER NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    location TEXT NOT NULL,
    date_label TEXT,
    image TEXT NOT NULL,
    description TEXT NOT NULL,
    tags_json TEXT NOT NULL,
    url TEXT,
    featured INTEGER NOT NULL,
    badge TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS cms_jobs (
    id TEXT PRIMARY KEY,
    sort_order INTEGER NOT NULL,
    title TEXT NOT NULL,
    team TEXT NOT NULL,
    job_type TEXT NOT NULL,
    location TEXT NOT NULL,
    summary TEXT NOT NULL,
    responsibilities_json TEXT NOT NULL,
    requirements_json TEXT NOT NULL,
    status TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS cms_team_members (
    id TEXT PRIMARY KEY,
    sort_order INTEGER NOT NULL,
    name TEXT NOT NULL,
    designation TEXT NOT NULL,
    bio TEXT,
    photo TEXT NOT NULL,
    linkedin_url TEXT NOT NULL,
    card_theme TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS cms_testimonials (
    id INTEGER PRIMARY KEY,
    sort_order INTEGER NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    location TEXT NOT NULL,
    avatar TEXT NOT NULL,
    rating INTEGER NOT NULL,
    service TEXT NOT NULL,
    text_body TEXT NOT NULL,
    project TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS cms_social_links (
    id TEXT PRIMARY KEY,
    sort_order INTEGER NOT NULL,
    platform TEXT NOT NULL,
    label TEXT NOT NULL,
    url TEXT NOT NULL,
    enabled INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS cms_settings (
    setting_key TEXT PRIMARY KEY,
    value_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS admin_users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    active INTEGER NOT NULL,
    is_root INTEGER NOT NULL,
    password_hash TEXT,
    permissions_json TEXT NOT NULL,
    login_count INTEGER NOT NULL,
    last_login_at TEXT,
    last_login_location TEXT,
    last_login_ip TEXT,
    last_login_device TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS admin_access_logs (
    id TEXT PRIMARY KEY,
    sort_order INTEGER NOT NULL,
    user_id TEXT NOT NULL,
    user_name TEXT NOT NULL,
    role TEXT NOT NULL,
    status TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    ip TEXT NOT NULL,
    location TEXT NOT NULL,
    device TEXT NOT NULL,
    browser TEXT NOT NULL,
    os TEXT NOT NULL,
    reason TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS admin_change_logs (
    id TEXT PRIMARY KEY,
    sort_order INTEGER NOT NULL,
    user_id TEXT NOT NULL,
    user_name TEXT NOT NULL,
    role TEXT NOT NULL,
    action TEXT NOT NULL,
    section TEXT NOT NULL,
    summary TEXT NOT NULL,
    details TEXT,
    timestamp TEXT NOT NULL,
    ip TEXT NOT NULL,
    location TEXT NOT NULL,
    device TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS contact_inquiries (
    id TEXT PRIMARY KEY,
    reference_id TEXT NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    preferred_contact TEXT NOT NULL,
    source TEXT NOT NULL,
    status TEXT NOT NULL,
    notification_sent INTEGER NOT NULL,
    confirmation_sent INTEGER NOT NULL,
    netlify_submitted INTEGER NOT NULL,
    delivery_channels_json TEXT NOT NULL,
    delivery_note TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS product_inquiries (
    id TEXT PRIMARY KEY,
    reference_id TEXT NOT NULL,
    full_name TEXT NOT NULL,
    business_name TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT '',
    mobile_number TEXT NOT NULL,
    normalized_mobile TEXT NOT NULL,
    product TEXT NOT NULL,
    source TEXT NOT NULL,
    source_page TEXT NOT NULL,
    status TEXT NOT NULL,
    assigned_to TEXT NOT NULL,
    notes TEXT NOT NULL,
    follow_up_date TEXT,
    notification_sent INTEGER NOT NULL,
    notification_error TEXT,
    delivery_channels_json TEXT NOT NULL,
    submission_token TEXT,
    ip_hash TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
]

function adaptSqlPlaceholders(sql: string, kind: "postgres" | "sqlite"): string {
  if (kind === "sqlite") return sql
  let idx = 0
  return sql.replace(/\?/g, () => `$${++idx}`)
}

export async function ensureSqlSchema(): Promise<SqlDriver | null> {
  const driver = getSqlDriver()
  if (!driver) return null

  const engineKey = `${driver.engine}:${getNeonConnectionString() || getTursoConfig().url}`
  if (dbState.schemaPromise && dbState.schemaEngineKey === engineKey) {
    await dbState.schemaPromise
    return driver
  }

  dbState.schemaEngineKey = engineKey
  dbState.schemaPromise = (async () => {
    if (driver.batch) {
      await driver.batch(SCHEMA_STATEMENTS.map((sql) => ({ sql })))
    } else {
      for (const sql of SCHEMA_STATEMENTS) {
        await driver.query(sql)
      }
    }
    try {
      await driver.query(
        driver.kind === "postgres"
          ? "ALTER TABLE cms_team_members ADD COLUMN IF NOT EXISTS bio TEXT"
          : "ALTER TABLE cms_team_members ADD COLUMN bio TEXT",
      )
    } catch {
      // ignore if bio column already exists
    }
    try {
      await driver.query(
        driver.kind === "postgres"
          ? "ALTER TABLE cms_team_members ADD COLUMN IF NOT EXISTS card_theme TEXT"
          : "ALTER TABLE cms_team_members ADD COLUMN card_theme TEXT",
      )
    } catch {
      // ignore if card_theme column already exists
    }
    try {
      await driver.query(
        driver.kind === "postgres"
          ? "ALTER TABLE cms_projects ADD COLUMN IF NOT EXISTS badge TEXT"
          : "ALTER TABLE cms_projects ADD COLUMN badge TEXT",
      )
    } catch {
      // ignore if badge column already exists
    }
    try {
      await driver.query(
        driver.kind === "postgres"
          ? "ALTER TABLE cms_jobs ADD COLUMN IF NOT EXISTS status TEXT"
          : "ALTER TABLE cms_jobs ADD COLUMN status TEXT",
      )
    } catch {
      // ignore if status column already exists
    }
    try {
      await driver.query(
        driver.kind === "postgres"
          ? "ALTER TABLE product_inquiries ADD COLUMN IF NOT EXISTS business_name TEXT NOT NULL DEFAULT ''"
          : "ALTER TABLE product_inquiries ADD COLUMN business_name TEXT NOT NULL DEFAULT ''",
      )
    } catch {
      // ignore if business_name column already exists
    }
    try {
      await driver.query(
        driver.kind === "postgres"
          ? "ALTER TABLE product_inquiries ADD COLUMN IF NOT EXISTS city TEXT NOT NULL DEFAULT ''"
          : "ALTER TABLE product_inquiries ADD COLUMN city TEXT NOT NULL DEFAULT ''",
      )
    } catch {
      // ignore if city column already exists
    }
  })().catch((err) => {
    dbState.schemaPromise = null
    throw err
  })

  await dbState.schemaPromise
  return driver
}

export async function dbQuery(sql: string, params: SqlParam[] = []): Promise<SqlRow[] | null> {
  const driver = await ensureSqlSchema()
  if (!driver) return null
  return driver.query(adaptSqlPlaceholders(sql, driver.kind), params)
}

export async function dbBatch(statements: Array<{ sql: string; params?: SqlParam[] }>): Promise<boolean> {
  const driver = await ensureSqlSchema()
  if (!driver) return false

  if (driver.batch) {
    await driver.batch(
      statements.map((s) => ({
        sql: adaptSqlPlaceholders(s.sql, driver.kind),
        params: s.params || [],
      })),
    )
    return true
  }

  for (const s of statements) {
    await driver.query(adaptSqlPlaceholders(s.sql, driver.kind), s.params || [])
  }
  return true
}

export function isSqlDatabaseConfigured(): boolean {
  return getSqlDriver() !== null
}

export function getDatabaseStatus(): DatabaseStatusInfo {
  const serverless = isServerlessEnv()
  const driver = getSqlDriver()
  if (driver?.engine === "neon-postgres") {
    return {
      engine: "neon-postgres",
      engineLabel: "PostgreSQL (Neon / Netlify DB)",
      persistent: true,
      isServerless: serverless,
      hasExternalDb: true,
      tablePrefix: "cms_*, admin_*, contact_inquiries, product_inquiries",
    }
  }
  if (driver?.engine === "turso-sqlite") {
    return {
      engine: "turso-sqlite",
      engineLabel: "SQLite Edge DB (Turso)",
      persistent: true,
      isServerless: serverless,
      hasExternalDb: true,
      tablePrefix: "cms_*, admin_*, contact_inquiries, product_inquiries",
    }
  }
  if (isKvConfigured()) {
    return {
      engine: "upstash-kv",
      engineLabel: "Upstash Redis / Vercel KV",
      persistent: true,
      isServerless: serverless,
      hasExternalDb: true,
      tablePrefix: KV_DB_PREFIX,
    }
  }
  if (hasExplicitBlobsContext() || dbState.blobsAvailable || tryOpenNetlifyBlobStore() !== null) {
    return {
      engine: "netlify-blobs",
      engineLabel: "Netlify Blobs Persistent Storage",
      persistent: true,
      isServerless: serverless,
      hasExternalDb: true,
      tablePrefix: `store:${NETLIFY_BLOBS_STORE}`,
    }
  }
  if (!serverless) {
    return {
      engine: "node-fs",
      engineLabel: "Node.js Local Database (data/nexapath-db.json)",
      persistent: true,
      isServerless: false,
      hasExternalDb: false,
      tablePrefix: "data/nexapath-db.json",
    }
  }
  return {
    engine: "tmp-fallback",
    engineLabel: "Temporary Serverless Store (Connect Free Cloud DB)",
    persistent: false,
    isServerless: true,
    hasExternalDb: false,
    tablePrefix: "/tmp",
  }
}

async function readLocalDbEnvelope(): Promise<{
  envelope: LocalDbEnvelope
  storage: "node-fs" | "tmp-fallback"
}> {
  const candidates = isServerlessEnv()
    ? [
        { filePath: TMP_DB_PATH, storage: "tmp-fallback" as const },
        { filePath: LOCAL_DB_PATH, storage: "node-fs" as const },
      ]
    : [
        { filePath: LOCAL_DB_PATH, storage: "node-fs" as const },
        { filePath: TMP_DB_PATH, storage: "tmp-fallback" as const },
      ]

  for (const candidate of candidates) {
    try {
      const stat = await fs.stat(candidate.filePath)
      if (
        dbState.localEnvelope &&
        dbState.localFilePath === candidate.filePath &&
        dbState.localMtimeMs === stat.mtimeMs
      ) {
        return {
          envelope: dbState.localEnvelope,
          storage: !isServerlessEnv() && candidate.storage === "node-fs" ? "node-fs" : candidate.storage,
        }
      }

      const raw = await fs.readFile(candidate.filePath, "utf8")
      const parsed = JSON.parse(raw) as Partial<LocalDbEnvelope>
      const envelope: LocalDbEnvelope = {
        meta: parsed?.meta && typeof parsed.meta === "object" ? parsed.meta : {},
        collections:
          parsed?.collections && typeof parsed.collections === "object" ? parsed.collections : {},
      }
      dbState.localEnvelope = envelope
      dbState.localFilePath = candidate.filePath
      dbState.localMtimeMs = stat.mtimeMs
      return {
        envelope,
        storage: !isServerlessEnv() && candidate.storage === "node-fs" ? "node-fs" : candidate.storage,
      }
    } catch {
      // try next location
    }
  }

  if (dbState.localEnvelope) {
    return {
      envelope: dbState.localEnvelope,
      storage: isServerlessEnv() ? "tmp-fallback" : "node-fs",
    }
  }

  return {
    envelope: { meta: {}, collections: {} },
    storage: isServerlessEnv() ? "tmp-fallback" : "node-fs",
  }
}

async function writeLocalDbEnvelope(envelope: LocalDbEnvelope): Promise<"node-fs" | "tmp-fallback"> {
  dbState.localEnvelope = envelope
  const payload = JSON.stringify(envelope, null, 2) + "\n"

  try {
    await fs.mkdir(path.dirname(LOCAL_DB_PATH), { recursive: true })
    await fs.writeFile(LOCAL_DB_PATH, payload, "utf8")
    const st = await fs.stat(LOCAL_DB_PATH).catch(() => null)
    dbState.localFilePath = LOCAL_DB_PATH
    dbState.localMtimeMs = st?.mtimeMs || Date.now()
    try {
      await fs.unlink(TMP_DB_PATH)
    } catch {
      // ignore
    }
    return "node-fs"
  } catch {
    try {
      await fs.writeFile(TMP_DB_PATH, payload, "utf8")
      const st = await fs.stat(TMP_DB_PATH).catch(() => null)
      dbState.localFilePath = TMP_DB_PATH
      dbState.localMtimeMs = st?.mtimeMs || Date.now()
    } catch {
      // keep memory envelope
    }
    return "tmp-fallback"
  }
}

export async function dbGetCollection<T>(key: string): Promise<{ data: T | null; engine: DatabaseEngine }> {
  const status = getDatabaseStatus()

  if (status.engine === "upstash-kv") {
    const val = await kvGetJson<T>(`${KV_DB_PREFIX}${key}`)
    return { data: val, engine: "upstash-kv" }
  }

  if (status.engine === "netlify-blobs") {
    const store = tryOpenNetlifyBlobStore()
    if (store) {
      try {
        const val = (await store.get(`${KV_DB_PREFIX}${key}`, {
          type: "json",
          consistency: "strong",
        })) as T | null
        return { data: val ?? null, engine: "netlify-blobs" }
      } catch {
        // Fall through cleanly if Blobs read hits transient error
      }
    }
  }

  const { envelope, storage } = await readLocalDbEnvelope()
  const val = (envelope.collections[key] as T | undefined) ?? null
  return { data: val, engine: storage }
}

export async function dbSetCollection<T>(
  key: string,
  value: T,
  options?: { strictExternal?: boolean },
): Promise<DatabaseEngine> {
  if (isKvConfigured()) {
    const ok = await kvSetJson(`${KV_DB_PREFIX}${key}`, value)
    if (ok) return "upstash-kv"
    if (options?.strictExternal) {
      throw new Error(`Failed to persist "${key}" changes to Upstash Redis / KV database.`)
    }
  }

  const blobStore = tryOpenNetlifyBlobStore()
  if (blobStore) {
    try {
      await blobStore.setJSON(`${KV_DB_PREFIX}${key}`, value)
      return "netlify-blobs"
    } catch (err) {
      if (options?.strictExternal) {
        throw new Error(
          err instanceof Error
            ? `Failed to persist "${key}" changes to Netlify Blobs: ${err.message}`
            : `Failed to persist "${key}" changes to Netlify Blobs storage.`,
        )
      }
    }
  }

  return withLocalDbWriteLock(async () => {
    const { envelope } = await readLocalDbEnvelope()
    const nextEnvelope: LocalDbEnvelope = {
      meta: { ...envelope.meta, [`updated:${key}`]: new Date().toISOString() },
      collections: { ...envelope.collections, [key]: value },
    }
    return writeLocalDbEnvelope(nextEnvelope)
  })
}
