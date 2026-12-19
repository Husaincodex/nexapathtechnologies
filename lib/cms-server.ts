import { promises as fs } from "fs"
import path from "path"
import { normalizeExternalUrl, projects as defaultProjects } from "@/lib/projects"
import { jobs as defaultJobs } from "@/lib/careers"
import { teamMembers as defaultTeamMembers } from "@/lib/team"
import { testimonials as defaultTestimonials } from "@/lib/testimonials"
import { cmsDataSchema, type CmsData } from "@/lib/cms-types"
import type { AdminAccessLog, AdminChangeLog } from "@/lib/admin-users-types"
import { defaultAiChatConfig } from "@/lib/ai-chat"
import { defaultSystemStatus } from "@/lib/system-status"
import { defaultSocialLinks } from "@/lib/social-links"
import { defaultWorldClocks } from "@/lib/world-clocks"
import { defaultCtaContactConfig } from "@/lib/cta-contact"
import { defaultSiteSectionsConfig, mergeSiteSectionsConfig } from "@/lib/site-sections"
import {
  dbBatch,
  dbGetCollection,
  dbQuery,
  dbSetCollection,
  getDatabaseStatus,
  isSqlDatabaseConfigured,
  type DatabaseStatusInfo,
} from "@/lib/db"

const REPO_CMS_PATH = path.join(process.cwd(), "data", "cms.json")
const DEFAULT_GITHUB_REPO = "Mufaddal-Dhansurawala/nexapath-solution"
const DEFAULT_GITHUB_BRANCH = "master"

export type CmsStorageMode = "db" | "kv" | "repo" | "tmp"

export type CmsReadResult = {
  data: CmsData
  storage: CmsStorageMode
  updatedAt: number
  db: DatabaseStatusInfo
}

export type CmsPublishConfig = {
  repo: string
  branch: string
  githubConfigured: boolean
  kvConfigured: boolean
  sqlConfigured: boolean
  isServerless: boolean
  db: DatabaseStatusInfo
}

export type PublishCmsResult =
  | {
      ok: true
      mode: "repo" | "github" | "db"
      data: CmsData
      message: string
      storage?: CmsStorageMode
      db?: DatabaseStatusInfo
      repo?: string
      branch?: string
      commitSha?: string
      commitUrl?: string
    }
  | {
      ok: false
      needsGithubToken?: boolean
      envTokenFailed?: boolean
      error: string
      repo: string
      branch: string
      status: number
      db?: DatabaseStatusInfo
    }

export function getDefaultCmsData(): CmsData {
  return {
    projects: defaultProjects,
    jobs: defaultJobs,
    teamMembers: defaultTeamMembers,
    testimonials: defaultTestimonials,
    aiChat: defaultAiChatConfig,
    systemStatus: defaultSystemStatus,
    socialLinks: defaultSocialLinks,
    worldClocks: defaultWorldClocks,
    ctaContact: defaultCtaContactConfig,
    siteSections: defaultSiteSectionsConfig,
  }
}

export function getCmsPublishConfig(): CmsPublishConfig {
  const envRepo = process.env.GITHUB_REPO?.trim()
  const vercelRepo =
    process.env.VERCEL_GIT_REPO_OWNER && process.env.VERCEL_GIT_REPO_SLUG
      ? `${process.env.VERCEL_GIT_REPO_OWNER}/${process.env.VERCEL_GIT_REPO_SLUG}`
      : ""
  const repo = envRepo || vercelRepo || DEFAULT_GITHUB_REPO
  const branch =
    process.env.GITHUB_BRANCH?.trim() ||
    process.env.VERCEL_GIT_COMMIT_REF?.trim() ||
    DEFAULT_GITHUB_BRANCH
  const token = process.env.GITHUB_TOKEN?.trim() || process.env.GH_TOKEN?.trim() || ""
  const dbStatus = getDatabaseStatus()

  return {
    repo,
    branch,
    githubConfigured: Boolean(token),
    kvConfigured: dbStatus.hasExternalDb,
    sqlConfigured: isSqlDatabaseConfigured(),
    isServerless: dbStatus.isServerless,
    db: dbStatus,
  }
}

async function readSeedJsonFromRepoWithMeta(): Promise<{ data: CmsData; mtimeMs: number } | null> {
  try {
    const [stat, raw] = await Promise.all([
      fs.stat(REPO_CMS_PATH),
      fs.readFile(REPO_CMS_PATH, "utf8"),
    ])
    const parsed = cmsDataSchema.safeParse(JSON.parse(raw))
    if (!parsed.success) return null
    return {
      data: parsed.data,
      mtimeMs: Math.floor(stat.mtimeMs) || 0,
    }
  } catch {
    return null
  }
}

async function readSeedJsonFromRepo(): Promise<CmsData | null> {
  const res = await readSeedJsonFromRepoWithMeta()
  return res?.data || null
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

function parseJsonObject<T>(raw: unknown): T | null {
  if (raw && typeof raw === "object" && !Array.isArray(raw)) return raw as T
  if (typeof raw !== "string" || !raw.trim()) return null
  try {
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === "object" ? (parsed as T) : null
  } catch {
    return null
  }
}

type SqlStatement = { sql: string; params?: Array<string | number | boolean | null> }

function appendTableSyncStatements<T>(
  statements: SqlStatement[],
  opts: {
    table: string
    columns: string[]
    rows: T[]
    getId: (row: T) => string | number
    getValues: (row: T, idx: number) => Array<string | number | null>
  },
): void {
  const { table, columns, rows, getId, getValues } = opts
  if (rows.length === 0) {
    statements.push({ sql: `DELETE FROM ${table}` })
    return
  }

  statements.push({
    sql: `DELETE FROM ${table} WHERE id NOT IN (${rows.map(() => "?").join(", ")})`,
    params: rows.map(getId),
  })

  const placeholders = columns.map(() => "?").join(", ")
  const updateAssignments = columns
    .filter((c) => c !== "id")
    .map((c) => `${c} = excluded.${c}`)
    .join(", ")
  const upsertSql = `INSERT INTO ${table} (${columns.join(", ")}) VALUES (${placeholders}) ON CONFLICT(id) DO UPDATE SET ${updateAssignments}`

  rows.forEach((row, idx) => {
    statements.push({
      sql: upsertSql,
      params: getValues(row, idx),
    })
  })
}

async function writeCmsToSql(validated: CmsData, updatedAt = Date.now()): Promise<void> {
  const now = new Date().toISOString()
  const statements: SqlStatement[] = []

  appendTableSyncStatements(statements, {
    table: "cms_projects",
    columns: [
      "id",
      "sort_order",
      "title",
      "category",
      "location",
      "date_label",
      "image",
      "description",
      "tags_json",
      "url",
      "featured",
      "badge",
    ],
    rows: validated.projects,
    getId: (p) => p.id,
    getValues: (p, idx) => [
      p.id,
      idx,
      p.title,
      p.category || "Web",
      p.location || "",
      p.date || null,
      p.image,
      p.description,
      JSON.stringify(p.tags || []),
      p.url ? normalizeExternalUrl(p.url) || null : null,
      p.featured ? 1 : 0,
      p.badge || null,
    ],
  })

  appendTableSyncStatements(statements, {
    table: "cms_jobs",
    columns: [
      "id",
      "sort_order",
      "title",
      "team",
      "job_type",
      "location",
      "summary",
      "responsibilities_json",
      "requirements_json",
      "status",
    ],
    rows: validated.jobs,
    getId: (j) => j.id,
    getValues: (j, idx) => [
      j.id,
      idx,
      j.title,
      j.team,
      j.type,
      j.location,
      j.summary,
      JSON.stringify(j.responsibilities || []),
      JSON.stringify(j.requirements || []),
      j.status || "open",
    ],
  })

  appendTableSyncStatements(statements, {
    table: "cms_team_members",
    columns: ["id", "sort_order", "name", "designation", "bio", "photo", "linkedin_url", "card_theme"],
    rows: validated.teamMembers,
    getId: (m) => m.id,
    getValues: (m, idx) => [m.id, idx, m.name, m.designation || "", m.bio || "", m.photo, m.linkedinUrl || "", m.cardTheme || ""],
  })

  appendTableSyncStatements(statements, {
    table: "cms_testimonials",
    columns: ["id", "sort_order", "name", "role", "location", "avatar", "rating", "service", "text_body", "project"],
    rows: validated.testimonials,
    getId: (t) => t.id,
    getValues: (t, idx) => [t.id, idx, t.name, t.role, t.location, t.avatar, t.rating, t.service, t.text, t.project],
  })

  appendTableSyncStatements(statements, {
    table: "cms_social_links",
    columns: ["id", "sort_order", "platform", "label", "url", "enabled"],
    rows: validated.socialLinks,
    getId: (s) => s.id,
    getValues: (s, idx) => [s.id, idx, s.platform, s.label, s.url, s.enabled ? 1 : 0],
  })

  statements.push({
    sql: `INSERT INTO cms_settings (setting_key, value_json, updated_at) VALUES (?, ?, ?), (?, ?, ?), (?, ?, ?), (?, ?, ?), (?, ?, ?) ON CONFLICT(setting_key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`,
    params: [
      "ai_chat",
      JSON.stringify(validated.aiChat),
      now,
      "system_status",
      JSON.stringify(validated.systemStatus),
      now,
      "world_clocks",
      JSON.stringify(validated.worldClocks),
      now,
      "cta_contact",
      JSON.stringify(validated.ctaContact),
      now,
      "site_sections",
      JSON.stringify(validated.siteSections),
      now,
    ],
  })

  statements.push(
    {
      sql: `INSERT INTO db_meta (meta_key, meta_value, updated_at) VALUES (?, ?, ?) ON CONFLICT(meta_key) DO UPDATE SET meta_value = excluded.meta_value, updated_at = excluded.updated_at`,
      params: ["cms_updated_at", String(updatedAt), now],
    },
    {
      sql: `INSERT INTO db_meta (meta_key, meta_value, updated_at) VALUES (?, ?, ?) ON CONFLICT(meta_key) DO UPDATE SET meta_value = excluded.meta_value, updated_at = excluded.updated_at`,
      params: ["cms_seeded", "1", now],
    },
  )

  await dbBatch(statements)
}

async function readCmsFromSql(): Promise<{ data: CmsData; updatedAt: number } | null> {
  if (!isSqlDatabaseConfigured()) return null

  const metaRows = await dbQuery(
    "SELECT meta_key, meta_value FROM db_meta WHERE meta_key IN (?, ?)",
    ["cms_seeded", "cms_updated_at"],
  )
  const metaMap = new Map(
    (metaRows || []).map((r) => [String(r.meta_key || ""), String(r.meta_value || "")]),
  )

  if (metaMap.get("cms_seeded") !== "1") {
    const seed = (await readSeedJsonFromRepo()) || getDefaultCmsData()
    const updatedAt = Date.now()
    await writeCmsToSql(seed, updatedAt)
    return { data: seed, updatedAt }
  }

  const updatedAt = Number(metaMap.get("cms_updated_at") || 0) || Date.now()

  const [projectRows, jobRows, teamRows, testimonialRows, socialRows, settingRows] = await Promise.all([
    dbQuery(
      "SELECT id, title, category, location, date_label, image, description, tags_json, url, featured, badge FROM cms_projects ORDER BY sort_order ASC",
    ),
    dbQuery(
      "SELECT id, title, team, job_type, location, summary, responsibilities_json, requirements_json, status FROM cms_jobs ORDER BY sort_order ASC",
    ),
    dbQuery(
      "SELECT id, name, designation, bio, photo, linkedin_url, card_theme FROM cms_team_members ORDER BY sort_order ASC",
    ),
    dbQuery(
      "SELECT id, name, role, location, avatar, rating, service, text_body, project FROM cms_testimonials ORDER BY sort_order ASC",
    ),
    dbQuery(
      "SELECT id, platform, label, url, enabled FROM cms_social_links ORDER BY sort_order ASC",
    ),
    dbQuery("SELECT setting_key, value_json FROM cms_settings"),
  ])

  const settingsMap = new Map<string, string>()
  for (const row of settingRows || []) {
    settingsMap.set(String(row.setting_key || ""), String(row.value_json || ""))
  }

  const assembled = {
    projects: (projectRows || []).map((r) => ({
      id: Number(r.id),
      title: String(r.title || ""),
      category: String(r.category || "Web"),
      location: String(r.location || ""),
      ...(r.date_label ? { date: String(r.date_label) } : {}),
      image: String(r.image || "/assets/portfolio/ai_powered_saas.png"),
      description: String(r.description || ""),
      tags: parseJsonArray<string>(r.tags_json, []),
      ...(r.url ? { url: String(r.url) } : {}),
      featured: Boolean(Number(r.featured)),
      ...(r.badge === "featured" || r.badge === "coming-soon" || r.badge === "none" ? { badge: r.badge } : {}),
    })),
    jobs: (jobRows || []).map((r) => ({
      id: String(r.id || ""),
      title: String(r.title || ""),
      team: String(r.team || "Web"),
      type: String(r.job_type || "Full-time"),
      location: String(r.location || "Remote"),
      summary: String(r.summary || ""),
      responsibilities: parseJsonArray<string>(r.responsibilities_json, []),
      requirements: parseJsonArray<string>(r.requirements_json, []),
      status: r.status === "closed" ? "closed" : "open",
    })),
    teamMembers: (teamRows || []).map((r) => ({
      id: String(r.id || ""),
      name: String(r.name || ""),
      designation: String(r.designation || ""),
      ...(r.bio ? { bio: String(r.bio) } : {}),
      photo: String(r.photo || "/placeholder-user.jpg"),
      linkedinUrl: String(r.linkedin_url || ""),
      ...(r.card_theme ? { cardTheme: String(r.card_theme) } : {}),
    })),
    testimonials: (testimonialRows || []).map((r) => ({
      id: Number(r.id),
      name: String(r.name || ""),
      role: String(r.role || ""),
      location: String(r.location || "Global"),
      avatar: String(r.avatar || "/placeholder-user.jpg"),
      rating: Number(r.rating) || 5,
      service: String(r.service || "Web Engineering"),
      text: String(r.text_body || ""),
      project: String(r.project || "Custom Digital Platform"),
    })),
    socialLinks: (socialRows || []).map((r) => ({
      id: String(r.id || ""),
      platform: String(r.platform || "website"),
      label: String(r.label || "Website"),
      url: String(r.url || "https://www.nexapathtechnologies.com"),
      enabled: Boolean(Number(r.enabled ?? 1)),
    })),
    aiChat: parseJsonObject(settingsMap.get("ai_chat")) || defaultAiChatConfig,
    systemStatus: parseJsonObject(settingsMap.get("system_status")) || defaultSystemStatus,
    worldClocks: parseJsonArray(settingsMap.get("world_clocks"), defaultWorldClocks),
    ctaContact: parseJsonObject(settingsMap.get("cta_contact")) || defaultCtaContactConfig,
    siteSections: mergeSiteSectionsConfig(parseJsonObject(settingsMap.get("site_sections"))),
  }

  const parsed = cmsDataSchema.safeParse(assembled)
  if (parsed.success) return { data: parsed.data, updatedAt }
  return { data: (await readSeedJsonFromRepo()) || getDefaultCmsData(), updatedAt }
}

export async function getCmsDataWithMeta(): Promise<CmsReadResult> {
  const dbStatus = getDatabaseStatus()

  if (isSqlDatabaseConfigured()) {
    try {
      const fromSql = await readCmsFromSql()
      if (fromSql) {
        return {
          data: fromSql.data,
          storage: "db",
          updatedAt: fromSql.updatedAt,
          db: dbStatus,
        }
      }
    } catch (err) {
      console.error("[nexapath-cms] SQL read failed:", err)
      // fall through cleanly to secondary stores
    }
  }

  const { data: stored, engine } = await dbGetCollection<unknown>("cms")
  const isPersistentCollection = engine === "upstash-kv" || engine === "netlify-blobs"
  const storage: CmsStorageMode =
    isPersistentCollection ? "kv" : engine === "node-fs" ? "repo" : "tmp"

  if (stored) {
    const parsed = cmsDataSchema.safeParse(stored)
    if (parsed.success) {
      const storedUpdatedAt =
        typeof (stored as { _updatedAt?: unknown })?._updatedAt === "number"
          ? ((stored as { _updatedAt?: number })._updatedAt || 0)
          : 0
      return {
        data: {
          ...parsed.data,
          siteSections: mergeSiteSectionsConfig(parsed.data.siteSections),
        },
        storage,
        updatedAt: storedUpdatedAt,
        db: dbStatus,
      }
    }
  }

  const repoSeed = await readSeedJsonFromRepoWithMeta()
  const seed = repoSeed?.data || getDefaultCmsData()
  const seedUpdatedAt = repoSeed?.mtimeMs || 0
  if (isPersistentCollection || engine === "node-fs") {
    await dbSetCollection("cms", { ...seed, _updatedAt: seedUpdatedAt }).catch(() => {})
  }
  return {
    data: seed,
    storage,
    updatedAt: seedUpdatedAt,
    db: dbStatus,
  }
}

export async function getCmsData(): Promise<CmsData> {
  const res = await getCmsDataWithMeta()
  return res.data
}

export async function saveCmsData(
  data: CmsData,
): Promise<{ storage: CmsStorageMode; updatedAt: number; db: DatabaseStatusInfo }> {
  const validated = cmsDataSchema.parse(data)
  const dbStatus = getDatabaseStatus()
  const updatedAt = Date.now()

  if (isSqlDatabaseConfigured()) {
    await writeCmsToSql(validated, updatedAt)
    return { storage: "db", updatedAt, db: dbStatus }
  }

  const engine = await dbSetCollection(
    "cms",
    { ...validated, _updatedAt: updatedAt },
    { strictExternal: true },
  )
  const storage: CmsStorageMode =
    engine === "upstash-kv" || engine === "netlify-blobs" ? "kv" : engine === "node-fs" ? "repo" : "tmp"
  return { storage, updatedAt, db: getDatabaseStatus() }
}

function sanitizeToken(raw?: string): string {
  if (!raw) return ""
  return raw
    .trim()
    .replace(/^Bearer\s+/i, "")
    .replace(/^["']|["']$/g, "")
    .trim()
}

function resolveTargetRepoAndBranch(repoOverride?: string, branchOverride?: string) {
  const config = getCmsPublishConfig()
  const cleanRepo = repoOverride?.trim() || ""
  const cleanBranch = branchOverride?.trim() || ""
  const repo = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(cleanRepo) ? cleanRepo : config.repo
  const branch = /^[A-Za-z0-9_.\/-]+$/.test(cleanBranch) && !cleanBranch.includes("..") ? cleanBranch : config.branch
  return { repo, branch }
}

function formatGitHubWriteError(
  status: number,
  ghMessage: string,
  repo: string,
  branch: string,
  usingEnvToken = false,
): string {
  const prefix = usingEnvToken ? "Configured host GITHUB_TOKEN failed: " : ""
  const lower = ghMessage.toLowerCase()
  if (status === 401) {
    return `${prefix}GitHub token is invalid or expired. Generate a fresh token and try again.`
  }
  if (status === 403 || lower.includes("not accessible by personal access token")) {
    return `${prefix}GitHub blocked the commit (${ghMessage}) for ${repo} (${branch}). Use a Classic token with 'repo' scope OR Fine-grained Contents: Read and write.`
  }
  if (status === 404) {
    return `${prefix}Repository ${repo} or branch "${branch}" was not accessible with this token.`
  }
  return `${prefix}${ghMessage || `GitHub commit failed (HTTP ${status}).`}`
}

export type AuditPublishSnapshot = {
  updatedAt: number
  accessLogs: AdminAccessLog[]
  changeLogs: AdminChangeLog[]
}

async function parseGithubErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const errBody = (await res.json()) as { message?: string }
    if (errBody?.message) return errBody.message
  } catch {
    // ignore JSON parse issues
  }
  return fallback
}

async function commitRepoFilesToGithub(params: {
  files: Array<{ path: string; content: string }>
  message: string
  repo: string
  branch: string
  token: string
  usingEnvToken: boolean
  db: DatabaseStatusInfo
}): Promise<
  | { ok: true; commitSha?: string; commitUrl?: string }
  | {
      ok: false
      needsGithubToken?: boolean
      envTokenFailed?: boolean
      error: string
      status: number
    }
> {
  const { files, message, repo, branch, token, usingEnvToken } = params
  const githubHeaders = {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "nexapath-admin-cms",
  }
  const encodedBranch = branch
    .split("/")
    .map((seg) => encodeURIComponent(seg))
    .join("/")

  let activeBranch = branch
  let refUrl = `https://api.github.com/repos/${repo}/git/ref/heads/${encodedBranch}`
  let refRes = await fetch(refUrl, { cache: "no-store", headers: githubHeaders })

  if (refRes.status === 404) {
    // Check if the repo exists under a different default branch (e.g. main vs master) vs missing repo access
    const repoCheckRes = await fetch(`https://api.github.com/repos/${repo}`, {
      cache: "no-store",
      headers: githubHeaders,
    }).catch(() => null)
    if (repoCheckRes?.ok) {
      const repoMeta = (await repoCheckRes.json()) as { default_branch?: string }
      const defaultBranch = repoMeta?.default_branch?.trim()
      if (defaultBranch && defaultBranch !== branch) {
        const encDefault = defaultBranch.split("/").map((seg) => encodeURIComponent(seg)).join("/")
        const fallbackRefUrl = `https://api.github.com/repos/${repo}/git/ref/heads/${encDefault}`
        const fallbackRes = await fetch(fallbackRefUrl, { cache: "no-store", headers: githubHeaders })
        if (fallbackRes.ok) {
          activeBranch = defaultBranch
          refUrl = fallbackRefUrl
          refRes = fallbackRes
        }
      }
    } else if (repoCheckRes && (repoCheckRes.status === 401 || repoCheckRes.status === 403 || repoCheckRes.status === 404)) {
      const ghMsg = await parseGithubErrorMessage(
        repoCheckRes,
        `Repository ${repo} could not be accessed with this GitHub token.`,
      )
      return {
        ok: false,
        needsGithubToken: true,
        envTokenFailed: usingEnvToken,
        status: repoCheckRes.status,
        error: usingEnvToken
          ? `Configured host GITHUB_TOKEN cannot access ${repo} (${ghMsg}). Re-generate a PAT with 'Contents: Read and write' for ${repo}, or remove the stale GITHUB_TOKEN env var to rely on built-in storage / SQL DB.`
          : formatGitHubWriteError(repoCheckRes.status, ghMsg, repo, activeBranch, false),
      }
    }
  }

  if (refRes.status === 401 || refRes.status === 403 || refRes.status === 404) {
    const ghMsg = await parseGithubErrorMessage(
      refRes,
      refRes.status === 404 ? "Repository or branch not accessible" : `GitHub rejected request (HTTP ${refRes.status}).`,
    )
    return {
      ok: false,
      needsGithubToken: true,
      envTokenFailed: usingEnvToken,
      status: refRes.status,
      error: formatGitHubWriteError(refRes.status, ghMsg, repo, activeBranch, usingEnvToken),
    }
  }
  if (!refRes.ok) {
    return {
      ok: false,
      status: 502,
      error: `Unable to read branch "${activeBranch}" from GitHub (HTTP ${refRes.status}).`,
    }
  }

  const refData = (await refRes.json()) as { object?: { sha?: string } }
  const headSha = refData?.object?.sha
  if (!headSha) {
    return { ok: false, status: 502, error: `Missing HEAD commit SHA for ${repo} (${branch}).` }
  }

  const commitRes = await fetch(`https://api.github.com/repos/${repo}/git/commits/${headSha}`, {
    cache: "no-store",
    headers: githubHeaders,
  })
  if (!commitRes.ok) {
    return {
      ok: false,
      status: 502,
      error: `Unable to read commit tree from GitHub (HTTP ${commitRes.status}).`,
    }
  }
  const commitMeta = (await commitRes.json()) as { tree?: { sha?: string } }
  const baseTreeSha = commitMeta?.tree?.sha
  if (!baseTreeSha) {
    return { ok: false, status: 502, error: "GitHub commit did not return a base tree SHA." }
  }

  const treeEntries: Array<{ path: string; mode: "100644"; type: "blob"; sha: string }> = []
  for (const file of files) {
    const blobRes = await fetch(`https://api.github.com/repos/${repo}/git/blobs`, {
      method: "POST",
      cache: "no-store",
      headers: githubHeaders,
      body: JSON.stringify({ content: file.content, encoding: "utf-8" }),
    })
    if (!blobRes.ok) {
      const ghMsg = await parseGithubErrorMessage(blobRes, `GitHub blob write failed (HTTP ${blobRes.status}).`)
      const needsTokenRetry = blobRes.status === 401 || blobRes.status === 403 || blobRes.status === 404
      return {
        ok: false,
        needsGithubToken: needsTokenRetry,
        envTokenFailed: needsTokenRetry && usingEnvToken,
        status: needsTokenRetry ? blobRes.status : 502,
        error: formatGitHubWriteError(blobRes.status, ghMsg, repo, branch, usingEnvToken),
      }
    }
    const blobData = (await blobRes.json()) as { sha?: string }
    if (!blobData?.sha) {
      return { ok: false, status: 502, error: `Failed to create blob for ${file.path}.` }
    }
    treeEntries.push({ path: file.path, mode: "100644", type: "blob", sha: blobData.sha })
  }

  const newTreeRes = await fetch(`https://api.github.com/repos/${repo}/git/trees`, {
    method: "POST",
    cache: "no-store",
    headers: githubHeaders,
    body: JSON.stringify({ base_tree: baseTreeSha, tree: treeEntries }),
  })
  if (!newTreeRes.ok) {
    const ghMsg = await parseGithubErrorMessage(newTreeRes, `GitHub tree creation failed (HTTP ${newTreeRes.status}).`)
    return { ok: false, status: 502, error: ghMsg }
  }
  const newTreeData = (await newTreeRes.json()) as { sha?: string }
  if (!newTreeData?.sha) {
    return { ok: false, status: 502, error: "GitHub tree creation did not return a tree SHA." }
  }

  const newCommitRes = await fetch(`https://api.github.com/repos/${repo}/git/commits`, {
    method: "POST",
    cache: "no-store",
    headers: githubHeaders,
    body: JSON.stringify({ message, tree: newTreeData.sha, parents: [headSha] }),
  })
  if (!newCommitRes.ok) {
    const ghMsg = await parseGithubErrorMessage(newCommitRes, `GitHub commit failed (HTTP ${newCommitRes.status}).`)
    const needsTokenRetry = newCommitRes.status === 401 || newCommitRes.status === 403 || newCommitRes.status === 404
    return {
      ok: false,
      needsGithubToken: needsTokenRetry,
      envTokenFailed: needsTokenRetry && usingEnvToken,
      status: needsTokenRetry ? newCommitRes.status : 502,
      error: formatGitHubWriteError(newCommitRes.status, ghMsg, repo, branch, usingEnvToken),
    }
  }
  const newCommitData = (await newCommitRes.json()) as { sha?: string; html_url?: string }
  if (!newCommitData?.sha) {
    return { ok: false, status: 502, error: "GitHub did not return new commit SHA." }
  }

  const updateRefRes = await fetch(refUrl, {
    method: "PATCH",
    cache: "no-store",
    headers: githubHeaders,
    body: JSON.stringify({ sha: newCommitData.sha }),
  })
  if (!updateRefRes.ok) {
    const ghMsg = await parseGithubErrorMessage(updateRefRes, `GitHub branch update failed (HTTP ${updateRefRes.status}).`)
    const needsTokenRetry = updateRefRes.status === 401 || updateRefRes.status === 403 || updateRefRes.status === 404
    return {
      ok: false,
      needsGithubToken: needsTokenRetry,
      envTokenFailed: needsTokenRetry && usingEnvToken,
      status: needsTokenRetry ? updateRefRes.status : 502,
      error: formatGitHubWriteError(updateRefRes.status, ghMsg, repo, branch, usingEnvToken),
    }
  }

  const deployHook = process.env.CMS_DEPLOY_HOOK_URL?.trim()
  if (deployHook) {
    fetch(deployHook, { method: "POST" }).catch(() => {})
  }

  return {
    ok: true,
    commitSha: newCommitData.sha,
    commitUrl: newCommitData.html_url,
  }
}

export async function publishCmsPermanently(
  data: CmsData,
  options?:
    | string
    | { githubToken?: string; repo?: string; branch?: string; auditSnapshot?: AuditPublishSnapshot },
): Promise<PublishCmsResult> {
  const opts = typeof options === "string" ? { githubToken: options } : options || {}
  const validated = cmsDataSchema.parse(data)
  const localResult = await saveCmsData(validated)
  const { repo: targetRepo, branch: targetBranch } = resolveTargetRepoAndBranch(opts.repo, opts.branch)
  const explicitToken = sanitizeToken(opts.githubToken)

  if (
    (localResult.storage === "db" || localResult.storage === "kv" || localResult.storage === "repo") &&
    !explicitToken
  ) {
    return {
      ok: true,
      mode: localResult.storage === "repo" ? "repo" : "db",
      data: validated,
      storage: localResult.storage,
      db: localResult.db,
      message: `Saved directly and permanently to ${localResult.db.engineLabel}.`,
    }
  }

  const envToken = sanitizeToken(process.env.GITHUB_TOKEN || process.env.GH_TOKEN)
  const usingEnvToken = !explicitToken && Boolean(envToken)
  const token = explicitToken || envToken
  if (!token) {
    return {
      ok: false,
      needsGithubToken: true,
      repo: targetRepo,
      branch: targetBranch,
      status: 428,
      db: localResult.db,
      error:
        "No external database URL is configured on this serverless host yet. Connect free Neon / Netlify PostgreSQL (DATABASE_URL / NETLIFY_DATABASE_URL), Turso SQLite, or Upstash Redis KV in env vars for direct Node.js database persistence.",
    }
  }

  const files: Array<{ path: string; content: string }> = [
    { path: "data/cms.json", content: JSON.stringify(validated, null, 2) + "\n" },
  ]
  if (opts.auditSnapshot) {
    files.push({
      path: "data/admin-audit.json",
      content: JSON.stringify(opts.auditSnapshot, null, 2) + "\n",
    })
  }

  try {
    const commitRes = await commitRepoFilesToGithub({
      files,
      message: "chore(cms): save permanent site updates from Admin",
      repo: targetRepo,
      branch: targetBranch,
      token,
      usingEnvToken,
      db: localResult.db,
    })

    if (!commitRes.ok) {
      return {
        ...commitRes,
        repo: targetRepo,
        branch: targetBranch,
        db: localResult.db,
      }
    }

    return {
      ok: true,
      mode: "github",
      data: validated,
      storage: localResult.storage,
      db: localResult.db,
      repo: targetRepo,
      branch: targetBranch,
      commitSha: commitRes.commitSha,
      commitUrl: commitRes.commitUrl,
      message: opts.auditSnapshot
        ? `Saved site & login history permanently to ${targetRepo} (${targetBranch})!`
        : `Saved permanently to data/cms.json on ${targetRepo} (${targetBranch})!`,
    }
  } catch {
    return {
      ok: false,
      repo: targetRepo,
      branch: targetBranch,
      status: 502,
      db: localResult.db,
      error: "Network error while committing permanent changes to GitHub.",
    }
  }
}

export async function publishAuditSnapshotPermanently(
  auditSnapshot: AuditPublishSnapshot,
  options?: { githubToken?: string; repo?: string; branch?: string },
): Promise<
  | {
      ok: true
      mode: "repo" | "db" | "github"
      storage: CmsStorageMode
      db: DatabaseStatusInfo
      repo?: string
      branch?: string
      commitSha?: string
      commitUrl?: string
      message: string
    }
  | {
      ok: false
      needsGithubToken?: boolean
      envTokenFailed?: boolean
      error: string
      repo: string
      branch: string
      status: number
      db?: DatabaseStatusInfo
    }
> {
  const dbStatus = getDatabaseStatus()
  const storage: CmsStorageMode =
    dbStatus.engine === "neon-postgres" || dbStatus.engine === "turso-sqlite"
      ? "db"
      : dbStatus.engine === "upstash-kv" || dbStatus.engine === "netlify-blobs"
        ? "kv"
        : dbStatus.engine === "node-fs"
          ? "repo"
          : "tmp"
  const { repo: targetRepo, branch: targetBranch } = resolveTargetRepoAndBranch(
    options?.repo,
    options?.branch,
  )
  const explicitToken = sanitizeToken(options?.githubToken)

  if ((storage === "db" || storage === "kv" || storage === "repo") && !explicitToken) {
    return {
      ok: true,
      mode: storage === "repo" ? "repo" : "db",
      storage,
      db: dbStatus,
      message: `Login history is already saved permanently in ${dbStatus.engineLabel}.`,
    }
  }

  const envToken = sanitizeToken(process.env.GITHUB_TOKEN || process.env.GH_TOKEN)
  const usingEnvToken = !explicitToken && Boolean(envToken)
  const token = explicitToken || envToken
  if (!token) {
    return {
      ok: false,
      needsGithubToken: true,
      repo: targetRepo,
      branch: targetBranch,
      status: 428,
      db: dbStatus,
      error:
        "No external database URL is configured on this serverless host yet. Connect free Neon / Netlify PostgreSQL or enter a GitHub token to commit data/admin-audit.json permanently.",
    }
  }

  try {
    const commitRes = await commitRepoFilesToGithub({
      files: [
        {
          path: "data/admin-audit.json",
          content: JSON.stringify(auditSnapshot, null, 2) + "\n",
        },
      ],
      message: "chore(audit): save admin login & audit history permanently",
      repo: targetRepo,
      branch: targetBranch,
      token,
      usingEnvToken,
      db: dbStatus,
    })

    if (!commitRes.ok) {
      return {
        ...commitRes,
        repo: targetRepo,
        branch: targetBranch,
        db: dbStatus,
      }
    }

    return {
      ok: true,
      mode: "github",
      storage,
      db: dbStatus,
      repo: targetRepo,
      branch: targetBranch,
      commitSha: commitRes.commitSha,
      commitUrl: commitRes.commitUrl,
      message: `Saved login history permanently to data/admin-audit.json on ${targetRepo} (${targetBranch})!`,
    }
  } catch {
    return {
      ok: false,
      repo: targetRepo,
      branch: targetBranch,
      status: 502,
      db: dbStatus,
      error: "Network error while saving login history permanently to GitHub.",
    }
  }
}
