"use client"

import { useCallback, useEffect, useRef, useState, type DragEvent, type FormEvent } from "react"
import Link from "next/link"
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Bell,
  Bot,
  Briefcase,
  CheckCircle2,
  Clock,
  Cloud,
  Database,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  GripVertical,
  Home,
  Info,
  Layers,
  LayoutGrid,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MessageSquareQuote,
  Phone,
  Plus,
  Power,
  RotateCcw,
  Save,
  Search,
  Server,
  Share2,
  Shield,
  Smartphone,
  Sparkles,
  Star,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { AdminOverviewPanel } from "@/components/admin-overview-charts"
import { SocialPlatformIcon } from "@/components/social-icons"
import { SocialLinksBar } from "@/components/social-links-bar"
import { CountryFlag } from "@/components/country-flag"
import { FooterWorldWatches } from "@/components/footer-world-watches"
import { TeamPhotoEditor } from "@/components/team-photo-editor"
import { TeamMemberCard } from "@/components/team-member-card"
import { PortfolioImageEditor } from "@/components/portfolio-image-editor"
import { SystemStatusPill } from "@/components/system-status-pill"
import { AdminWebsiteInquiriesPanel } from "@/components/admin-website-inquiries-panel"
import { AdminCtaContactPanel } from "@/components/admin-cta-contact-panel"
import { AdminSmtpPanel } from "@/components/admin-smtp-panel"
import { AdminSiteSectionsPanel, type SiteSectionSubTab } from "@/components/admin-site-sections-panel"
import { defaultCtaContactConfig, type CtaContactConfig } from "@/lib/cta-contact"
import { defaultSiteSectionsConfig, type SiteSectionsConfig } from "@/lib/site-sections"
import type { PublicSmtpConfig } from "@/lib/smtp-config-types"
import logo from "@/public/logo.png"
import type { CmsData } from "@/lib/cms-types"
import { defaultAiChatConfig, type AiChatConfig } from "@/lib/ai-chat"
import {
  defaultSocialLinks,
  getSocialPlatformMeta,
  sanitizeSocialHref,
  SOCIAL_PLATFORMS,
  type SocialLinkItem,
  type SocialPlatform,
} from "@/lib/social-links"
import {
  COUNTRY_FLAG_OPTIONS,
  defaultWorldClocks,
  getUtcOffsetDisplay,
  isValidIanaTimeZone,
  sanitizeCustomFlagUrl,
  WORLD_CLOCK_PRESETS,
  type CountryFlagCode,
  type WorldClockItem,
  type WorldClockPreset,
} from "@/lib/world-clocks"
import type { ContactInquiry, InquiryStatus } from "@/lib/inquiries-types"
import type {
  InquiryNotificationSettings,
  ProductInquiry,
  ProductInquiryStatus,
} from "@/lib/product-inquiries-types"
import {
  normalizeExternalUrl,
  PROJECT_BADGE_META,
  resolveProjectBadge,
  type Project,
  type ProjectBadge,
} from "@/lib/projects"
import { JOB_STATUS_META, resolveJobStatus, type Job, type JobStatus } from "@/lib/careers"
import { getTeamCardTheme, TEAM_CARD_THEMES, type TeamMember } from "@/lib/team"
import type { Testimonial } from "@/lib/testimonials"
import type {
  AdminAccessLog,
  AdminChangeLog,
  PublicAdminUser,
} from "@/lib/admin-users-types"
import {
  broadcastCmsSync,
  DEFAULT_CMS_DATA,
  readLocalCmsDraftMeta,
  useCmsData,
  writeLocalCmsOverride,
} from "@/lib/use-cms"
import { cn } from "@/lib/utils"

type AdminTab = "overview" | "siteSections" | "projects" | "jobs" | "team" | "testimonials" | "aiChat" | "socialLinks" | "worldClocks" | "ctaContact" | "smtp" | "inquiries" | "productInquiries" | "users"

function formatAccessTimestamp(iso: string | null): string {
  if (!iso) return "Never logged in"
  const dt = new Date(iso)
  if (Number.isNaN(dt.getTime())) return iso
  return dt.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  })
}

const TESTIMONIAL_AVATAR_PRESETS = [
  "/assets/testimonials/priya-nair.jpg",
  "/assets/testimonials/daniel-okonkwo.jpg",
  "/assets/testimonials/yuki-tanaka.jpg",
  "/assets/testimonials/sofia-alvarez.jpg",
  "/assets/testimonials/marisol-vega.jpg",
  "/assets/testimonials/james-whitfield.jpg",
  "/placeholder-user.jpg",
]

const PORTFOLIO_IMAGE_PRESETS = [
  "/assets/portfolio/ai_powered_saas.png",
  "/assets/portfolio/ai_agent.png",
  "/assets/portfolio/llm_apps.png",
  "/assets/portfolio/process_automation.png",
  "/assets/portfolio/saas_platform.png",
  "/assets/portfolio/cms_platform.png",
  "/assets/portfolio/ecommerce_platform.png",
  "/assets/services/service-mobile.png",
  "/assets/services/service-web.png",
  "/assets/services/service-ai.png",
]

function compressImageToDataUrl(file: File, maxSize = 640): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error("Failed to read file"))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error("Invalid image"))
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
        const w = Math.max(1, Math.round(img.width * scale))
        const h = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement("canvas")
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext("2d")
        if (!ctx) {
          resolve(String(reader.result))
          return
        }
        ctx.drawImage(img, 0, 0, w, h)
        resolve(canvas.toDataURL("image/jpeg", 0.84))
      }
      img.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export function AdminDashboard() {
  const { setData: syncProviderCms } = useCmsData()
  const [checkingSession, setCheckingSession] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const [adminId, setAdminId] = useState("")
  const [currentUser, setCurrentUser] = useState<PublicAdminUser | null>(null)

  // Admin Login History & Audit Log state (Permanent)
  const [accessLogs, setAccessLogs] = useState<AdminAccessLog[]>([])
  const [changeLogs, setChangeLogs] = useState<AdminChangeLog[]>([])
  const [usersStorage, setUsersStorage] = useState<"db" | "repo" | "tmp" | "kv" | null>(null)
  const [logStatusFilter, setLogStatusFilter] = useState<"all" | "success" | "failed" | "blocked">("all")
  const [changeSectionFilter, setChangeSectionFilter] = useState("all")

  // Login form state
  const [loginId, setLoginId] = useState("")
  const [loginPassword, setLoginPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loginError, setLoginError] = useState("")
  const [loggingIn, setLoggingIn] = useState(false)
  const loggingOutRef = useRef<boolean>(false)

  // CMS state
  const [cms, setCms] = useState<CmsData>(DEFAULT_CMS_DATA)
  const [activeTab, setActiveTab] = useState<AdminTab>("overview")
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [adminSearch, setAdminSearch] = useState("")
  const [saving, setSaving] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [publishAuditOnly, setPublishAuditOnly] = useState(false)
  const [hasPendingPermanentSave, setHasPendingPermanentSave] = useState(false)
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string; commitUrl?: string } | null>(null)
  const [storageMode, setStorageMode] = useState<"db" | "repo" | "tmp" | "kv" | null>(null)
  const [dbStatus, setDbStatus] = useState<{
    engine: string
    engineLabel: string
    persistent: boolean
    isServerless: boolean
    hasExternalDb: boolean
  } | null>(null)
  const [publishConfig, setPublishConfig] = useState<{
    repo: string
    branch: string
    githubConfigured: boolean
    kvConfigured?: boolean
    sqlConfigured?: boolean
    isServerless: boolean
  } | null>(null)
  const [showPublishModal, setShowPublishModal] = useState(false)
  const [githubTokenInput, setGithubTokenInput] = useState("")
  const [publishModalError, setPublishModalError] = useState("")
  const [envTokenFailed, setEnvTokenFailed] = useState(false)
  const [targetRepo, setTargetRepo] = useState("Mufaddal-Dhansurawala/nexapath-solution")
  const [targetBranch, setTargetBranch] = useState("master")
  const [showTargetOptions, setShowTargetOptions] = useState(false)

  // Drag-and-drop reorder state for Projects, Careers, Team, and Testimonials
  const [draggedOrder, setDraggedOrder] = useState<{
    section: "projects" | "jobs" | "testimonials" | "team"
    index: number
  } | null>(null)
  const [dragOverOrder, setDragOverOrder] = useState<{
    section: "projects" | "jobs" | "testimonials" | "team"
    index: number
  } | null>(null)

  // Project form state
  const [editingProjectId, setEditingProjectId] = useState<number | null>(null)
  const [projTitle, setProjTitle] = useState("")
  const [projCategory, setProjCategory] = useState<Project["category"]>("AI & Automation")
  const [projLocation, setProjLocation] = useState("")
  const [projImage, setProjImage] = useState("/assets/portfolio/ai_powered_saas.png")
  const [projDescription, setProjDescription] = useState("")
  const [projTags, setProjTags] = useState("")
  const [projUrl, setProjUrl] = useState("")
  const [projFeatured, setProjFeatured] = useState(true)
  const [projBadge, setProjBadge] = useState<ProjectBadge>("none")

  // Job form state
  const [editingJobId, setEditingJobId] = useState<string | null>(null)
  const [jobSlug, setJobSlug] = useState("")
  const [jobTitle, setJobTitle] = useState("")
  const [jobTeam, setJobTeam] = useState<Job["team"]>("Web")
  const [jobType, setJobType] = useState<Job["type"]>("Full-time")
  const [jobLocation, setJobLocation] = useState("Remote")
  const [jobStatus, setJobStatus] = useState<JobStatus>("open")
  const [jobSummary, setJobSummary] = useState("")
  const [jobResponsibilities, setJobResponsibilities] = useState("")
  const [jobRequirements, setJobRequirements] = useState("")

  // Team member form state
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null)
  const [memberName, setMemberName] = useState("")
  const [memberDesignation, setMemberDesignation] = useState("")
  const [memberBio, setMemberBio] = useState("")
  const [memberPhoto, setMemberPhoto] = useState("/placeholder-user.jpg")
  const [memberLinkedin, setMemberLinkedin] = useState("")
  const [memberCardTheme, setMemberCardTheme] = useState("")

  // Testimonial form state
  const [editingTestimonialId, setEditingTestimonialId] = useState<number | null>(null)
  const [testName, setTestName] = useState("")
  const [testRole, setTestRole] = useState("")
  const [testLocation, setTestLocation] = useState("")
  const [testAvatar, setTestAvatar] = useState("/placeholder-user.jpg")
  const [testRating, setTestRating] = useState<number>(5)
  const [testService, setTestService] = useState("Web Engineering")
  const [testProject, setTestProject] = useState("")
  const [testText, setTestText] = useState("")

  // AI Chat config form state (synced automatically with loaded CMS)
  const [chatForm, setChatForm] = useState<AiChatConfig>(defaultAiChatConfig)
  const [chatPromptsText, setChatPromptsText] = useState(defaultAiChatConfig.quickPrompts.join("\n"))

  // Social Media Links form state
  const [editingSocialId, setEditingSocialId] = useState<string | null>(null)
  const [socialPlatform, setSocialPlatform] = useState<SocialPlatform>("instagram")
  const [socialLabel, setSocialLabel] = useState("Instagram")
  const [socialUrl, setSocialUrl] = useState("")
  const [socialEnabled, setSocialEnabled] = useState(true)

  // Footer World Clocks form state
  const [editingClockId, setEditingClockId] = useState<string | null>(null)
  const [clockCountry, setClockCountry] = useState("UAE")
  const [clockCity, setClockCity] = useState("Dubai")
  const [clockFlagCode, setClockFlagCode] = useState<CountryFlagCode>("ae")
  const [clockCustomFlagUrl, setClockCustomFlagUrl] = useState("")
  const [clockTimezone, setClockTimezone] = useState("Asia/Dubai")
  const [clockTzCode, setClockTzCode] = useState("GST")
  const [clockUtcOffset, setClockUtcOffset] = useState("UTC+4")
  const [clockEnabled, setClockEnabled] = useState(true)

  // Contact Inquiries inbox state
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([])
  const [inquiriesStorage, setInquiriesStorage] = useState<"db" | "repo" | "tmp" | "kv" | null>(null)
  const [emailConfigured, setEmailConfigured] = useState(false)
  const [emailProvider, setEmailProvider] = useState<string | null>(null)
  const [savingInquiries, setSavingInquiries] = useState(false)
  const [inquiryFilter, setInquiryFilter] = useState<"all" | InquiryStatus>("all")

  // Website Product Showcase Inquiries state
  const [productInquiries, setProductInquiries] = useState<ProductInquiry[]>([])
  const [productInquiriesStorage, setProductInquiriesStorage] = useState<"db" | "repo" | "tmp" | "kv" | null>(null)
  const [productInquirySettings, setProductInquirySettings] = useState<InquiryNotificationSettings>({
    notificationEmail: "",
    notificationsEnabled: true,
  })
  const [productInquiryEnvRecipient, setProductInquiryEnvRecipient] = useState("mufaddaldhansurawala@gmail.com")
  const [loadingProductInquiries, setLoadingProductInquiries] = useState(false)
  const [savingProductInquiries, setSavingProductInquiries] = useState(false)

  // Admin SMTP configuration state
  const [smtpConfig, setSmtpConfig] = useState<PublicSmtpConfig | null>(null)
  const [loadingSmtp, setLoadingSmtp] = useState(false)
  const [siteSectionsSubTab, setSiteSectionsSubTab] = useState<SiteSectionSubTab>("hero")

  useEffect(() => {
    const cfg = cms.aiChat || defaultAiChatConfig
    setChatForm(cfg)
    setChatPromptsText(cfg.quickPrompts.join("\n"))
  }, [cms.aiChat])

  const buildValidatedChatForm = (override?: Partial<AiChatConfig>): AiChatConfig => {
    const merged: AiChatConfig = { ...chatForm, ...override }
    const prompts = chatPromptsText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 8)
    return {
      ...merged,
      assistantName: merged.assistantName.trim() || defaultAiChatConfig.assistantName,
      assistantTagline: merged.assistantTagline.trim() || defaultAiChatConfig.assistantTagline,
      welcomeMessage: merged.welcomeMessage.trim() || defaultAiChatConfig.welcomeMessage,
      offlineMessage: merged.offlineMessage.trim() || defaultAiChatConfig.offlineMessage,
      systemPrompt: merged.systemPrompt.trim() || defaultAiChatConfig.systemPrompt,
      knowledgeNotes: merged.knowledgeNotes.trim(),
      quickPrompts: prompts.length > 0 ? prompts : defaultAiChatConfig.quickPrompts,
    }
  }

  const handleSaveAiChat = async (e: FormEvent) => {
    e.preventDefault()
    const nextChat = buildValidatedChatForm()
    await persistCms({ ...cms, aiChat: nextChat }, "AI Chat settings updated.")
  }

  const handleToggleAiChatOnline = async () => {
    const nextEnabled = !chatForm.enabled
    const nextChat = buildValidatedChatForm({ enabled: nextEnabled })
    setChatForm(nextChat)
    await persistCms(
      { ...cms, aiChat: nextChat },
      nextEnabled ? "AI Chat is now Online." : "AI Chat is now Offline.",
    )
  }

  const handleResetAiChat = async () => {
    setChatForm(defaultAiChatConfig)
    setChatPromptsText(defaultAiChatConfig.quickPrompts.join("\n"))
    await persistCms({ ...cms, aiChat: defaultAiChatConfig }, "AI Chat settings reset to defaults.")
  }

  const loadInquiries = async () => {
    try {
      const res = await fetch("/api/inquiries", { cache: "no-store" })
      if (res.ok) {
        const data = (await res.json()) as {
          ok?: boolean
          inquiries?: ContactInquiry[]
          storage?: "db" | "repo" | "tmp" | "kv"
          emailConfigured?: boolean
          emailProvider?: string | null
        }
        if (Array.isArray(data.inquiries)) setInquiries(data.inquiries)
        if (data.storage) setInquiriesStorage(data.storage)
        setEmailConfigured(Boolean(data.emailConfigured))
        setEmailProvider(data.emailProvider ?? null)
      }
    } catch {
      // ignore
    }
  }

  const loadProductInquiries = async () => {
    setLoadingProductInquiries(true)
    try {
      const res = await fetch("/api/product-inquiries", { cache: "no-store" })
      if (res.ok) {
        const data = (await res.json()) as {
          ok?: boolean
          inquiries?: ProductInquiry[]
          storage?: "db" | "repo" | "tmp" | "kv"
          settings?: InquiryNotificationSettings
          defaultEnvRecipient?: string
          emailConfigured?: boolean
          emailProvider?: string | null
        }
        if (Array.isArray(data.inquiries)) setProductInquiries(data.inquiries)
        if (data.storage) setProductInquiriesStorage(data.storage)
        if (data.settings) setProductInquirySettings(data.settings)
        if (data.defaultEnvRecipient) setProductInquiryEnvRecipient(data.defaultEnvRecipient)
        setEmailConfigured(Boolean(data.emailConfigured))
        setEmailProvider(data.emailProvider ?? null)
      }
    } catch {
      // ignore
    } finally {
      setLoadingProductInquiries(false)
    }
  }

  const loadSmtpConfig = async () => {
    setLoadingSmtp(true)
    try {
      const res = await fetch("/api/admin/smtp", { cache: "no-store" })
      if (res.ok) {
        const data = (await res.json()) as {
          ok?: boolean
          config?: PublicSmtpConfig
          emailStatus?: { configured?: boolean; provider?: string | null }
        }
        if (data.config) setSmtpConfig(data.config)
        if (data.emailStatus) {
          setEmailConfigured(Boolean(data.emailStatus.configured))
          setEmailProvider(data.emailStatus.provider ?? null)
        }
      }
    } catch {
      // ignore
    } finally {
      setLoadingSmtp(false)
    }
  }

  const loadUsersAndLogs = async () => {
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" })
      if (res.ok) {
        const data = (await res.json()) as {
          ok?: boolean
          accessLogs?: AdminAccessLog[]
          changeLogs?: AdminChangeLog[]
          storage?: "db" | "repo" | "tmp" | "kv"
        }
        if (Array.isArray(data.accessLogs)) setAccessLogs(data.accessLogs)
        if (Array.isArray(data.changeLogs)) setChangeLogs(data.changeLogs)
        if (data.storage) setUsersStorage(data.storage)
      }
    } catch {
      // ignore
    }
  }

  const loadSessionAndCms = async () => {
    try {
      const [sessRes, cmsRes] = await Promise.all([
        fetch(`/api/admin/session?t=${Date.now()}`, { cache: "no-store" }),
        fetch(`/api/cms?t=${Date.now()}`, { cache: "no-store" }),
      ])
      if (sessRes.ok) {
        const s = (await sessRes.json()) as {
          authenticated: boolean
          id?: string
          user?: PublicAdminUser
        }
        setAuthenticated(Boolean(s.authenticated))
        if (s.id) setAdminId(s.id)
        setCurrentUser(s.user || null)
        if (s.authenticated) {
          fetch("/api/cms/publish", { cache: "no-store" })
            .then((r) => (r.ok ? r.json() : null))
            .then((cfg) => {
              if (cfg?.ok) {
                setPublishConfig({
                  repo: cfg.repo,
                  branch: cfg.branch,
                  githubConfigured: Boolean(cfg.githubConfigured),
                  kvConfigured: Boolean(cfg.kvConfigured),
                  sqlConfigured: Boolean(cfg.sqlConfigured),
                  isServerless: Boolean(cfg.isServerless),
                })
                if (cfg.db) {
                  setDbStatus(cfg.db)
                  if (!cfg.db.persistent) {
                    setStorageMode("tmp")
                  } else if (cfg.db.engine === "neon-postgres" || cfg.db.engine === "turso-sqlite") {
                    setStorageMode("db")
                  } else if (cfg.db.engine === "upstash-kv" || cfg.db.engine === "netlify-blobs") {
                    setStorageMode("kv")
                  } else {
                    setStorageMode("repo")
                  }
                }
                if (cfg.repo) setTargetRepo(cfg.repo)
                if (cfg.branch) setTargetBranch(cfg.branch)
              }
            })
            .catch(() => {})
          await Promise.all([loadUsersAndLogs(), loadInquiries(), loadProductInquiries(), loadSmtpConfig()])
        }
      }
      const remoteStorage = cmsRes.headers.get("X-Nexapath-Cms-Storage")
      const remoteUpdatedAt = Number(cmsRes.headers.get("X-Nexapath-Cms-UpdatedAt") || "0") || 0
      const isRemotePersistent =
        remoteStorage === "db" || remoteStorage === "kv" || remoteStorage === "repo"
      const localDraft = readLocalCmsDraftMeta()

      if (cmsRes.ok) {
        const remote = (await cmsRes.json()) as CmsData
        if (
          localDraft &&
          !isRemotePersistent &&
          remoteStorage === "tmp" &&
          localDraft.savedAt > remoteUpdatedAt
        ) {
          setCms(localDraft.data)
          syncProviderCms(localDraft.data)
          setStorageMode("tmp")
          setHasPendingPermanentSave(true)
        } else {
          if (localDraft) writeLocalCmsOverride(null)
          setCms(remote)
          syncProviderCms(remote)
          if (
            remoteStorage === "db" ||
            remoteStorage === "kv" ||
            remoteStorage === "repo" ||
            remoteStorage === "tmp"
          ) {
            setStorageMode(remoteStorage)
            setHasPendingPermanentSave(remoteStorage === "tmp")
          }
        }
      } else if (localDraft) {
        setCms(localDraft.data)
        syncProviderCms(localDraft.data)
        setStorageMode("tmp")
        setHasPendingPermanentSave(true)
      }
    } catch {
      // ignore
    } finally {
      setCheckingSession(false)
    }
  }

  const handleLogout = useCallback(async () => {
    if (loggingOutRef.current) return
    loggingOutRef.current = true
    try {
      await fetch("/api/admin/logout", { method: "POST" })
    } catch {
      // ignore network failures while clearing client session
    }
    setAuthenticated(false)
    setAdminId("")
    setCurrentUser(null)
    setAccessLogs([])
    setChangeLogs([])
    setInquiries([])
    setProductInquiries([])
    setSmtpConfig(null)
    setNotice(null)
    setLoginError("")
    loggingOutRef.current = false
  }, [])

  useEffect(() => {
    loadSessionAndCms()
  }, [])

  const persistCms = async (next: CmsData, message: string) => {
    setSaving(true)
    setNotice(null)
    try {
      const res = await fetch("/api/cms", {
        method: "PUT",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      })
      const payload = (await res.json()) as {
        ok?: boolean
        data?: CmsData
        storage?: "db" | "repo" | "tmp" | "kv"
        updatedAt?: number
        db?: {
          engine: string
          engineLabel: string
          persistent: boolean
          isServerless: boolean
          hasExternalDb: boolean
        }
        error?: string
      }

      if (!res.ok) {
        if (res.status === 401) {
          setAuthenticated(false)
        }
        setNotice({ type: "error", text: payload.error || "Failed to save changes." })
        return false
      }

      const syncedData = payload.data || next
      const syncedAt = payload.updatedAt || Date.now()
      setCms(syncedData)
      syncProviderCms(syncedData)
      if (payload.storage) setStorageMode(payload.storage)
      if (payload.db) setDbStatus(payload.db)
      const isTmp = payload.storage === "tmp"
      setHasPendingPermanentSave(isTmp)
      // On read-only serverless hosts without external DB (`tmp`), keep session override; with persistent DB clear local draft & broadcast live sync.
      if (isTmp) {
        writeLocalCmsOverride(syncedData, syncedAt)
      } else {
        writeLocalCmsOverride(null)
        broadcastCmsSync(syncedData, syncedAt)
      }
      const dbLabel =
        payload.db?.engineLabel ||
        (payload.storage === "db"
          ? "SQL Database"
          : payload.storage === "kv"
            ? "Netlify Blobs / Cloud KV"
            : "Node.js Local Database")
      setNotice({
        type: "success",
        text: isTmp
          ? `${message} Draft saved in current session. Connect a free database or click "Save Permanently to Site".`
          : `${message} Saved directly to ${dbLabel}.`,
      })
      void loadUsersAndLogs()
      return true
    } catch {
      setNotice({ type: "error", text: "Network error while saving." })
      return false
    } finally {
      setSaving(false)
    }
  }

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault()
    setLoginError("")
    setLoggingIn(true)
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: loginId, password: loginPassword }),
      })
      const data = (await res.json()) as {
        ok?: boolean
        id?: string
        user?: PublicAdminUser
        error?: string
      }
      if (!res.ok) {
        setLoginError(data.error || "Invalid credentials")
        return
      }
      setAuthenticated(true)
      setAdminId(data.id || loginId)
      if (data.user) {
        setCurrentUser(data.user)
      }
      setLoginPassword("")
      await loadSessionAndCms()
    } catch {
      setLoginError("Unable to sign in. Please try again.")
    } finally {
      setLoggingIn(false)
    }
  }

  const handleResetDefaults = async () => {
    setSaving(true)
    setNotice(null)
    try {
      const res = await fetch("/api/cms", { method: "DELETE", cache: "no-store" })
      if (res.ok) {
        const payload = (await res.json()) as {
          data: CmsData
          storage: "db" | "repo" | "tmp" | "kv"
          updatedAt?: number
          db?: {
            engine: string
            engineLabel: string
            persistent: boolean
            isServerless: boolean
            hasExternalDb: boolean
          }
        }
        setCms(payload.data)
        syncProviderCms(payload.data)
        setStorageMode(payload.storage)
        if (payload.db) setDbStatus(payload.db)
        const isTmp = payload.storage === "tmp"
        setHasPendingPermanentSave(isTmp)
        if (isTmp) {
          writeLocalCmsOverride(payload.data, payload.updatedAt || Date.now())
        } else {
          writeLocalCmsOverride(null)
          broadcastCmsSync(payload.data, payload.updatedAt || Date.now())
        }
        setNotice({
          type: "success",
          text: isTmp
            ? 'Reset all sections to defaults in current session. Connect a free database or click "Save Permanently to Site".'
            : `Reset all sections to defaults directly in ${payload.db?.engineLabel || "Database"}.`,
        })
        void loadUsersAndLogs()
      }
    } finally {
      setSaving(false)
    }
  }

  const handlePublishPermanent = async (tokenOverride?: string, auditOnlyOverride?: boolean) => {
    const useAuditOnly = typeof auditOnlyOverride === "boolean" ? auditOnlyOverride : publishAuditOnly
    if (typeof auditOnlyOverride === "boolean") {
      setPublishAuditOnly(auditOnlyOverride)
    }
    setPublishing(true)
    if (!tokenOverride) {
      setNotice(null)
    }
    setPublishModalError("")
    setEnvTokenFailed(false)
    try {
      const res = await fetch("/api/cms/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(useAuditOnly ? { auditOnly: true } : { cms }),
          ...(targetRepo.trim() ? { repo: targetRepo.trim() } : {}),
          ...(targetBranch.trim() ? { branch: targetBranch.trim() } : {}),
          ...(tokenOverride?.trim() ? { githubToken: tokenOverride.trim() } : {}),
        }),
      })
      const payload = (await res.json()) as {
        ok?: boolean
        mode?: "repo" | "github" | "db"
        storage?: "db" | "repo" | "tmp" | "kv"
        db?: {
          engine: string
          engineLabel: string
          persistent: boolean
          isServerless: boolean
          hasExternalDb: boolean
        }
        data?: CmsData
        message?: string
        commitUrl?: string
        needsGithubToken?: boolean
        envTokenFailed?: boolean
        repo?: string
        branch?: string
        error?: string
      }

      if (res.status === 401 && !payload.needsGithubToken) {
        setShowPublishModal(false)
        void handleLogout()
        return
      }

      if (payload.needsGithubToken) {
        if (payload.db) setDbStatus(payload.db)
        if (payload.repo && payload.branch) {
          setPublishConfig((prev) => ({
            repo: payload.repo!,
            branch: payload.branch!,
            githubConfigured: Boolean(payload.envTokenFailed ?? prev?.githubConfigured),
            kvConfigured: prev?.kvConfigured,
            sqlConfigured: prev?.sqlConfigured,
            isServerless: true,
          }))
          setTargetRepo(payload.repo)
          setTargetBranch(payload.branch)
        }
        setEnvTokenFailed(Boolean(payload.envTokenFailed))
        setShowPublishModal(true)
        if (payload.error && (tokenOverride || payload.envTokenFailed || res.status === 401 || res.status === 403)) {
          setPublishModalError(payload.error)
        }
        return
      }

      if (!res.ok || !payload.ok) {
        if (showPublishModal) {
          setPublishModalError(payload.error || "Failed to save permanently.")
        } else {
          setNotice({ type: "error", text: payload.error || "Failed to save permanently." })
        }
        return
      }

      if (!useAuditOnly) {
        if (payload.data) {
          setCms(payload.data)
          syncProviderCms(payload.data)
        }
        if (payload.db) setDbStatus(payload.db)
        writeLocalCmsOverride(null)
        if (payload.data) {
          broadcastCmsSync(payload.data, Date.now())
        }
        setStorageMode(payload.storage || (payload.mode === "db" ? "db" : payload.mode === "repo" ? "repo" : null))
        setHasPendingPermanentSave(false)
      }
      setPublishAuditOnly(false)
      setShowPublishModal(false)
      setGithubTokenInput("")
      setPublishModalError("")
      setEnvTokenFailed(false)
      setNotice({
        type: "success",
        text: payload.message || "Saved permanently to site!",
        commitUrl: payload.commitUrl,
      })
      void loadUsersAndLogs()
    } catch {
      if (showPublishModal) {
        setPublishModalError("Network error while saving permanently.")
      } else {
        setNotice({ type: "error", text: "Network error while saving permanently." })
      }
    } finally {
      setPublishing(false)
    }
  }

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(cms, null, 2) + "\n"], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "cms.json"
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleExportAccessLogsCsv = () => {
    const filtered = accessLogs.filter((l) => logStatusFilter === "all" || l.status === logStatusFilter)
    const esc = (v: string) => `"${String(v || "").replace(/"/g, '""')}"`
    const rows = [
      ["Date & Time", "Status", "User Name", "User ID", "Role", "Location", "IP", "Device", "Reason"],
      ...filtered.map((l) => [
        l.timestamp,
        l.status,
        l.userName,
        l.userId,
        l.role,
        l.location,
        l.ip,
        l.device,
        l.reason || "",
      ]),
    ]
    const csv = rows.map((r) => r.map(esc).join(",")).join("\r\n") + "\r\n"
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `nexapath-login-history-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const reorderArray = <T,>(items: readonly T[], fromIdx: number, toIdx: number): T[] => {
    const copy = [...items]
    const [moved] = copy.splice(fromIdx, 1)
    copy.splice(toIdx, 0, moved)
    return copy
  }

  const reorderListByIndex = async (
    section: "projects" | "jobs" | "testimonials" | "team",
    fromIdx: number,
    toIdx: number,
  ) => {
    const source = section === "team" ? cms.teamMembers : cms[section]
    if (saving || fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= source.length || toIdx >= source.length) {
      return
    }

    let label = ""
    let nextCms: CmsData
    if (section === "projects") {
      const moved = cms.projects[fromIdx]
      label = `project "${moved.title}"`
      nextCms = { ...cms, projects: reorderArray(cms.projects, fromIdx, toIdx) }
    } else if (section === "jobs") {
      const moved = cms.jobs[fromIdx]
      label = `job "${moved.title}"`
      nextCms = { ...cms, jobs: reorderArray(cms.jobs, fromIdx, toIdx) }
    } else if (section === "team") {
      const moved = cms.teamMembers[fromIdx]
      label = `team member "${moved.name}"`
      nextCms = { ...cms, teamMembers: reorderArray(cms.teamMembers, fromIdx, toIdx) }
    } else {
      const moved = cms.testimonials[fromIdx]
      label = `testimonial from ${moved.name}`
      nextCms = { ...cms, testimonials: reorderArray(cms.testimonials, fromIdx, toIdx) }
    }

    await persistCms(nextCms, `Moved ${label} to position #${toIdx + 1}.`)
  }

  const getReorderDragProps = (section: "projects" | "jobs" | "testimonials" | "team", idx: number) => ({
    draggable: !saving,
    onDragStart: () => {
      setDraggedOrder({ section, index: idx })
      setDragOverOrder(null)
    },
    onDragOver: (e: DragEvent<HTMLElement>) => {
      if (!draggedOrder || draggedOrder.section !== section) return
      e.preventDefault()
      if (dragOverOrder?.section !== section || dragOverOrder.index !== idx) {
        setDragOverOrder({ section, index: idx })
      }
    },
    onDragLeave: () => {
      if (dragOverOrder?.section === section && dragOverOrder.index === idx) {
        setDragOverOrder(null)
      }
    },
    onDrop: (e: DragEvent<HTMLElement>) => {
      if (!draggedOrder || draggedOrder.section !== section) return
      e.preventDefault()
      const fromIdx = draggedOrder.index
      setDraggedOrder(null)
      setDragOverOrder(null)
      if (fromIdx !== idx) {
        void reorderListByIndex(section, fromIdx, idx)
      }
    },
    onDragEnd: () => {
      setDraggedOrder(null)
      setDragOverOrder(null)
    },
  })

  // --- Project CRUD ---
  const resetProjectForm = () => {
    setEditingProjectId(null)
    setProjTitle("")
    setProjCategory("Web")
    setProjLocation("")
    setProjImage("/assets/portfolio/ai_powered_saas.png")
    setProjDescription("")
    setProjTags("")
    setProjUrl("")
    setProjFeatured(true)
    setProjBadge("none")
  }

  const startEditProject = (p: Project) => {
    setEditingProjectId(p.id)
    setProjTitle(p.title)
    setProjCategory(p.category || "Web")
    setProjLocation(p.location || "")
    setProjImage(p.image)
    setProjDescription(p.description)
    setProjTags(p.tags.join(", "))
    setProjUrl(normalizeExternalUrl(p.url) || p.url || "")
    setProjFeatured(Boolean(p.featured))
    setProjBadge(resolveProjectBadge(p))
  }

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault()
    const tags = projTags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)

    const nextId =
      editingProjectId ??
      (cms.projects.length > 0 ? Math.max(...cms.projects.map((p) => p.id)) + 1 : 1)

    const cleanUrl = normalizeExternalUrl(projUrl)

    const projectItem: Project = {
      id: nextId,
      title: projTitle.trim(),
      category: projCategory || "Web",
      location: projLocation.trim(),
      image: projImage.trim() || "/assets/portfolio/ai_powered_saas.png",
      description: projDescription.trim(),
      tags,
      ...(cleanUrl ? { url: cleanUrl } : {}),
      featured: projFeatured,
      badge: projBadge,
    }

    const updatedProjects =
      editingProjectId !== null
        ? cms.projects.map((p) => (p.id === editingProjectId ? projectItem : p))
        : [projectItem, ...cms.projects]

    const ok = await persistCms(
      { ...cms, projects: updatedProjects },
      editingProjectId !== null ? "Project updated." : "Project added.",
    )
    if (ok) resetProjectForm()
  }

  const handleDeleteProject = async (id: number) => {
    const updated = cms.projects.filter((p) => p.id !== id)
    await persistCms({ ...cms, projects: updated }, "Project deleted.")
    if (editingProjectId === id) resetProjectForm()
  }

  const updateProjectBadgeQuick = async (id: number, nextBadge: ProjectBadge) => {
    const target = cms.projects.find((p) => p.id === id)
    if (!target) return
    const updatedProjects = cms.projects.map((p) =>
      p.id === id
        ? {
            ...p,
            badge: nextBadge,
            featured: nextBadge === "none" ? p.featured : true,
          }
        : p,
    )
    await persistCms(
      { ...cms, projects: updatedProjects },
      `Marked "${target.title}" as ${PROJECT_BADGE_META[nextBadge].label}.`,
    )
  }

  // --- Job CRUD ---
  const resetJobForm = () => {
    setEditingJobId(null)
    setJobSlug("")
    setJobTitle("")
    setJobTeam("Web")
    setJobType("Full-time")
    setJobLocation("Remote")
    setJobStatus("open")
    setJobSummary("")
    setJobResponsibilities("")
    setJobRequirements("")
  }

  const startEditJob = (job: Job) => {
    setEditingJobId(job.id)
    setJobSlug(job.id)
    setJobTitle(job.title)
    setJobTeam(job.team)
    setJobType(job.type)
    setJobLocation(job.location)
    setJobStatus(resolveJobStatus(job))
    setJobSummary(job.summary)
    setJobResponsibilities(job.responsibilities.join("\n"))
    setJobRequirements(job.requirements.join("\n"))
  }

  const handleSaveJob = async (e: FormEvent) => {
    e.preventDefault()
    const finalId = slugify(jobSlug || jobTitle) || `role-${Date.now()}`
    const jobItem: Job = {
      id: finalId,
      title: jobTitle.trim(),
      team: jobTeam,
      type: jobType,
      location: jobLocation.trim() || "Remote",
      status: jobStatus,
      summary: jobSummary.trim(),
      responsibilities: jobResponsibilities
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      requirements: jobRequirements
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    }

    const updatedJobs =
      editingJobId !== null
        ? cms.jobs.map((j) => (j.id === editingJobId ? jobItem : j))
        : [jobItem, ...cms.jobs]

    const ok = await persistCms(
      { ...cms, jobs: updatedJobs },
      editingJobId !== null ? "Job updated." : "Job added.",
    )
    if (ok) resetJobForm()
  }

  const toggleJobStatusQuick = async (job: Job) => {
    const current = resolveJobStatus(job)
    const nextStatus: JobStatus = current === "open" ? "closed" : "open"
    const updatedJobs = cms.jobs.map((j) =>
      j.id === job.id ? { ...j, status: nextStatus } : j,
    )
    await persistCms(
      { ...cms, jobs: updatedJobs },
      `Marked "${job.title}" as ${JOB_STATUS_META[nextStatus].label}.`,
    )
  }

  const handleDeleteJob = async (id: string) => {
    const updated = cms.jobs.filter((j) => j.id !== id)
    await persistCms({ ...cms, jobs: updated }, "Job deleted.")
    if (editingJobId === id) resetJobForm()
  }

  // --- Team Member CRUD ---
  const resetMemberForm = () => {
    setEditingMemberId(null)
    setMemberName("")
    setMemberDesignation("")
    setMemberBio("")
    setMemberPhoto("/placeholder-user.jpg")
    setMemberLinkedin("")
    setMemberCardTheme("")
  }

  const startEditMember = (m: TeamMember) => {
    setEditingMemberId(m.id)
    setMemberName(m.name)
    setMemberDesignation(m.designation)
    setMemberBio(m.bio || "")
    setMemberPhoto(m.photo)
    setMemberLinkedin(m.linkedinUrl)
    setMemberCardTheme(m.cardTheme || "")
  }

  const handleSaveMember = async (e: FormEvent) => {
    e.preventDefault()
    const memberId = editingMemberId ?? `team-${Date.now()}`
    const memberItem: TeamMember = {
      id: memberId,
      name: memberName.trim(),
      designation: memberDesignation.trim(),
      bio: memberBio.trim(),
      photo: memberPhoto.trim() || "/placeholder-user.jpg",
      linkedinUrl: memberLinkedin.trim(),
      cardTheme: memberCardTheme.trim(),
    }

    const updatedTeam =
      editingMemberId !== null
        ? cms.teamMembers.map((m) => (m.id === editingMemberId ? memberItem : m))
        : [...cms.teamMembers, memberItem]

    const ok = await persistCms(
      { ...cms, teamMembers: updatedTeam },
      editingMemberId !== null ? "Team member updated." : "Team member added.",
    )
    if (ok) resetMemberForm()
  }

  const handleDeleteMember = async (id: string) => {
    const updated = cms.teamMembers.filter((m) => m.id !== id)
    await persistCms({ ...cms, teamMembers: updated }, "Team member removed.")
    if (editingMemberId === id) resetMemberForm()
  }

  // --- Testimonial CRUD ---
  const resetTestimonialForm = () => {
    setEditingTestimonialId(null)
    setTestName("")
    setTestRole("")
    setTestLocation("")
    setTestAvatar("/placeholder-user.jpg")
    setTestRating(5)
    setTestService("Web Engineering")
    setTestProject("")
    setTestText("")
  }

  const startEditTestimonial = (item: Testimonial) => {
    setEditingTestimonialId(item.id)
    setTestName(item.name)
    setTestRole(item.role)
    setTestLocation(item.location)
    setTestAvatar(item.avatar)
    setTestRating(item.rating)
    setTestService(item.service)
    setTestProject(item.project)
    setTestText(item.text)
  }

  const handleSaveTestimonial = async (e: FormEvent) => {
    e.preventDefault()
    const nextId =
      editingTestimonialId ??
      (cms.testimonials.length > 0 ? Math.max(...cms.testimonials.map((t) => t.id)) + 1 : 1)

    const testimonialItem: Testimonial = {
      id: nextId,
      name: testName.trim(),
      role: testRole.trim(),
      location: testLocation.trim() || "Global",
      avatar: testAvatar.trim() || "/placeholder-user.jpg",
      rating: Math.min(5, Math.max(1, Math.round(Number(testRating) || 5))),
      service: testService.trim() || "Web Engineering",
      project: testProject.trim() || "Custom Digital Platform",
      text: testText.trim(),
    }

    const updatedTestimonials =
      editingTestimonialId !== null
        ? cms.testimonials.map((t) => (t.id === editingTestimonialId ? testimonialItem : t))
        : [testimonialItem, ...cms.testimonials]

    const ok = await persistCms(
      { ...cms, testimonials: updatedTestimonials },
      editingTestimonialId !== null ? "Testimonial updated." : "Testimonial added.",
    )
    if (ok) resetTestimonialForm()
  }

  const handleDeleteTestimonial = async (id: number) => {
    const updated = cms.testimonials.filter((t) => t.id !== id)
    await persistCms({ ...cms, testimonials: updated }, "Testimonial deleted.")
    if (editingTestimonialId === id) resetTestimonialForm()
  }

  // --- Social Media Links CRUD ---
  const resetSocialForm = () => {
    setEditingSocialId(null)
    setSocialPlatform("instagram")
    setSocialLabel("Instagram")
    setSocialUrl("")
    setSocialEnabled(true)
  }

  const handleSelectSocialPlatform = (nextPlatform: SocialPlatform) => {
    const prevDefault = getSocialPlatformMeta(socialPlatform).label
    const nextMeta = getSocialPlatformMeta(nextPlatform)
    setSocialPlatform(nextPlatform)
    if (!socialLabel.trim() || socialLabel.trim() === prevDefault) {
      setSocialLabel(nextMeta.label)
    }
  }

  const startEditSocial = (item: SocialLinkItem) => {
    setEditingSocialId(item.id)
    setSocialPlatform(item.platform)
    setSocialLabel(item.label)
    setSocialUrl(item.url)
    setSocialEnabled(item.enabled)
  }

  const handleSaveSocial = async (e: FormEvent) => {
    e.preventDefault()
    const cleanUrl = sanitizeSocialHref(socialUrl)
    if (!cleanUrl) {
      setNotice({
        type: "error",
        text: "Please enter a valid social link URL (e.g. https://instagram.com/yourpage).",
      })
      return
    }
    const meta = getSocialPlatformMeta(socialPlatform)
    const finalItem: SocialLinkItem = {
      id: editingSocialId || `social-${socialPlatform}-${Date.now()}`,
      platform: socialPlatform,
      label: socialLabel.trim() || meta.label,
      url: cleanUrl,
      enabled: socialEnabled,
    }
    const currentLinks = cms.socialLinks || defaultSocialLinks
    const updatedLinks = editingSocialId
      ? currentLinks.map((item) => (item.id === editingSocialId ? finalItem : item))
      : [...currentLinks, finalItem]

    const ok = await persistCms(
      { ...cms, socialLinks: updatedLinks },
      editingSocialId ? `${finalItem.label} link updated.` : `${finalItem.label} link added.`,
    )
    if (ok) resetSocialForm()
  }

  const handleToggleSocialEnabled = async (id: string) => {
    const currentLinks = cms.socialLinks || defaultSocialLinks
    const target = currentLinks.find((item) => item.id === id)
    if (!target) return
    const updatedLinks = currentLinks.map((item) =>
      item.id === id ? { ...item, enabled: !item.enabled } : item,
    )
    await persistCms(
      { ...cms, socialLinks: updatedLinks },
      `${target.label} is now ${!target.enabled ? "visible" : "hidden"} on site.`,
    )
  }

  const handleMoveSocial = async (id: string, direction: "up" | "down") => {
    const currentLinks = [...(cms.socialLinks || defaultSocialLinks)]
    const idx = currentLinks.findIndex((item) => item.id === id)
    if (idx < 0) return
    const targetIdx = direction === "up" ? idx - 1 : idx + 1
    if (targetIdx < 0 || targetIdx >= currentLinks.length) return
    const [moved] = currentLinks.splice(idx, 1)
    currentLinks.splice(targetIdx, 0, moved)
    await persistCms({ ...cms, socialLinks: currentLinks }, `Reordered ${moved.label} social link.`)
  }

  const handleDeleteSocial = async (id: string) => {
    const currentLinks = cms.socialLinks || defaultSocialLinks
    const updatedLinks = currentLinks.filter((item) => item.id !== id)
    await persistCms({ ...cms, socialLinks: updatedLinks }, "Social media link removed.")
    if (editingSocialId === id) resetSocialForm()
  }

  const handleResetSocialDefaults = async () => {
    await persistCms({ ...cms, socialLinks: defaultSocialLinks }, "Social media links reset to defaults.")
    resetSocialForm()
  }

  // --- Footer World Clocks CRUD ---
  const resetClockForm = () => {
    setEditingClockId(null)
    setClockCountry("UAE")
    setClockCity("Dubai")
    setClockFlagCode("ae")
    setClockCustomFlagUrl("")
    setClockTimezone("Asia/Dubai")
    setClockTzCode("GST")
    setClockUtcOffset("UTC+4")
    setClockEnabled(true)
  }

  const applyClockPreset = (preset: WorldClockPreset) => {
    setClockCountry(preset.country)
    setClockCity(preset.city)
    setClockFlagCode(preset.flagCode)
    setClockCustomFlagUrl("")
    setClockTimezone(preset.timezone)
    setClockTzCode(preset.tzCode)
    setClockUtcOffset(preset.utcOffset)
  }

  const handleClockTimezoneChange = (nextTz: string) => {
    setClockTimezone(nextTz)
    if (isValidIanaTimeZone(nextTz)) {
      setClockUtcOffset(getUtcOffsetDisplay(nextTz.trim()))
    }
  }

  const startEditClock = (item: WorldClockItem) => {
    setEditingClockId(item.id)
    setClockCountry(item.country)
    setClockCity(item.city)
    setClockFlagCode(item.flagCode)
    setClockCustomFlagUrl(item.customFlagUrl || "")
    setClockTimezone(item.timezone)
    setClockTzCode(item.tzCode)
    setClockUtcOffset(item.utcOffset)
    setClockEnabled(item.enabled)
  }

  const handleSaveClock = async (e: FormEvent) => {
    e.preventDefault()
    const cleanTz = clockTimezone.trim()
    if (!isValidIanaTimeZone(cleanTz)) {
      setNotice({
        type: "error",
        text: "Please enter a valid IANA timezone (e.g. Asia/Kuwait, Asia/Kolkata, Europe/London, America/New_York).",
      })
      return
    }
    const cleanCustomFlag =
      clockFlagCode === "custom" ? sanitizeCustomFlagUrl(clockCustomFlagUrl) : undefined
    const finalClock: WorldClockItem = {
      id: editingClockId || `clock-${Date.now()}`,
      country: clockCountry.trim(),
      city: clockCity.trim(),
      flagCode: clockFlagCode,
      ...(cleanCustomFlag ? { customFlagUrl: cleanCustomFlag } : {}),
      timezone: cleanTz,
      tzCode: clockTzCode.trim() || "LOCAL",
      utcOffset: clockUtcOffset.trim() || getUtcOffsetDisplay(cleanTz),
      enabled: clockEnabled,
    }
    const currentClocks = cms.worldClocks || defaultWorldClocks
    const updatedClocks = editingClockId
      ? currentClocks.map((item) => (item.id === editingClockId ? finalClock : item))
      : [...currentClocks, finalClock]

    const ok = await persistCms(
      { ...cms, worldClocks: updatedClocks },
      editingClockId
        ? `${finalClock.country} (${finalClock.city}) clock updated.`
        : `${finalClock.country} (${finalClock.city}) clock added to footer.`,
    )
    if (ok) resetClockForm()
  }

  const handleToggleClockEnabled = async (id: string) => {
    const currentClocks = cms.worldClocks || defaultWorldClocks
    const target = currentClocks.find((item) => item.id === id)
    if (!target) return
    const updatedClocks = currentClocks.map((item) =>
      item.id === id ? { ...item, enabled: !item.enabled } : item,
    )
    await persistCms(
      { ...cms, worldClocks: updatedClocks },
      `${target.country} clock is now ${!target.enabled ? "visible" : "hidden"} in footer.`,
    )
  }

  const handleMoveClock = async (id: string, direction: "up" | "down") => {
    const currentClocks = [...(cms.worldClocks || defaultWorldClocks)]
    const idx = currentClocks.findIndex((item) => item.id === id)
    if (idx < 0) return
    const targetIdx = direction === "up" ? idx - 1 : idx + 1
    if (targetIdx < 0 || targetIdx >= currentClocks.length) return
    const [moved] = currentClocks.splice(idx, 1)
    currentClocks.splice(targetIdx, 0, moved)
    await persistCms({ ...cms, worldClocks: currentClocks }, `Reordered ${moved.country} footer clock.`)
  }

  const handleDeleteClock = async (id: string) => {
    const currentClocks = cms.worldClocks || defaultWorldClocks
    const updatedClocks = currentClocks.filter((item) => item.id !== id)
    await persistCms({ ...cms, worldClocks: updatedClocks }, "Footer clock removed.")
    if (editingClockId === id) resetClockForm()
  }

  const handleResetClockDefaults = async () => {
    await persistCms(
      { ...cms, worldClocks: defaultWorldClocks },
      "Footer clocks reset to Kuwait & India defaults.",
    )
    resetClockForm()
  }

  if (checkingSession) {
    return (
      <section className="min-h-screen py-10 px-4 flex items-center justify-center bg-slate-50 dark:bg-[#040E14]">
        <div className="text-center space-y-2.5 p-6 rounded-2xl bg-white dark:bg-brand-950 border border-slate-200 dark:border-white/10 shadow-sm max-w-xs w-full">
          <img
            src={logo.src}
            alt="Nexapath Technologies Logo"
            width={44}
            height={44}
            decoding="async"
            className="w-11 h-11 rounded-xl object-cover mx-auto ring-1 ring-cyan-400/35 shadow-sm"
          />
          <p className="text-sm font-semibold text-brand-950 dark:text-white">Loading Admin...</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Transforming Ideas into Digital Excellence</p>
        </div>
      </section>
    )
  }

  if (!authenticated) {
    return (
      <section className="min-h-screen py-12 px-4 sm:px-6 flex items-center justify-center bg-slate-50 dark:bg-[#040E14]">
        <Card className="w-full max-w-md rounded-2xl bg-white dark:bg-brand-950 border border-slate-200 dark:border-white/15 shadow-lg">
          <CardHeader className="text-center space-y-2.5 pb-4">
            <img
              src={logo.src}
              alt="Nexapath Technologies Logo"
              width={48}
              height={48}
              decoding="async"
              className="w-12 h-12 rounded-xl object-cover mx-auto ring-1 ring-cyan-400/35 shadow-md"
            />
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-700 dark:text-cyan-300">
                Nexapath Technologies
              </p>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Transforming Ideas into Digital Excellence
              </p>
            </div>
            <CardTitle className="text-2xl font-bold text-brand-950 dark:text-white pt-1">
              Admin Login
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <form onSubmit={handleLogin} className="space-y-4">
              {loginError && (
                <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/30 px-4 py-3 text-sm font-medium text-red-700 dark:text-red-300">
                  {loginError}
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-id"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 mb-1.5"
                >
                  USER Name
                </label>
                <div className="relative">
                  <Shield className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    id="admin-id"
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                    placeholder="Enter User Name"
                    required
                    autoComplete="username"
                    className="h-11 pl-10 rounded-xl bg-white dark:bg-brand-900/60"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter Password"
                    required
                    autoComplete="current-password"
                    className="h-11 pl-10 pr-10 rounded-xl bg-white dark:bg-brand-900/60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-teal-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loggingIn}
                className="w-full h-11 rounded-full bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 text-white font-semibold"
              >
                {loggingIn ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            <div className="pt-3 border-t border-slate-100 dark:border-white/10 text-center">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-teal-700 dark:text-slate-400 dark:hover:text-cyan-300"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Website
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>
    )
  }

  const canPublish = true
  const canManageProjects = true
  const canManageJobs = true
  const canManageTeam = true
  const canManageTestimonials = true
  const canManageAiChat = true
  const canManageSocialLinks = true

  const aiChatEnabled = (cms.aiChat || defaultAiChatConfig).enabled
  const socialLinksList = cms.socialLinks || defaultSocialLinks
  const activeSocialCount = socialLinksList.filter((s) => s.enabled).length
  const worldClocksList = cms.worldClocks || defaultWorldClocks
  const activeClocksCount = worldClocksList.filter((c) => c.enabled).length
  const unreadInquiriesCount = inquiries.filter((i) => i.status === "new").length
  const newProductInquiriesCount = productInquiries.filter((i) => i.status === "New").length
  const adminTabs: Array<{
    id: AdminTab
    label: string
    count?: number
    badgeText?: string
    isOnline?: boolean
    icon: typeof Layers
  }> = [
    { id: "overview", label: "Dashboard", icon: Home },
    {
      id: "siteSections",
      label: "Site Sections",
      badgeText: "7 Areas",
      isOnline: true,
      icon: LayoutGrid,
    },
    { id: "projects", label: "Projects", count: cms.projects.length, icon: Layers },
    { id: "jobs", label: "Jobs / Careers", count: cms.jobs.length, icon: Briefcase },
    { id: "team", label: "About Us Team", count: cms.teamMembers.length, icon: Users },
    { id: "testimonials", label: "Testimonials", count: cms.testimonials.length, icon: MessageSquareQuote },
    {
      id: "aiChat",
      label: "AI Chat",
      badgeText: aiChatEnabled ? "Online" : "Offline",
      isOnline: aiChatEnabled,
      icon: Bot,
    },
    { id: "socialLinks", label: "Social Media", count: activeSocialCount, icon: Share2 },
    { id: "worldClocks", label: "Footer Clocks", count: activeClocksCount, icon: Clock },
    {
      id: "ctaContact",
      label: "Contact Us & CTA",
      badgeText: (cms.ctaContact || defaultCtaContactConfig).showSection !== false ? "Active" : "Hidden",
      isOnline: (cms.ctaContact || defaultCtaContactConfig).showSection !== false,
      icon: Phone,
    },
    {
      id: "smtp",
      label: "SMTP & Email",
      badgeText: emailConfigured
        ? smtpConfig?.activeSource === "admin"
          ? "Admin"
          : "Env"
        : "Setup",
      isOnline: emailConfigured,
      icon: Server,
    },
    {
      id: "productInquiries",
      label: "Product Inquiry",
      ...(newProductInquiriesCount > 0
        ? { badgeText: `${newProductInquiriesCount} new`, isOnline: true }
        : { count: productInquiries.length }),
      icon: Sparkles,
    },
    {
      id: "inquiries",
      label: "Messages",
      ...(unreadInquiriesCount > 0
        ? { badgeText: `${unreadInquiriesCount} new`, isOnline: true }
        : { count: inquiries.length }),
      icon: Mail,
    },
    { id: "users", label: "Login History", count: accessLogs.length, icon: Shield },
  ]

  const visibleTabs = adminTabs

  const selectTab = (tabId: AdminTab) => {
    setActiveTab(tabId)
    if (tabId === "users") {
      loadUsersAndLogs()
    }
    if (tabId === "inquiries") {
      void loadInquiries()
    }
    if (tabId === "productInquiries") {
      void loadProductInquiries()
    }
    if (tabId === "smtp") {
      void loadSmtpConfig()
    }
    setMobileSidebarOpen(false)
  }

  const handleUpdateProductInquiry = async (input: {
    id: string
    status?: ProductInquiryStatus
    assignedTo?: string
    notes?: string
    followUpDate?: string
  }): Promise<boolean> => {
    setSavingProductInquiries(true)
    setNotice(null)
    try {
      const res = await fetch("/api/product-inquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      })
      const payload = (await res.json()) as {
        ok?: boolean
        inquiries?: ProductInquiry[]
        error?: string
      }
      if (!res.ok || !payload.ok) {
        setNotice({ type: "error", text: payload.error || "Unable to update inquiry details." })
        return false
      }
      if (Array.isArray(payload.inquiries)) setProductInquiries(payload.inquiries)
      setNotice({ type: "success", text: "Product inquiry updated." })
      return true
    } finally {
      setSavingProductInquiries(false)
    }
  }

  const handleDeleteProductInquiry = async (id: string) => {
    setSavingProductInquiries(true)
    setNotice(null)
    try {
      const res = await fetch(`/api/product-inquiries?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      })
      const payload = (await res.json()) as {
        ok?: boolean
        inquiries?: ProductInquiry[]
        error?: string
      }
      if (!res.ok || !payload.ok) {
        setNotice({ type: "error", text: payload.error || "Unable to delete inquiry." })
        return
      }
      if (Array.isArray(payload.inquiries)) setProductInquiries(payload.inquiries)
      setNotice({ type: "success", text: "Product inquiry removed." })
    } finally {
      setSavingProductInquiries(false)
    }
  }

  const handleSaveProductInquirySettings = async (
    nextSettings: InquiryNotificationSettings,
  ): Promise<boolean> => {
    setSavingProductInquiries(true)
    setNotice(null)
    try {
      const res = await fetch("/api/product-inquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update-settings",
          ...nextSettings,
        }),
      })
      const payload = (await res.json()) as {
        ok?: boolean
        settings?: InquiryNotificationSettings
        error?: string
      }
      if (!res.ok || !payload.ok) {
        setNotice({ type: "error", text: payload.error || "Unable to save notification settings." })
        return false
      }
      if (payload.settings) setProductInquirySettings(payload.settings)
      setNotice({ type: "success", text: "Inquiry notification settings saved." })
      return true
    } finally {
      setSavingProductInquiries(false)
    }
  }

  const handleUpdateInquiryStatus = async (id: string, status: InquiryStatus) => {
    setSavingInquiries(true)
    setNotice(null)
    try {
      const res = await fetch("/api/inquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      })
      const payload = (await res.json()) as { ok?: boolean; inquiries?: ContactInquiry[]; error?: string }
      if (!res.ok || !payload.ok) {
        setNotice({ type: "error", text: payload.error || "Unable to update message status." })
        return
      }
      if (Array.isArray(payload.inquiries)) setInquiries(payload.inquiries)
    } finally {
      setSavingInquiries(false)
    }
  }

  const handleDeleteInquiry = async (id: string) => {
    setSavingInquiries(true)
    setNotice(null)
    try {
      const res = await fetch(`/api/inquiries?id=${encodeURIComponent(id)}`, { method: "DELETE" })
      const payload = (await res.json()) as { ok?: boolean; inquiries?: ContactInquiry[]; error?: string }
      if (!res.ok || !payload.ok) {
        setNotice({ type: "error", text: payload.error || "Unable to delete message." })
        return
      }
      if (Array.isArray(payload.inquiries)) setInquiries(payload.inquiries)
      setNotice({ type: "success", text: "Message removed from inbox." })
    } finally {
      setSavingInquiries(false)
    }
  }

  const handleClearInquiries = async () => {
    setSavingInquiries(true)
    setNotice(null)
    try {
      const res = await fetch("/api/inquiries?all=1", { method: "DELETE" })
      const payload = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok || !payload.ok) {
        setNotice({ type: "error", text: payload.error || "Unable to clear inbox." })
        return
      }
      setInquiries([])
      setNotice({ type: "success", text: "Inquiries inbox cleared." })
    } finally {
      setSavingInquiries(false)
    }
  }

  const handleToggleSidebar = () => {
    if (typeof window !== "undefined" && window.innerWidth >= 1024) {
      setDesktopSidebarOpen((prev) => !prev)
    } else {
      setMobileSidebarOpen((prev) => !prev)
    }
  }

  const activeTabMeta = adminTabs.find((t) => t.id === activeTab) || adminTabs[0]
  const ActiveTabIcon = activeTabMeta.icon
  const normalizedSearch = adminSearch.trim().toLowerCase()
  const searchHits = normalizedSearch
    ? [
        ...cms.projects
          .filter((p) => `${p.title} ${p.category} ${p.tags.join(" ")}`.toLowerCase().includes(normalizedSearch))
          .slice(0, 3)
          .map((p) => ({ label: p.title, section: "Projects", tab: "projects" as AdminTab })),
        ...cms.jobs
          .filter((j) => `${j.title} ${j.team} ${j.location}`.toLowerCase().includes(normalizedSearch))
          .slice(0, 3)
          .map((j) => ({ label: j.title, section: "Careers", tab: "jobs" as AdminTab })),
        ...cms.teamMembers
          .filter((m) => `${m.name} ${m.designation}`.toLowerCase().includes(normalizedSearch))
          .slice(0, 3)
          .map((m) => ({ label: m.name, section: "Team", tab: "team" as AdminTab })),
        ...cms.testimonials
          .filter((t) => `${t.name} ${t.project}`.toLowerCase().includes(normalizedSearch))
          .slice(0, 2)
          .map((t) => ({ label: `${t.name} (${t.project})`, section: "Testimonials", tab: "testimonials" as AdminTab })),
        ...inquiries
          .filter((i) => `${i.firstName} ${i.lastName} ${i.subject} ${i.email}`.toLowerCase().includes(normalizedSearch))
          .slice(0, 3)
          .map((i) => ({ label: `${i.subject} (${i.firstName})`, section: "Messages", tab: "inquiries" as AdminTab })),
        ...productInquiries
          .filter((i) => `${i.fullName} ${i.businessName || ""} ${i.city || ""} ${i.mobileNumber} ${i.referenceId} ${i.product}`.toLowerCase().includes(normalizedSearch))
          .slice(0, 3)
          .map((i) => ({
            label: `${i.fullName} · ${i.mobileNumber} (${i.product})`,
            section: "Product Inquiry",
            tab: "productInquiries" as AdminTab,
          })),
        ...socialLinksList
          .filter((s) => `${s.label} ${s.platform} ${s.url}`.toLowerCase().includes(normalizedSearch))
          .slice(0, 3)
          .map((s) => ({ label: `${s.label} Social Link`, section: "Social Media", tab: "socialLinks" as AdminTab })),
        ...worldClocksList
          .filter((c) => `${c.country} ${c.city} ${c.timezone} ${c.tzCode}`.toLowerCase().includes(normalizedSearch))
          .slice(0, 3)
          .map((c) => ({ label: `${c.country} · ${c.city}`, section: "Footer Clocks", tab: "worldClocks" as AdminTab })),
        ...(`${(cms.ctaContact || defaultCtaContactConfig).headline} ${(cms.ctaContact || defaultCtaContactConfig).contactHeroTitle || ""} ${(cms.ctaContact || defaultCtaContactConfig).contactFormTitle || ""} ${(cms.ctaContact || defaultCtaContactConfig).address} ${(cms.ctaContact || defaultCtaContactConfig).hours} ${(cms.ctaContact || defaultCtaContactConfig).email} ${(cms.ctaContact || defaultCtaContactConfig).phone} contact us details page map cta collaborate`
          .toLowerCase()
          .includes(normalizedSearch)
          ? [{ label: "Contact Us Page & CTA Settings", section: "Contact Us & CTA", tab: "ctaContact" as AdminTab }]
          : []),
        ...("smtp email mail server host port password test".includes(normalizedSearch)
          ? [{ label: "SMTP & Email Delivery Settings", section: "SMTP & Email", tab: "smtp" as AdminTab }]
          : []),
        ...("header menu navbar nav link tab hide show contact careers portfolio products services about home".includes(normalizedSearch)
          ? [{ label: "Header Menu Tabs (Hide / Show)", section: "Site Sections", tab: "siteSections" as AdminTab, sub: "header" as SiteSectionSubTab }]
          : []),
        ...("hero banner slides metrics".includes(normalizedSearch)
          ? [{ label: "Hero Banner & Slides", section: "Site Sections", tab: "siteSections" as AdminTab, sub: "hero" as SiteSectionSubTab }]
          : []),
        ...("services catalog ai web cloud app ecommerce".includes(normalizedSearch)
          ? [{ label: "Services Catalog (/services)", section: "Site Sections", tab: "siteSections" as AdminTab, sub: "services" as SiteSectionSubTab }]
          : []),
        ...("tech stack slider marquee technologies react aws".includes(normalizedSearch)
          ? [{ label: "Technology Stack & Slider", section: "Site Sections", tab: "siteSections" as AdminTab, sub: "techStack" as SiteSectionSubTab }]
          : []),
        ...("process steps workflow discovery launch scale".includes(normalizedSearch)
          ? [{ label: "Development Process Steps", section: "Site Sections", tab: "siteSections" as AdminTab, sub: "process" as SiteSectionSubTab }]
          : []),
        ...("faq questions answers accordion".includes(normalizedSearch)
          ? [{ label: "FAQ Accordion & Schema", section: "Site Sections", tab: "siteSections" as AdminTab, sub: "faq" as SiteSectionSubTab }]
          : []),
        ...("footer tagline copyright brand".includes(normalizedSearch)
          ? [{ label: "Footer Tagline & Copyright", section: "Site Sections", tab: "siteSections" as AdminTab, sub: "footer" as SiteSectionSubTab }]
          : []),
      ]
    : []

  return (
    <div className="min-h-screen flex flex-col bg-[#EEF5F7] dark:bg-[#040E14] text-slate-900 dark:text-white">
      {/* Top Navbar (Ocean Teal Admin Header) */}
      <header className="sticky top-0 z-40 h-16 bg-white dark:bg-[#06161E] border-b border-slate-200/80 dark:border-white/10 px-3 sm:px-6 flex items-center justify-between gap-2 shadow-[0_1px_12px_rgba(0,0,0,0.03)]">
        <div className="flex items-center gap-2 sm:gap-5 min-w-0">
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 shrink-0 lg:w-52">
            <img
              src={logo.src}
              alt="Nexapath Logo"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg object-cover border border-teal-200 dark:border-white/15"
            />
            <span className="text-lg sm:text-xl font-extrabold tracking-tight bg-gradient-to-r from-[#2dd4bf] to-[#0284c7] bg-clip-text text-transparent">
              Nexapath
            </span>
          </Link>

          <button
            type="button"
            onClick={handleToggleSidebar}
            aria-label="Toggle admin sidebar"
            className="p-1.5 sm:p-2 rounded-lg text-slate-500 hover:text-teal-600 hover:bg-teal-50 dark:text-slate-300 dark:hover:bg-white/10 transition-colors shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Search Bar */}
          <div className="relative hidden md:block w-64 lg:w-80">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50/90 dark:bg-white/[0.06] border border-transparent focus-within:border-teal-300 dark:focus-within:border-teal-500/40">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={adminSearch}
                onChange={(e) => setAdminSearch(e.target.value)}
                placeholder="Search projects, roles, team..."
                aria-label="Search admin content"
                className="w-full bg-transparent text-xs sm:text-sm text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none"
              />
              {adminSearch && (
                <button
                  type="button"
                  onClick={() => setAdminSearch("")}
                  aria-label="Clear search"
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            {normalizedSearch && (
              <div className="absolute left-0 right-0 mt-1.5 rounded-xl bg-white dark:bg-brand-950 border border-slate-200 dark:border-white/15 shadow-lg py-1.5 z-50">
                {searchHits.length > 0 ? (
                  searchHits.map((hit, idx) => (
                    <button
                      key={`${hit.tab}-${idx}`}
                      type="button"
                      onClick={() => {
                        if ("sub" in hit && hit.sub) setSiteSectionsSubTab(hit.sub)
                        selectTab(hit.tab)
                        setAdminSearch("")
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs hover:bg-teal-50 dark:hover:bg-white/10 flex items-center justify-between gap-2"
                    >
                      <span className="font-medium text-slate-800 dark:text-white truncate">{hit.label}</span>
                      <span className="text-[10px] font-semibold text-teal-600 dark:text-cyan-300 shrink-0">
                        {hit.section}
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="px-3.5 py-2 text-xs text-slate-400">No matching items found.</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Topbar Actions */}
        <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
          {dbStatus && (
            <button
              type="button"
              onClick={() => (!dbStatus.persistent ? setShowPublishModal(true) : selectTab("overview"))}
              title={dbStatus.engineLabel}
              className={cn(
                "hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors",
                dbStatus.persistent
                  ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
                  : "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-200 hover:bg-amber-100",
              )}
            >
              <Database className="w-3 h-3 shrink-0" />
              <span>
                {dbStatus.engine === "neon-postgres"
                  ? "Neon Postgres"
                  : dbStatus.engine === "turso-sqlite"
                    ? "Turso SQLite"
                    : dbStatus.engine === "netlify-blobs"
                      ? "Netlify Blobs"
                      : dbStatus.engine === "upstash-kv"
                        ? "Upstash KV"
                        : dbStatus.engine === "node-fs"
                          ? "Node Local DB"
                          : "Connect Free DB"}
              </span>
            </button>
          )}

          {canPublish && (
            <Button
              type="button"
              size="sm"
              disabled={saving || publishing}
              onClick={() => handlePublishPermanent(undefined, false)}
              aria-label="Save Permanently to Database"
              className="rounded-full bg-gradient-to-r from-[#14b8a6] to-[#0284c7] hover:opacity-95 text-white font-semibold shadow-sm shadow-teal-500/20 h-8 sm:h-9 px-2.5 sm:px-4"
            >
              <Database className="w-4 h-4 sm:mr-1.5" />
              <span className="hidden sm:inline">
                {publishing
                  ? "Syncing..."
                  : dbStatus?.persistent
                    ? "Save Permanently to DB"
                    : "Save Permanently / Connect DB"}
              </span>
            </Button>
          )}

          <div className="hidden sm:flex items-center gap-2.5 pl-2 border-l border-slate-200 dark:border-white/10">
            <img
              src={logo.src}
              alt="Admin Avatar"
              width={32}
              height={32}
              decoding="async"
              className="w-8 h-8 rounded-full object-cover ring-1 ring-cyan-400/35 shadow-sm"
            />
            <span className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 max-w-[140px] truncate">
              {currentUser?.name || adminId}
            </span>
          </div>

          <Link
            href="/"
            target="_blank"
            title="View Live Site"
            aria-label="View Live Site"
            className="p-1.5 sm:p-2 rounded-lg text-slate-500 hover:text-teal-600 hover:bg-teal-50 dark:text-slate-300 dark:hover:bg-white/10 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
          </Link>

          <button
            type="button"
            onClick={() =>
              selectTab(
                newProductInquiriesCount > 0
                  ? "productInquiries"
                  : unreadInquiriesCount > 0
                    ? "inquiries"
                    : "aiChat",
              )
            }
            title={
              newProductInquiriesCount > 0
                ? `${newProductInquiriesCount} new website inquiry${newProductInquiriesCount === 1 ? "" : "s"}`
                : unreadInquiriesCount > 0
                  ? `${unreadInquiriesCount} unread contact message${unreadInquiriesCount === 1 ? "" : "s"}`
                  : hasPendingPermanentSave
                    ? "Unsaved changes pending publish"
                    : `AI Chat is ${aiChatEnabled ? "Online" : "Offline"}`
            }
            aria-label="Notifications and status"
            className="relative p-1.5 sm:p-2 rounded-lg text-slate-500 hover:text-teal-600 hover:bg-teal-50 dark:text-slate-300 dark:hover:bg-white/10 transition-colors"
          >
            <Bell className="w-4 h-4" />
            {(newProductInquiriesCount > 0 || unreadInquiriesCount > 0 || hasPendingPermanentSave || aiChatEnabled) && (
              <span
                className={cn(
                  "absolute top-1.5 right-1.5 w-2 h-2 rounded-full",
                  newProductInquiriesCount > 0 || unreadInquiriesCount > 0 || hasPendingPermanentSave
                    ? "bg-amber-500"
                    : "bg-emerald-500",
                )}
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => void handleLogout()}
            title="Logout"
            aria-label="Logout"
            className="p-1.5 sm:p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:text-slate-300 dark:hover:bg-red-950/40 transition-colors"
          >
            <Power className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Sidebar + Workspace Canvas */}
      <div className="flex flex-1 min-h-0 relative">
        {mobileSidebarOpen && (
          <div
            onClick={() => setMobileSidebarOpen(false)}
            className="fixed inset-0 top-16 z-20 bg-black/35 lg:hidden"
            aria-hidden="true"
          />
        )}

        {/* Left Sidebar */}
        <aside
          className={cn(
            "bg-white dark:bg-[#06161E] border-r border-slate-200/80 dark:border-white/10 flex-col justify-between transition-all duration-200 z-30",
            mobileSidebarOpen
              ? "fixed top-16 bottom-0 left-0 w-64 max-w-[82vw] max-h-[calc(100dvh-4rem)] overflow-y-auto shadow-2xl flex"
              : "hidden",
            desktopSidebarOpen
              ? "lg:sticky lg:top-16 lg:bottom-auto lg:left-auto lg:self-start lg:w-64 lg:max-w-none lg:h-[calc(100dvh-4rem)] lg:max-h-[calc(100dvh-4rem)] lg:overflow-hidden lg:shadow-none lg:flex lg:shrink-0"
              : "lg:hidden",
          )}
        >
          <div className="p-4 sm:p-5 space-y-4 sm:space-y-5 overflow-y-auto flex-1">
            {/* Sidebar User Profile Card (matches reference image) */}
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-white/10">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative shrink-0">
                  <img
                    src={logo.src}
                    alt="Admin Profile"
                    className="w-11 h-11 rounded-full object-cover ring-2 ring-teal-100 dark:ring-teal-500/30"
                  />
                  <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-[#06161E]" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-800 dark:text-white truncate">
                    {currentUser?.name || adminId}
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-400 truncate">
                    {currentUser ? currentUser.role : "Super Admin"}
                  </p>
                </div>
              </div>
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            </div>

            {/* Mobile Search Input inside Sidebar */}
            <div className="md:hidden">
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/10">
                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={adminSearch}
                  onChange={(e) => setAdminSearch(e.target.value)}
                  placeholder="Search items..."
                  aria-label="Search admin content on mobile"
                  className="w-full bg-transparent text-xs text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none"
                />
                {adminSearch && (
                  <button
                    type="button"
                    onClick={() => setAdminSearch("")}
                    aria-label="Clear mobile search"
                    className="text-slate-400"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              {normalizedSearch && (
                <div className="mt-1.5 rounded-xl bg-white dark:bg-brand-950 border border-slate-200 dark:border-white/15 shadow-sm py-1">
                  {searchHits.length > 0 ? (
                    searchHits.map((hit, idx) => (
                      <button
                        key={`m-${hit.tab}-${idx}`}
                        type="button"
                        onClick={() => {
                          selectTab(hit.tab)
                          setAdminSearch("")
                        }}
                        className="w-full px-3 py-1.5 text-left text-xs hover:bg-teal-50 dark:hover:bg-white/10 flex items-center justify-between gap-2"
                      >
                        <span className="font-medium text-slate-800 dark:text-white truncate">{hit.label}</span>
                        <span className="text-[10px] font-semibold text-teal-600 dark:text-cyan-300 shrink-0">
                          {hit.section}
                        </span>
                      </button>
                    ))
                  ) : (
                    <p className="px-3 py-1.5 text-xs text-slate-400">No matches</p>
                  )}
                </div>
              )}
            </div>

            {/* Vertical Navigation Links */}
            <nav className="space-y-1" aria-label="Admin sidebar navigation">
              {visibleTabs.map((tab) => {
                const Icon = tab.icon
                const isActive = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => selectTab(tab.id)}
                    className={cn(
                      "w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors",
                      isActive
                        ? "bg-teal-50/90 dark:bg-teal-950/50 text-[#0d9488] dark:text-cyan-300 font-semibold"
                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.04] hover:text-slate-900 dark:hover:text-white",
                    )}
                  >
                    <span className="truncate">{tab.label}</span>
                    <span className="flex items-center gap-2 shrink-0">
                      {tab.badgeText ? (
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded-full text-[10px] font-bold",
                            tab.isOnline
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                              : "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
                          )}
                        >
                          {tab.badgeText}
                        </span>
                      ) : typeof tab.count === "number" ? (
                        <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-400">
                          {tab.count}
                        </span>
                      ) : null}
                      <Icon
                        className={cn(
                          "w-4 h-4",
                          isActive ? "text-[#0d9488] dark:text-cyan-300" : "text-slate-400 dark:text-slate-500",
                        )}
                      />
                    </span>
                  </button>
                )
              })}
            </nav>
          </div>

          {/* Sidebar Footer Quick Actions */}
          <div className="p-4 border-t border-slate-100 dark:border-white/10 space-y-2.5 text-xs shrink-0">
            <SystemStatusPill variant="sidebar" />
            {canPublish && (
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleExportJson}
                  className="h-8 text-[11px] rounded-lg border-slate-200 dark:border-white/15 px-2"
                >
                  <Download className="w-3.5 h-3.5 mr-1" />
                  Export
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={saving || publishing}
                  onClick={handleResetDefaults}
                  className="h-8 text-[11px] rounded-lg border-slate-200 dark:border-white/15 px-2"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1" />
                  Reset
                </Button>
              </div>
            )}
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 overflow-x-clip p-3.5 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Page Title Bar (Teal Square Icon + Title Left, Overview/Actions Right) */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-[#14b8a6] to-[#0284c7] text-white flex items-center justify-center shadow-md shadow-teal-500/25 shrink-0">
                  <ActiveTabIcon className="w-4 h-4" />
                </div>
                <div>
                  <h1 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-white leading-tight">
                    {activeTabMeta.label}
                  </h1>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {currentUser && currentUser.loginCount > 0
                      ? `Logins: ${currentUser.loginCount} · Last: ${currentUser.lastLoginLocation || "Active session"}`
                      : "Transforming Ideas into Digital Excellence"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <button
                  type="button"
                  onClick={() => selectTab("overview")}
                  className="inline-flex items-center gap-1.5 font-medium hover:text-teal-600 transition-colors"
                >
                  <span>Overview</span>
                  <Info className="w-3.5 h-3.5 text-[#0d9488]" />
                </button>
              </div>
            </div>

            {/* Status & Publish Banners */}
            {notice && (
              <div
                className={cn(
                  "rounded-xl px-5 py-3.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm font-medium shadow-sm",
                  notice.type === "success"
                    ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300"
                    : "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-300",
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{notice.text}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {notice.commitUrl && (
                    <a
                      href={notice.commitUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                    >
                      View GitHub Commit
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {canPublish && notice.type === "success" && hasPendingPermanentSave && (
                    <Button
                      type="button"
                      size="sm"
                      disabled={publishing}
                      onClick={() => handlePublishPermanent(undefined, false)}
                      className="rounded-full bg-gradient-to-r from-[#14b8a6] to-[#0284c7] text-white text-xs font-semibold h-8 px-4 shadow-sm"
                    >
                      <Cloud className="w-3.5 h-3.5 mr-1.5" />
                      {publishing ? "Saving..." : "Save Permanently to Site"}
                    </Button>
                  )}
                </div>
              </div>
            )}

            {canPublish && (storageMode === "tmp" || hasPendingPermanentSave) && !notice && (
              <div className="rounded-xl px-5 py-3.5 border bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span>
                  Session draft changes are active on this device. Click <strong>Save Permanently to Site</strong> so all
                  visitors see your updates everywhere.
                </span>
                <Button
                  type="button"
                  size="sm"
                  disabled={publishing}
                  onClick={() => handlePublishPermanent(undefined, false)}
                  className="rounded-full bg-gradient-to-r from-[#14b8a6] to-[#0284c7] text-white text-xs font-semibold h-8 px-4 shrink-0 shadow-sm"
                >
                  <Cloud className="w-3.5 h-3.5 mr-1.5" />
                  {publishing ? "Saving..." : "Save Permanently to Site"}
                </Button>
              </div>
            )}

            {/* DASHBOARD OVERVIEW TAB */}
            {activeTab === "overview" && (
              <AdminOverviewPanel
                cms={cms}
                accessLogs={accessLogs}
                changeLogs={changeLogs}
                inquiriesCount={inquiries.length}
                unreadInquiriesCount={unreadInquiriesCount}
                productInquiriesCount={productInquiries.length}
                newProductInquiriesCount={newProductInquiriesCount}
                smtpActiveSource={smtpConfig?.activeSource}
                canManageStatus={canPublish}
                savingStatus={saving}
                onSaveSystemStatus={async (nextStatus) => {
                  await persistCms(
                    { ...cms, systemStatus: nextStatus },
                    `Live System Status updated (${nextStatus.label}).`,
                  )
                }}
                onNavigateTab={(target, subSection) => {
                  const allowed = visibleTabs.some((t) => t.id === target)
                  if (allowed) {
                    if (subSection) setSiteSectionsSubTab(subSection)
                    selectTab(target)
                  }
                }}
              />
            )}

        {/* TAB: DYNAMIC SITE SECTIONS (HERO, SERVICES, TECH STACK, PROCESS, FAQ, FOOTER) */}
        {activeTab === "siteSections" && (
          <AdminSiteSectionsPanel
            config={cms.siteSections || defaultSiteSectionsConfig}
            saving={saving}
            canManage={canPublish || canManageProjects}
            activeSubTab={siteSectionsSubTab}
            onSubTabChange={setSiteSectionsSubTab}
            onSave={async (nextSections: SiteSectionsConfig) => {
              await persistCms(
                { ...cms, siteSections: nextSections },
                "Dynamic site sections updated successfully.",
              )
            }}
          />
        )}

        {/* TAB 1: PROJECTS */}
        {activeTab === "projects" && (
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {canManageProjects && (
            <Card className="lg:col-span-5 bg-white/95 dark:bg-brand-900/60 border border-teal-200/80 dark:border-white/10 shadow-md">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-brand-950 dark:text-white flex items-center justify-between">
                  <span>{editingProjectId !== null ? "Edit Project" : "Add New Project"}</span>
                  {editingProjectId !== null && (
                    <Button type="button" variant="ghost" size="sm" onClick={resetProjectForm}>
                      Cancel
                    </Button>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveProject} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      Project Title *
                    </label>
                    <Input
                      required
                      value={projTitle}
                      onChange={(e) => setProjTitle(e.target.value)}
                      placeholder="e.g. Enterprise AI Copilot"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1.5 text-slate-600 dark:text-slate-300">
                      Portfolio Cover Image *
                    </label>
                    <PortfolioImageEditor
                      value={projImage}
                      onChange={setProjImage}
                      projectTitle={projTitle}
                      projectTags={projTags}
                      presets={PORTFOLIO_IMAGE_PRESETS}
                      disabled={saving}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      Description *
                    </label>
                    <Textarea
                      required
                      rows={3}
                      value={projDescription}
                      onChange={(e) => setProjDescription(e.target.value)}
                      placeholder="Short summary of what was engineered and delivered..."
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      Tags (comma separated)
                    </label>
                    <Input
                      value={projTags}
                      onChange={(e) => setProjTags(e.target.value)}
                      placeholder="Next.js, OpenAI, AWS, TypeScript"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      Visit Site URL (optional)
                    </label>
                    <div className="grid sm:grid-cols-2 gap-3 items-center">
                      <Input
                        value={projUrl}
                        onChange={(e) => setProjUrl(e.target.value)}
                        placeholder="https://example.com (leave blank if none)"
                      />
                      <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
                        <input
                          type="checkbox"
                          checked={projFeatured}
                          onChange={(e) => setProjFeatured(e.target.checked)}
                          className="rounded border-input accent-teal-600"
                        />
                        Show on Home Portfolio
                      </label>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Opens directly as an external site when entered (domains auto-use <code>https://</code>). Leave empty to hide the Visit Site button.
                    </p>
                  </div>

                  <div className="space-y-2 rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/75 dark:bg-brand-950/45 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-bold uppercase text-slate-600 dark:text-slate-300">
                        Showcase Badge
                      </label>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                          PROJECT_BADGE_META[projBadge].chipClassName,
                        )}
                      >
                        <span className={cn("h-1.5 w-1.5 rounded-full", PROJECT_BADGE_META[projBadge].dotClassName)} />
                        {PROJECT_BADGE_META[projBadge].label}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {(["featured", "coming-soon", "none"] as ProjectBadge[]).map((option) => {
                        const meta = PROJECT_BADGE_META[option]
                        const active = projBadge === option
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => {
                              setProjBadge(option)
                              if (option !== "none") setProjFeatured(true)
                            }}
                            className={cn(
                              "flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-all",
                              active
                                ? option === "featured"
                                  ? "border-amber-500 bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm"
                                  : option === "coming-soon"
                                    ? "border-sky-600 bg-gradient-to-r from-sky-600 to-cyan-500 text-white shadow-sm"
                                    : "border-brand-800 bg-brand-900 text-white shadow-sm"
                                : "border-slate-200 dark:border-white/10 bg-white dark:bg-brand-900/50 text-slate-700 dark:text-slate-200 hover:border-teal-400/70",
                            )}
                          >
                            {option === "featured" && <Star className="w-3.5 h-3.5 shrink-0" />}
                            {option === "coming-soon" && <Clock className="w-3.5 h-3.5 shrink-0" />}
                            <span>{meta.label}</span>
                          </button>
                        )
                      })}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {PROJECT_BADGE_META[projBadge].description}
                    </p>
                  </div>

                  <Button
                    type="submit"
                    disabled={saving}
                    className="w-full rounded-full bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 text-white font-semibold"
                  >
                    {editingProjectId !== null ? (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Update Project
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Project
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
            )}

            <div className={cn("grid sm:grid-cols-2 gap-4", canManageProjects ? "lg:col-span-7" : "lg:col-span-12")}>
              {cms.projects.length > 1 && (
                <div className="sm:col-span-2 flex items-center justify-between gap-2 rounded-xl bg-teal-50/70 dark:bg-brand-900/45 border border-teal-200/70 dark:border-white/10 px-3.5 py-2 text-xs text-slate-600 dark:text-slate-300">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <GripVertical className="w-3.5 h-3.5 text-teal-600 dark:text-cyan-400 shrink-0" />
                    Drag cards or use arrows to reorder projects (Position #1 is Featured on Home)
                  </span>
                  <span className="font-semibold text-brand-950 dark:text-white shrink-0">
                    {cms.projects.length} Total
                  </span>
                </div>
              )}
              {cms.projects.map((p, idx) => {
                const normalizedUrl = normalizeExternalUrl(p.url)
                const isDragged = draggedOrder?.section === "projects" && draggedOrder.index === idx
                const isDragOver = dragOverOrder?.section === "projects" && dragOverOrder.index === idx
                return (
                <Card
                  key={p.id}
                  {...getReorderDragProps("projects", idx)}
                  className={cn(
                    "overflow-hidden bg-white/95 dark:bg-brand-900/55 border border-slate-200/80 dark:border-white/10 transition-all cursor-grab active:cursor-grabbing",
                    isDragged && "opacity-55 scale-[0.98]",
                    isDragOver && "ring-2 ring-cyan-400 border-teal-500 shadow-lg",
                  )}
                >
                  <div className="relative h-36 bg-slate-100 dark:bg-brand-950">
                    <img src={p.image} alt={p.title} className="w-full h-full object-cover pointer-events-none" />
                    <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-brand-950/80 text-white text-[10px] font-bold px-2.5 py-0.5 backdrop-blur-sm border border-white/15">
                      <GripVertical className="w-3 h-3 text-cyan-300" />
                      #{idx + 1}
                    </span>
                    {(() => {
                      const currentBadge = resolveProjectBadge(p)
                      if (currentBadge === "none") return null
                      const badgeMeta = PROJECT_BADGE_META[currentBadge]
                      return (
                        <span
                          className={cn(
                            "absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                            badgeMeta.overlayClassName,
                          )}
                        >
                          {currentBadge === "featured" ? (
                            <Star className="w-3 h-3" />
                          ) : (
                            <Clock className="w-3 h-3" />
                          )}
                          {badgeMeta.label}
                        </span>
                      )
                    })()}
                  </div>
                  <CardContent className="p-4 space-y-2.5">
                    <div>
                      <h3 className="font-bold text-brand-950 dark:text-white line-clamp-1">{p.title}</h3>
                      {normalizedUrl && (
                        <a
                          href={normalizedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] text-teal-700 dark:text-cyan-400 hover:underline truncate block"
                        >
                          {normalizedUrl}
                        </a>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{p.description}</p>
                    <div className="flex flex-wrap gap-1">
                      {p.tags.slice(0, 4).map((t) => (
                        <Badge key={t} variant="secondary" className="text-[10px]">
                          {t}
                        </Badge>
                      ))}
                    </div>
                    {canManageProjects && (
                      <>
                        <div className="flex items-center gap-1 pt-1">
                          {(["featured", "coming-soon", "none"] as ProjectBadge[]).map((option) => {
                            const active = resolveProjectBadge(p) === option
                            const meta = PROJECT_BADGE_META[option]
                            return (
                              <button
                                key={option}
                                type="button"
                                disabled={saving}
                                onClick={() => void updateProjectBadgeQuick(p.id, option)}
                                className={cn(
                                  "flex-1 inline-flex items-center justify-center gap-1 rounded-md border px-1.5 py-1 text-[10px] font-semibold transition-all disabled:opacity-50",
                                  active
                                    ? option === "featured"
                                      ? "border-amber-500 bg-amber-500 text-white"
                                      : option === "coming-soon"
                                        ? "border-sky-600 bg-sky-600 text-white"
                                        : "border-brand-800 bg-brand-900 text-white"
                                    : "border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-brand-950/40 text-slate-600 dark:text-slate-300 hover:border-teal-400",
                                )}
                              >
                                {option === "featured" && <Star className="w-2.5 h-2.5" />}
                                {option === "coming-soon" && <Clock className="w-2.5 h-2.5" />}
                                <span>{meta.label}</span>
                              </button>
                            )
                          })}
                        </div>
                        <div className="flex items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-white/10">
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          disabled={saving || idx === 0}
                          aria-label={`Move ${p.title} earlier`}
                          title="Move earlier"
                          onClick={() => void reorderListByIndex("projects", idx, idx - 1)}
                          className="h-8 w-8 rounded-lg shrink-0"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          disabled={saving || idx === cms.projects.length - 1}
                          aria-label={`Move ${p.title} later`}
                          title="Move later"
                          onClick={() => void reorderListByIndex("projects", idx, idx + 1)}
                          className="h-8 w-8 rounded-lg shrink-0"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => startEditProject(p)}
                          className="flex-1 h-8"
                        >
                          <Edit3 className="w-3.5 h-3.5 mr-1" />
                          Edit
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteProject(p.id)}
                          className="h-8 shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                      </>
                    )}
                  </CardContent>
                </Card>
                )
              })}
            </div>
          </div>
        )}

        {/* TAB 2: JOBS */}
        {activeTab === "jobs" && (
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {canManageJobs && (
            <Card className="lg:col-span-5 bg-white/95 dark:bg-brand-900/60 border border-teal-200/80 dark:border-white/10 shadow-md">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-brand-950 dark:text-white flex items-center justify-between">
                  <span>{editingJobId !== null ? "Edit Job Role" : "Add Open Job"}</span>
                  {editingJobId !== null && (
                    <Button type="button" variant="ghost" size="sm" onClick={resetJobForm}>
                      Cancel
                    </Button>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveJob} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                        Job Title *
                      </label>
                      <Input
                        required
                        value={jobTitle}
                        onChange={(e) => {
                          setJobTitle(e.target.value)
                          if (editingJobId === null) setJobSlug(slugify(e.target.value))
                        }}
                        placeholder="e.g. Senior Cloud Engineer"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                        URL Slug ID *
                      </label>
                      <Input
                        required
                        value={jobSlug}
                        onChange={(e) => setJobSlug(slugify(e.target.value))}
                        placeholder="senior-cloud-engineer"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                        Team
                      </label>
                      <select
                        value={jobTeam}
                        onChange={(e) => setJobTeam(e.target.value as Job["team"])}
                        className="w-full h-10 rounded-md border border-input bg-background px-2 text-sm"
                      >
                        <option value="AI">AI</option>
                        <option value="Cloud">Cloud</option>
                        <option value="Web">Web</option>
                        <option value="Design">Design</option>
                        <option value="General">General</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                        Type
                      </label>
                      <select
                        value={jobType}
                        onChange={(e) => setJobType(e.target.value as Job["type"])}
                        className="w-full h-10 rounded-md border border-input bg-background px-2 text-sm"
                      >
                        <option value="Full-time">Full-time</option>
                        <option value="Contract">Contract</option>
                        <option value="Part-time">Part-time</option>
                        <option value="Internship">Internship</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                        Location
                      </label>
                      <Input
                        required
                        value={jobLocation}
                        onChange={(e) => setJobLocation(e.target.value)}
                        placeholder="Remote"
                      />
                    </div>
                  </div>

                  <div className="space-y-2 rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/75 dark:bg-brand-950/45 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-bold uppercase text-slate-600 dark:text-slate-300">
                        Hiring Status *
                      </label>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                          JOB_STATUS_META[jobStatus].pillClassName,
                        )}
                      >
                        <span className={cn("h-1.5 w-1.5 rounded-full", JOB_STATUS_META[jobStatus].dotClassName)} />
                        {JOB_STATUS_META[jobStatus].label}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {(["open", "closed"] as JobStatus[]).map((option) => {
                        const meta = JOB_STATUS_META[option]
                        const active = jobStatus === option
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => setJobStatus(option)}
                            className={cn(
                              "flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-all",
                              active
                                ? option === "open"
                                  ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
                                  : "border-rose-600 bg-rose-600 text-white shadow-sm"
                                : "border-slate-200 dark:border-white/10 bg-white dark:bg-brand-900/50 text-slate-700 dark:text-slate-200 hover:border-teal-400/70",
                            )}
                          >
                            {option === "open" ? (
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            ) : (
                              <Lock className="w-3.5 h-3.5 shrink-0" />
                            )}
                            <span>{meta.label}</span>
                          </button>
                        )
                      })}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {JOB_STATUS_META[jobStatus].description}
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      Summary *
                    </label>
                    <Textarea
                      required
                      rows={2}
                      value={jobSummary}
                      onChange={(e) => setJobSummary(e.target.value)}
                      placeholder="Role summary shown on the Careers card..."
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      Responsibilities (one per line)
                    </label>
                    <Textarea
                      rows={3}
                      value={jobResponsibilities}
                      onChange={(e) => setJobResponsibilities(e.target.value)}
                      placeholder={"Architect AWS & Kubernetes workloads\nCollaborate on daily standups"}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      Requirements (one per line)
                    </label>
                    <Textarea
                      rows={3}
                      value={jobRequirements}
                      onChange={(e) => setJobRequirements(e.target.value)}
                      placeholder={"3+ years TypeScript / Next.js\nStrong English communication"}
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={saving}
                    className="w-full rounded-full bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 text-white font-semibold"
                  >
                    {editingJobId !== null ? (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Update Job
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Job
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
            )}

            <div className={cn("space-y-4", canManageJobs ? "lg:col-span-7" : "lg:col-span-12")}>
              {cms.jobs.length > 1 && (
                <div className="flex items-center justify-between gap-2 rounded-xl bg-teal-50/70 dark:bg-brand-900/45 border border-teal-200/70 dark:border-white/10 px-3.5 py-2 text-xs text-slate-600 dark:text-slate-300">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <GripVertical className="w-3.5 h-3.5 text-teal-600 dark:text-cyan-400 shrink-0" />
                    Drag roles or use arrows to reorder job openings on Careers
                  </span>
                  <span className="font-semibold text-brand-950 dark:text-white shrink-0">
                    {cms.jobs.length} Roles
                  </span>
                </div>
              )}
              {cms.jobs.map((job, idx) => {
                const isDragged = draggedOrder?.section === "jobs" && draggedOrder.index === idx
                const isDragOver = dragOverOrder?.section === "jobs" && dragOverOrder.index === idx
                return (
                <Card
                  key={job.id}
                  {...getReorderDragProps("jobs", idx)}
                  className={cn(
                    "bg-white/95 dark:bg-brand-900/55 border border-slate-200/80 dark:border-white/10 transition-all cursor-grab active:cursor-grabbing",
                    isDragged && "opacity-55 scale-[0.99]",
                    isDragOver && "ring-2 ring-cyan-400 border-teal-500 shadow-lg",
                  )}
                >
                  <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant="outline"
                          className="text-[10px] font-bold inline-flex items-center gap-1 border-teal-200 dark:border-white/15"
                        >
                          <GripVertical className="w-3 h-3 text-teal-600 dark:text-cyan-400" />
                          #{idx + 1}
                        </Badge>
                        {(() => {
                          const currentStatus = resolveJobStatus(job)
                          const statusMeta = JOB_STATUS_META[currentStatus]
                          return (
                            <span
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                                statusMeta.pillClassName,
                              )}
                            >
                              <span className={cn("h-1.5 w-1.5 rounded-full", statusMeta.dotClassName)} />
                              {statusMeta.label}
                            </span>
                          )
                        })()}
                        <Badge className="bg-teal-700 text-white border-0">{job.team}</Badge>
                        <Badge variant="secondary">{job.type}</Badge>
                        <span className="text-xs text-slate-500 dark:text-slate-400">{job.location}</span>
                      </div>
                      <h3 className="text-lg font-bold text-brand-950 dark:text-white">{job.title}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{job.summary}</p>
                      <p className="text-[11px] font-mono text-teal-700 dark:text-cyan-400">
                        /careers/apply/{job.id}
                      </p>
                    </div>
                    {canManageJobs && (
                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        {(() => {
                          const isClosed = resolveJobStatus(job) === "closed"
                          return (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={saving}
                              onClick={() => void toggleJobStatusQuick(job)}
                              className={cn(
                                "h-8 text-xs font-semibold",
                                isClosed
                                  ? "border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500/40 dark:text-emerald-300 dark:hover:bg-emerald-500/15"
                                  : "border-rose-300 text-rose-700 hover:bg-rose-50 dark:border-rose-500/40 dark:text-rose-300 dark:hover:bg-rose-500/15",
                              )}
                            >
                              {isClosed ? "Mark Open" : "Mark Closed"}
                            </Button>
                          )
                        })()}
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          disabled={saving || idx === 0}
                          aria-label={`Move ${job.title} up`}
                          title="Move up"
                          onClick={() => void reorderListByIndex("jobs", idx, idx - 1)}
                          className="h-8 w-8 rounded-lg"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          disabled={saving || idx === cms.jobs.length - 1}
                          aria-label={`Move ${job.title} down`}
                          title="Move down"
                          onClick={() => void reorderListByIndex("jobs", idx, idx + 1)}
                          className="h-8 w-8 rounded-lg"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </Button>
                        <Button type="button" size="sm" variant="outline" onClick={() => startEditJob(job)} className="h-8">
                          <Edit3 className="w-3.5 h-3.5 mr-1" />
                          Edit
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteJob(job.id)}
                          className="h-8"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
                )
              })}
            </div>
          </div>
        )}

        {/* TAB 3: ABOUT US TEAM */}
        {activeTab === "team" && (() => {
          const previewSlotIdx =
            editingMemberId !== null
              ? Math.max(
                  0,
                  cms.teamMembers.findIndex((m) => m.id === editingMemberId),
                )
              : cms.teamMembers.length
          const previewTheme = getTeamCardTheme(previewSlotIdx, memberCardTheme)

          const updateMemberThemeQuick = async (memberId: string, nextThemeId: string) => {
            const target = cms.teamMembers.find((item) => item.id === memberId)
            if (!target) return
            const updatedTeam = cms.teamMembers.map((item) =>
              item.id === memberId ? { ...item, cardTheme: nextThemeId } : item,
            )
            const chosenTheme = TEAM_CARD_THEMES.find((t) => t.id === nextThemeId)
            const label = chosenTheme ? `#${chosenTheme.number} ${chosenTheme.label}` : "Auto by Position"
            await persistCms(
              { ...cms, teamMembers: updatedTeam },
              `Updated ${target.name} card color to ${label}.`,
            )
            if (editingMemberId === memberId) {
              setMemberCardTheme(nextThemeId)
            }
          }

          return (
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {canManageTeam && (
            <Card className="lg:col-span-5 bg-white/95 dark:bg-brand-900/60 border border-teal-200/80 dark:border-white/10 shadow-md">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-brand-950 dark:text-white flex items-center justify-between gap-2">
                  <span>{editingMemberId !== null ? "Edit Team Member" : "Add Team Member"}</span>
                  {editingMemberId !== null && (
                    <Button type="button" variant="ghost" size="sm" onClick={resetMemberForm}>
                      Cancel
                    </Button>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveMember} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      Full Name *
                    </label>
                    <Input
                      required
                      value={memberName}
                      onChange={(e) => setMemberName(e.target.value)}
                      placeholder="e.g. Mufaddal Dhansurawala"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      Designation (Optional)
                    </label>
                    <Input
                      value={memberDesignation}
                      onChange={(e) => setMemberDesignation(e.target.value)}
                      placeholder="e.g. Founder & CEO"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      Short Bio / Line (Optional)
                    </label>
                    <Input
                      value={memberBio}
                      onChange={(e) => setMemberBio(e.target.value)}
                      placeholder="e.g. Architecture, AI stack, and the hard calls."
                      maxLength={140}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      Photo Crop, Frame &amp; AI Scan *
                    </label>
                    <TeamPhotoEditor
                      value={memberPhoto}
                      onChange={setMemberPhoto}
                      onApplyAiDetails={(details) => {
                        if (details.name) setMemberName(details.name)
                        if (details.designation) setMemberDesignation(details.designation)
                        if (details.linkedinUrl) setMemberLinkedin(details.linkedinUrl)
                      }}
                      disabled={saving}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      LinkedIn URL <span className="font-normal normal-case text-slate-400">(Optional)</span>
                    </label>
                    <Input
                      value={memberLinkedin}
                      onChange={(e) => setMemberLinkedin(e.target.value)}
                      placeholder="https://www.linkedin.com/in/..."
                    />
                  </div>

                  {/* Card Color & Gradient Theme Selector (15 Presets + Auto) */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300">
                        Card Color Theme ({TEAM_CARD_THEMES.length} Presets)
                      </label>
                      <button
                        type="button"
                        onClick={() => setMemberCardTheme("")}
                        className={cn(
                          "text-[11px] font-semibold px-2 py-0.5 rounded-full border transition-colors",
                          !memberCardTheme
                            ? "bg-teal-600 text-white border-teal-600"
                            : "bg-white dark:bg-brand-950/60 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/15 hover:border-teal-400",
                        )}
                      >
                        Auto (#{previewSlotIdx + 1})
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-52 overflow-y-auto pr-0.5">
                      {TEAM_CARD_THEMES.map((themeOpt) => {
                        const isSelected = memberCardTheme === themeOpt.id
                        return (
                          <button
                            key={themeOpt.id}
                            type="button"
                            onClick={() => setMemberCardTheme(themeOpt.id)}
                            aria-pressed={isSelected}
                            className={cn(
                              "flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-[11px] font-semibold transition-all min-w-0",
                              isSelected
                                ? "bg-teal-50 dark:bg-cyan-500/15 border-teal-500 dark:border-cyan-400 text-brand-950 dark:text-white ring-1 ring-teal-500/40"
                                : "bg-white dark:bg-brand-950/50 border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-teal-300 dark:hover:border-cyan-400/40",
                            )}
                          >
                            <span
                              style={{ backgroundImage: themeOpt.swatchBackground }}
                              className="w-4 h-4 rounded-full shrink-0 ring-1 ring-black/10 dark:ring-white/20"
                            />
                            <span className="truncate">
                              #{themeOpt.number} {themeOpt.label}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Live Preview of Centered Gradient Card */}
                  <div className="rounded-2xl border border-teal-200/75 dark:border-white/10 bg-slate-50/85 dark:bg-brand-950/50 p-3.5 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                        Live Team Card Preview
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-teal-50 dark:bg-white/10 border border-teal-200/70 dark:border-white/10 font-semibold text-teal-700 dark:text-cyan-300">
                        <span
                          style={{ backgroundImage: previewTheme.swatchBackground }}
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                        />
                        #{previewTheme.number} &middot; {previewTheme.label}
                      </span>
                    </div>
                    <TeamMemberCard
                      isPreview
                      index={previewSlotIdx}
                      member={{
                        name: memberName.trim() || "Team Member Name",
                        designation: memberDesignation.trim(),
                        bio: memberBio.trim(),
                        photo: memberPhoto || "/placeholder-user.jpg",
                        linkedinUrl: memberLinkedin.trim(),
                        cardTheme: memberCardTheme.trim(),
                      }}
                      className="max-w-[244px] mx-auto"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={saving}
                    className="w-full rounded-full bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 text-white font-semibold"
                  >
                    {editingMemberId !== null ? (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Update Member
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Team Member
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
            )}

            <div className={cn("space-y-4", canManageTeam ? "lg:col-span-7" : "lg:col-span-12")}>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-teal-50/70 dark:bg-brand-900/45 border border-teal-200/70 dark:border-white/10 px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <GripVertical className="w-3.5 h-3.5 text-teal-600 dark:text-cyan-400 shrink-0" />
                  Drag cards or use arrows to reorder, and change any member&apos;s color from 15 themes
                </span>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-semibold text-brand-950 dark:text-white">
                    {cms.teamMembers.length} {cms.teamMembers.length === 1 ? "Member" : "Members"}
                  </span>
                  <Link
                    href="/about#leadership"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-teal-700 dark:text-cyan-300 hover:underline"
                  >
                    View Live
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>

              {cms.teamMembers.length === 0 ? (
                <Card className="bg-white/95 dark:bg-brand-900/60 border border-teal-200/80 dark:border-white/10">
                  <CardContent className="p-8 text-center text-sm text-slate-600 dark:text-slate-300">
                    No team members yet. Add your first team member using the form.
                  </CardContent>
                </Card>
              ) : (
                <div className="grid sm:grid-cols-2 gap-5">
                  {cms.teamMembers.map((member, idx) => {
                    const isDragged = draggedOrder?.section === "team" && draggedOrder.index === idx
                    const isDragOver = dragOverOrder?.section === "team" && dragOverOrder.index === idx
                    const theme = getTeamCardTheme(idx, member.cardTheme)

                    return (
                      <TeamMemberCard
                        key={member.id}
                        member={member}
                        index={idx}
                        disableImageDrag
                        {...(canManageTeam ? getReorderDragProps("team", idx) : {})}
                        className={cn(
                          canManageTeam && "cursor-grab active:cursor-grabbing",
                          isDragged && "opacity-55 scale-[0.98]",
                          isDragOver && "ring-2 ring-cyan-400 border-teal-500 shadow-xl",
                        )}
                        topLeftBadge={
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-950/85 text-white text-[10px] font-bold px-2.5 py-0.5 backdrop-blur-sm border border-white/15 shadow-sm">
                            <GripVertical className="w-3 h-3 text-cyan-300" />
                            <span
                              style={{ backgroundImage: theme.swatchBackground }}
                              className="w-2.5 h-2.5 rounded-full shrink-0 ring-1 ring-white/25"
                            />
                            #{idx + 1} &middot; {theme.label}
                          </span>
                        }
                        adminFooter={
                          canManageTeam ? (
                            <div className="space-y-2">
                              <div className="flex items-center gap-1.5">
                                <select
                                  aria-label={`Card color theme for ${member.name}`}
                                  disabled={saving}
                                  value={member.cardTheme || ""}
                                  onMouseDown={(e) => e.stopPropagation()}
                                  onClick={(e) => e.stopPropagation()}
                                  onChange={(e) => void updateMemberThemeQuick(member.id, e.target.value)}
                                  className="h-8 w-full rounded-lg bg-white/95 text-brand-950 text-[11px] font-semibold px-2 border border-white/40 focus:outline-none focus:ring-2 focus:ring-cyan-300 cursor-pointer"
                                >
                                  <option value="">
                                    Auto (#{((idx % TEAM_CARD_THEMES.length) + 1)} {getTeamCardTheme(idx).label})
                                  </option>
                                  {TEAM_CARD_THEMES.map((t) => (
                                    <option key={t.id} value={t.id}>
                                      #{t.number} &middot; {t.label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Button
                                  type="button"
                                  size="icon"
                                  variant="secondary"
                                  disabled={saving || idx === 0}
                                  aria-label={`Move ${member.name} earlier`}
                                  title="Move earlier"
                                  onClick={() => void reorderListByIndex("team", idx, idx - 1)}
                                  className="h-8 w-8 rounded-lg bg-white/20 hover:bg-white text-white hover:text-brand-950 border border-white/25 shrink-0"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  size="icon"
                                  variant="secondary"
                                  disabled={saving || idx === cms.teamMembers.length - 1}
                                  aria-label={`Move ${member.name} later`}
                                  title="Move later"
                                  onClick={() => void reorderListByIndex("team", idx, idx + 1)}
                                  className="h-8 w-8 rounded-lg bg-white/20 hover:bg-white text-white hover:text-brand-950 border border-white/25 shrink-0"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => startEditMember(member)}
                                  className="flex-1 h-8 rounded-lg bg-white/95 hover:bg-white text-brand-950 font-semibold text-xs border-0"
                                >
                                  <Edit3 className="w-3 h-3 mr-1" />
                                  Edit
                                </Button>
                                <Button
                                  type="button"
                                  size="icon"
                                  variant="destructive"
                                  disabled={saving}
                                  aria-label={`Delete ${member.name}`}
                                  title="Delete member"
                                  onClick={() => void handleDeleteMember(member.id)}
                                  className="h-8 w-8 rounded-lg shrink-0"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </Button>
                              </div>
                            </div>
                          ) : undefined
                        }
                      />
                    )
                  })}
                </div>
              )}
            </div>
          </div>
          )
        })()}

        {/* TAB 4: TESTIMONIALS */}
        {activeTab === "testimonials" && (
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {canManageTestimonials && (
            <Card className="lg:col-span-5 bg-white/95 dark:bg-brand-900/60 border border-teal-200/80 dark:border-white/10 shadow-md">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-brand-950 dark:text-white flex items-center justify-between">
                  <span>{editingTestimonialId !== null ? "Edit Testimonial" : "Add Testimonial"}</span>
                  {editingTestimonialId !== null && (
                    <Button type="button" variant="ghost" size="sm" onClick={resetTestimonialForm}>
                      Cancel
                    </Button>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveTestimonial} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      Client Name *
                    </label>
                    <Input
                      required
                      value={testName}
                      onChange={(e) => setTestName(e.target.value)}
                      placeholder="e.g. Priya Nair"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      Role &amp; Company *
                    </label>
                    <Input
                      required
                      value={testRole}
                      onChange={(e) => setTestRole(e.target.value)}
                      placeholder="e.g. Head of Product, FinLedger AI"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                        Location *
                      </label>
                      <Input
                        required
                        value={testLocation}
                        onChange={(e) => setTestLocation(e.target.value)}
                        placeholder="e.g. Singapore"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                        Service Tag *
                      </label>
                      <Input
                        required
                        value={testService}
                        onChange={(e) => setTestService(e.target.value)}
                        placeholder="e.g. AI Automation"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      Project Delivered *
                    </label>
                    <Input
                      required
                      value={testProject}
                      onChange={(e) => setTestProject(e.target.value)}
                      placeholder="e.g. FinOps Workflow Engine"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1.5 text-slate-600 dark:text-slate-300">
                      Rating ({testRating} / 5) *
                    </label>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((starValue) => (
                        <button
                          key={starValue}
                          type="button"
                          onClick={() => setTestRating(starValue)}
                          aria-label={`Set rating to ${starValue} star${starValue > 1 ? "s" : ""}`}
                          className="p-1.5 rounded-lg border border-teal-200/80 dark:border-white/10 bg-white dark:bg-brand-950/60 hover:border-teal-400 transition-colors"
                        >
                          <Star
                            className={cn(
                              "w-4 h-4 transition-colors",
                              starValue <= testRating
                                ? "text-amber-400 fill-amber-400"
                                : "text-slate-300 dark:text-slate-600",
                            )}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      Client Avatar URL or Upload *
                    </label>
                    <div className="flex gap-2">
                      <Input
                        required
                        value={testAvatar}
                        onChange={(e) => setTestAvatar(e.target.value)}
                        placeholder="/placeholder-user.jpg or https://..."
                      />
                      <label className="inline-flex items-center justify-center px-3 rounded-md border border-input bg-background hover:bg-accent cursor-pointer shrink-0">
                        <Upload className="w-4 h-4" />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0]
                            if (f) setTestAvatar(await compressImageToDataUrl(f, 520))
                          }}
                        />
                      </label>
                    </div>
                    <select
                      value=""
                      onChange={(e) => {
                        if (e.target.value) setTestAvatar(e.target.value)
                      }}
                      className="mt-2 w-full h-9 rounded-md border border-input bg-background px-3 text-xs text-slate-600 dark:text-slate-300"
                    >
                      <option value="">Or pick a built-in client avatar...</option>
                      {TESTIMONIAL_AVATAR_PRESETS.map((src) => (
                        <option key={src} value={src}>
                          {src}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      Testimonial Quote *
                    </label>
                    <Textarea
                      required
                      rows={4}
                      value={testText}
                      onChange={(e) => setTestText(e.target.value)}
                      placeholder="What did the client say about working with Nexapath?"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={saving}
                    className="w-full rounded-xl bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 text-white font-semibold"
                  >
                    {editingTestimonialId !== null ? (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Update Testimonial
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-2" />
                        Publish Testimonial
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
            )}

            <div className={cn("space-y-4", canManageTestimonials ? "lg:col-span-7" : "lg:col-span-12")}>
              {cms.testimonials.length === 0 && (
                <Card className="bg-white/95 dark:bg-brand-900/60 border border-teal-200/80 dark:border-white/10">
                  <CardContent className="p-8 text-center text-sm text-slate-600 dark:text-slate-300">
                    No customer testimonials yet. Add your first client review using the form.
                  </CardContent>
                </Card>
              )}
              {cms.testimonials.length > 1 && (
                <div className="flex items-center justify-between gap-2 rounded-xl bg-teal-50/70 dark:bg-brand-900/45 border border-teal-200/70 dark:border-white/10 px-3.5 py-2 text-xs text-slate-600 dark:text-slate-300">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <GripVertical className="w-3.5 h-3.5 text-teal-600 dark:text-cyan-400 shrink-0" />
                    Drag reviews or use arrows to reorder testimonial carousel order
                  </span>
                  <span className="font-semibold text-brand-950 dark:text-white shrink-0">
                    {cms.testimonials.length} Reviews
                  </span>
                </div>
              )}
              {cms.testimonials.map((item, idx) => {
                const isDragged = draggedOrder?.section === "testimonials" && draggedOrder.index === idx
                const isDragOver = dragOverOrder?.section === "testimonials" && dragOverOrder.index === idx
                return (
                <Card
                  key={item.id}
                  {...getReorderDragProps("testimonials", idx)}
                  className={cn(
                    "bg-white/95 dark:bg-brand-900/60 border border-teal-200/80 dark:border-white/10 shadow-sm transition-all cursor-grab active:cursor-grabbing",
                    isDragged && "opacity-55 scale-[0.99]",
                    isDragOver && "ring-2 ring-cyan-400 border-teal-500 shadow-lg",
                  )}
                >
                  <CardContent className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5 flex-1 min-w-0">
                      <img
                        src={item.avatar || "/placeholder-user.jpg"}
                        alt={item.name}
                        className="w-12 h-12 rounded-full object-cover border border-teal-200 dark:border-white/15 shrink-0 pointer-events-none"
                      />
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant="outline"
                            className="text-[10px] font-bold inline-flex items-center gap-1 border-teal-200 dark:border-white/15"
                          >
                            <GripVertical className="w-3 h-3 text-teal-600 dark:text-cyan-400" />
                            #{idx + 1}
                          </Badge>
                          <h3 className="font-bold text-brand-950 dark:text-white">{item.name}</h3>
                          <Badge className="bg-teal-100 text-teal-800 dark:bg-brand-950 dark:text-cyan-300">
                            {item.service}
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {item.role} · {item.location}
                        </p>
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={cn(
                                "w-3.5 h-3.5",
                                star <= item.rating
                                  ? "text-amber-400 fill-amber-400"
                                  : "text-slate-300 dark:text-slate-600",
                              )}
                            />
                          ))}
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                          &ldquo;{item.text}&rdquo;
                        </p>
                        <p className="text-[11px] font-medium text-teal-700 dark:text-cyan-400">
                          Project: {item.project}
                        </p>
                      </div>
                    </div>
                    {canManageTestimonials && (
                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          disabled={saving || idx === 0}
                          aria-label={`Move ${item.name} up`}
                          title="Move up"
                          onClick={() => void reorderListByIndex("testimonials", idx, idx - 1)}
                          className="h-8 w-8 rounded-lg"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          disabled={saving || idx === cms.testimonials.length - 1}
                          aria-label={`Move ${item.name} down`}
                          title="Move down"
                          onClick={() => void reorderListByIndex("testimonials", idx, idx + 1)}
                          className="h-8 w-8 rounded-lg"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => startEditTestimonial(item)}
                          className="h-8"
                        >
                          <Edit3 className="w-3.5 h-3.5 mr-1" />
                          Edit
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteTestimonial(item.id)}
                          className="h-8"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
                )
              })}
            </div>
          </div>
        )}

        {/* TAB 5: AI CHAT ASSISTANT MANAGEMENT */}
        {activeTab === "aiChat" && (
          <div className="space-y-6">
            {/* Live Online / Offline Status Card */}
            <Card className="bg-white dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
              <CardContent className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="relative shrink-0">
                    <img
                      src={logo.src}
                      alt="Nexapath AI Logo"
                      width={48}
                      height={48}
                      decoding="async"
                      className="w-12 h-12 rounded-2xl object-cover ring-1 ring-cyan-400/35 shadow-sm bg-brand-950"
                    />
                    <span
                      className={cn(
                        "absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-brand-950",
                        chatForm.enabled ? "bg-emerald-500" : "bg-amber-500",
                      )}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-brand-950 dark:text-white truncate">
                        {chatForm.assistantName || "Nexapath AI"}
                      </h2>
                      <Badge
                        className={cn(
                          "border-none font-bold",
                          chatForm.enabled
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
                        )}
                      >
                        {chatForm.enabled ? "Online on Website" : "Offline"}
                      </Badge>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                      {chatForm.enabled
                        ? "Visitors can chat with Nexapath AI using live CMS data and quick actions."
                        : chatForm.showWhenOffline
                          ? "AI replies are paused — website widget displays your offline message & inquiry form."
                          : "Chat launcher is completely hidden from public website visitors."}
                    </p>
                  </div>
                </div>

                {canManageAiChat && (
                  <Button
                    type="button"
                    disabled={saving}
                    onClick={handleToggleAiChatOnline}
                    className={cn(
                      "rounded-full font-semibold shrink-0",
                      chatForm.enabled
                        ? "bg-amber-500 hover:bg-amber-600 text-white"
                        : "bg-emerald-600 hover:bg-emerald-700 text-white",
                    )}
                  >
                    <Power className="w-4 h-4 mr-1.5" />
                    {chatForm.enabled ? "Set Offline" : "Set Online"}
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Full AI Chat Configuration Form */}
            <form onSubmit={handleSaveAiChat} className="grid lg:grid-cols-12 gap-6">
              {/* Left: Identity, Engine & Feature Toggles */}
              <Card className="lg:col-span-5 bg-white dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm h-fit">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-bold text-brand-950 dark:text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                    Widget Identity &amp; Features
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label
                      htmlFor="chat-assistant-name"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
                    >
                      Assistant Name
                    </label>
                    <Input
                      id="chat-assistant-name"
                      disabled={!canManageAiChat}
                      value={chatForm.assistantName}
                      onChange={(e) => setChatForm((prev) => ({ ...prev, assistantName: e.target.value }))}
                      placeholder="Nexapath AI"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="chat-assistant-tagline"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
                    >
                      Header Tagline
                    </label>
                    <Input
                      id="chat-assistant-tagline"
                      disabled={!canManageAiChat}
                      value={chatForm.assistantTagline}
                      onChange={(e) => setChatForm((prev) => ({ ...prev, assistantTagline: e.target.value }))}
                      placeholder="Digital Solutions Assistant"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="chat-position"
                        className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
                      >
                        Widget Corner
                      </label>
                      <select
                        id="chat-position"
                        disabled={!canManageAiChat}
                        value={chatForm.position}
                        onChange={(e) =>
                          setChatForm((prev) => ({
                            ...prev,
                            position: e.target.value === "bottom-left" ? "bottom-left" : "bottom-right",
                          }))
                        }
                        className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                      >
                        <option value="bottom-right">Bottom Right</option>
                        <option value="bottom-left">Bottom Left</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="chat-auto-open"
                        className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
                      >
                        Auto-Open Delay
                      </label>
                      <select
                        id="chat-auto-open"
                        disabled={!canManageAiChat}
                        value={String(chatForm.autoOpenDelaySeconds)}
                        onChange={(e) =>
                          setChatForm((prev) => ({
                            ...prev,
                            autoOpenDelaySeconds: Number(e.target.value) || 0,
                          }))
                        }
                        className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                      >
                        <option value="0">Off (Click to open)</option>
                        <option value="5">After 5 seconds</option>
                        <option value="10">After 10 seconds</option>
                        <option value="20">After 20 seconds</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="chat-response-mode"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
                    >
                      AI Reply Engine
                    </label>
                    <select
                      id="chat-response-mode"
                      disabled={!canManageAiChat}
                      value={chatForm.responseMode}
                      onChange={(e) =>
                        setChatForm((prev) => ({
                          ...prev,
                          responseMode: e.target.value === "ai-api" ? "ai-api" : "smart",
                        }))
                      }
                      className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="smart">Smart Built-in Nexapath AI (Live CMS Data)</option>
                      <option value="ai-api">OpenAI / Gemini API (with Smart Fallback)</option>
                    </select>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      Smart mode works out-of-the-box using your live Services, Projects, Jobs, and Knowledge Notes.
                      External API mode also reads <code className="font-mono">OPENAI_API_KEY</code> or{" "}
                      <code className="font-mono">GEMINI_API_KEY</code> if set.
                    </p>
                  </div>

                  <div className="pt-1 space-y-2.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      Feature Controls
                    </p>
                    {[
                      {
                        key: "showWhenOffline" as const,
                        label: "Show widget when Offline",
                        desc: "Display offline message & contact form instead of hiding launcher",
                      },
                      {
                        key: "showQuickPrompts" as const,
                        label: "Show Suggested Quick Prompts",
                        desc: "Clickable starter question buttons for visitors",
                      },
                      {
                        key: "enableLeadCapture" as const,
                        label: "Enable In-Chat Quote / Inquiry Form",
                        desc: "Allow visitors to submit project inquiries right inside chat",
                      },
                      {
                        key: "allowClearChat" as const,
                        label: "Allow Visitors to Reset Chat",
                        desc: "Show new-conversation button in chat header",
                      },
                    ].map((opt) => (
                      <label
                        key={opt.key}
                        className="flex items-start gap-2.5 rounded-xl border border-slate-200 dark:border-white/10 p-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-white/[0.03]"
                      >
                        <input
                          type="checkbox"
                          disabled={!canManageAiChat}
                          checked={Boolean(chatForm[opt.key])}
                          onChange={(e) => setChatForm((prev) => ({ ...prev, [opt.key]: e.target.checked }))}
                          className="mt-0.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                        />
                        <span className="leading-tight">
                          <span className="block text-xs font-semibold text-brand-950 dark:text-white">
                            {opt.label}
                          </span>
                          <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {opt.desc}
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Right: Messages, Quick Prompts & Custom Knowledge */}
              <Card className="lg:col-span-7 bg-white dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-bold text-brand-950 dark:text-white flex items-center gap-2">
                    <Bot className="w-4 h-4 text-teal-600 dark:text-cyan-400" />
                    Messages, Quick Prompts &amp; AI Knowledge
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="chat-welcome-msg"
                        className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
                      >
                        Welcome Message (Online)
                      </label>
                      <Textarea
                        id="chat-welcome-msg"
                        rows={3}
                        disabled={!canManageAiChat}
                        value={chatForm.welcomeMessage}
                        onChange={(e) => setChatForm((prev) => ({ ...prev, welcomeMessage: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="chat-offline-msg"
                        className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
                      >
                        Offline Message (When Paused)
                      </label>
                      <Textarea
                        id="chat-offline-msg"
                        rows={3}
                        disabled={!canManageAiChat}
                        value={chatForm.offlineMessage}
                        onChange={(e) => setChatForm((prev) => ({ ...prev, offlineMessage: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="chat-quick-prompts"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
                    >
                      Suggested Quick Prompts (one per line, max 8)
                    </label>
                    <Textarea
                      id="chat-quick-prompts"
                      rows={4}
                      disabled={!canManageAiChat}
                      value={chatPromptsText}
                      onChange={(e) => setChatPromptsText(e.target.value)}
                      placeholder="What services do you offer?"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="chat-system-prompt"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
                    >
                      AI System Prompt / Assistant Tone
                    </label>
                    <Textarea
                      id="chat-system-prompt"
                      rows={2}
                      disabled={!canManageAiChat}
                      value={chatForm.systemPrompt}
                      onChange={(e) => setChatForm((prev) => ({ ...prev, systemPrompt: e.target.value }))}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="chat-knowledge-notes"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
                    >
                      Custom Company Knowledge &amp; FAQ Notes
                    </label>
                    <Textarea
                      id="chat-knowledge-notes"
                      rows={4}
                      disabled={!canManageAiChat}
                      value={chatForm.knowledgeNotes}
                      onChange={(e) => setChatForm((prev) => ({ ...prev, knowledgeNotes: e.target.value }))}
                      placeholder="Add pricing tiers, office hours, NDA policy, or special announcements for AI replies..."
                    />
                  </div>

                  {canManageAiChat && (
                    <div className="flex flex-wrap items-center gap-2.5 pt-2">
                      <Button
                        type="submit"
                        disabled={saving}
                        className="rounded-full bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 text-white font-semibold"
                      >
                        <Save className="w-4 h-4 mr-1.5" />
                        {saving ? "Saving..." : "Save AI Chat Settings"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={saving}
                        onClick={handleResetAiChat}
                        className="rounded-full border-slate-200 dark:border-white/15"
                      >
                        <RotateCcw className="w-4 h-4 mr-1.5" />
                        Reset AI Defaults
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </form>
          </div>
        )}

        {/* TAB: CONTACT MESSAGES / INQUIRIES INBOX */}
        {activeTab === "inquiries" && (
          <div className="space-y-6">
            {/* Summary + Email Transport Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <Card className="bg-white dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Total Messages
                    </p>
                    <p className="text-2xl font-bold text-brand-950 dark:text-white mt-1">{inquiries.length}</p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-teal-100 dark:bg-brand-950 text-teal-700 dark:text-cyan-300 flex items-center justify-center">
                    <Mail className="w-5 h-5" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-white dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Unread (New)
                    </p>
                    <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
                      {unreadInquiriesCount}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 flex items-center justify-center">
                    <Bell className="w-5 h-5" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-white dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Replied
                    </p>
                    <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                      {inquiries.filter((i) => i.status === "replied").length}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-white dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
                <CardContent className="p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Email Alert Status
                    </p>
                    <p
                      className={cn(
                        "text-sm font-bold mt-1.5 truncate",
                        emailConfigured ? "text-emerald-600 dark:text-emerald-400" : "text-teal-700 dark:text-cyan-300",
                      )}
                    >
                      {emailConfigured ? `Active (${emailProvider || "Configured"})` : "Inbox + Netlify Ready"}
                    </p>
                  </div>
                  <div
                    className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                      emailConfigured
                        ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
                        : "bg-teal-100 dark:bg-brand-950 text-teal-700 dark:text-cyan-300",
                    )}
                  >
                    <Globe className="w-5 h-5" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {!emailConfigured && (
              <div className="rounded-xl px-4 py-3 border bg-teal-50/80 dark:bg-brand-900/50 border-teal-200/80 dark:border-white/10 text-xs text-slate-700 dark:text-slate-300 leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <strong>Contact Form Active:</strong> Visitor submissions are saved directly to this Admin Inbox and
                  automatically forwarded to <strong>Netlify Forms</strong>. To send instant email notifications,
                  configure your SMTP credentials in the <strong>SMTP &amp; Email</strong> tab (or add host environment variables).
                  {inquiriesStorage === "tmp" &&
                    " Connect free Neon/Netlify Postgres (DATABASE_URL), Turso SQLite, or Upstash KV for permanent cloud database storage on serverless hosts."}
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => selectTab("smtp")}
                  className="rounded-full text-xs bg-gradient-to-r from-[#14b8a6] to-[#0284c7] text-white border-0 shrink-0 self-start sm:self-center"
                >
                  Configure SMTP
                </Button>
              </div>
            )}

            {/* Filter & Action Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: "all", label: `All (${inquiries.length})` },
                    { id: "new", label: `New (${unreadInquiriesCount})` },
                    { id: "read", label: `Read (${inquiries.filter((i) => i.status === "read").length})` },
                    { id: "replied", label: `Replied (${inquiries.filter((i) => i.status === "replied").length})` },
                  ] as const
                ).map((item) => (
                  <Button
                    key={item.id}
                    type="button"
                    size="sm"
                    variant={inquiryFilter === item.id ? "default" : "outline"}
                    onClick={() => setInquiryFilter(item.id)}
                    className={cn(
                      "rounded-full h-8 text-xs",
                      inquiryFilter === item.id
                        ? "bg-gradient-to-r from-[#14b8a6] to-[#0284c7] text-white border-0"
                        : "",
                    )}
                  >
                    {item.label}
                  </Button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={savingInquiries}
                  onClick={loadInquiries}
                  className="rounded-full h-8 text-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1" />
                  Refresh
                </Button>
                {inquiries.length > 0 && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={savingInquiries}
                    onClick={handleClearInquiries}
                    className="rounded-full h-8 text-xs text-red-600 hover:text-red-700 border-red-200 dark:border-red-500/30"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1" />
                    Clear All
                  </Button>
                )}
              </div>
            </div>

            {/* Inquiries List */}
            {inquiries.filter((inq) => inquiryFilter === "all" || inq.status === inquiryFilter).length === 0 ? (
              <Card className="bg-white dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
                <CardContent className="p-10 text-center space-y-2">
                  <Mail className="w-8 h-8 text-teal-500 mx-auto opacity-80" />
                  <p className="text-sm font-semibold text-brand-950 dark:text-white">
                    {inquiries.length === 0 ? "No contact messages yet" : "No messages match this filter"}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Submissions from the Contact page and AI Chat widget appear here immediately.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {inquiries
                  .filter((inq) => inquiryFilter === "all" || inq.status === inquiryFilter)
                  .map((inq) => (
                    <Card
                      key={inq.id}
                      className={cn(
                        "bg-white dark:bg-brand-900/60 border shadow-sm transition-colors",
                        inq.status === "new"
                          ? "border-teal-300 dark:border-cyan-400/40"
                          : "border-slate-200 dark:border-white/10",
                      )}
                    >
                      <CardContent className="p-5 space-y-3.5">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="space-y-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-teal-100 dark:bg-brand-950 text-teal-700 dark:text-cyan-300">
                                {inq.referenceId}
                              </span>
                              <Badge
                                className={cn(
                                  "text-[10px] uppercase",
                                  inq.status === "new"
                                    ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                                    : inq.status === "replied"
                                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                      : "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300",
                                )}
                              >
                                {inq.status}
                              </Badge>
                              <Badge variant="outline" className="text-[10px]">
                                {inq.source === "ai-chat" ? "AI Chat Lead" : "Contact Form"}
                              </Badge>
                              {inq.netlifySubmitted && (
                                <Badge variant="secondary" className="text-[10px]">
                                  Netlify Forms
                                </Badge>
                              )}
                              {inq.notificationSent && (
                                <Badge className="text-[10px] bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                                  Email Sent
                                </Badge>
                              )}
                            </div>
                            <h3 className="text-base font-bold text-brand-950 dark:text-white break-words">
                              {inq.subject}
                            </h3>
                          </div>

                          <span className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1 shrink-0">
                            <Clock className="w-3.5 h-3.5" />
                            {formatAccessTimestamp(inq.createdAt)}
                          </span>
                        </div>

                        <div className="grid sm:grid-cols-3 gap-2.5 text-xs bg-slate-50 dark:bg-brand-950/50 border border-slate-200/70 dark:border-white/10 rounded-xl p-3">
                          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200 min-w-0">
                            <Users className="w-3.5 h-3.5 text-teal-600 dark:text-cyan-400 shrink-0" />
                            <span className="truncate font-semibold">
                              {inq.firstName} {inq.lastName}
                            </span>
                          </div>
                          <a
                            href={`mailto:${inq.email}`}
                            className="flex items-center gap-2 text-teal-700 dark:text-cyan-300 hover:underline min-w-0"
                          >
                            <Mail className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{inq.email}</span>
                          </a>
                          <a
                            href={`tel:${inq.phone}`}
                            className="flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:underline min-w-0"
                          >
                            <Phone className="w-3.5 h-3.5 text-teal-600 dark:text-cyan-400 shrink-0" />
                            <span className="truncate">
                              {inq.phone} ({inq.preferredContact})
                            </span>
                          </a>
                        </div>

                        <p className="text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed bg-white dark:bg-brand-950/30 rounded-xl p-3.5 border border-slate-100 dark:border-white/10">
                          {inq.message}
                        </p>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Button asChild size="sm" variant="outline" className="h-8 text-xs rounded-full">
                              <a
                                href={`mailto:${encodeURIComponent(inq.email)}?subject=${encodeURIComponent(`Re: ${inq.subject}`)}`}
                              >
                                <Mail className="w-3.5 h-3.5 mr-1.5" />
                                Reply via Email
                              </a>
                            </Button>
                            {inq.status !== "read" && (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={savingInquiries}
                                onClick={() => handleUpdateInquiryStatus(inq.id, "read")}
                                className="h-8 text-xs rounded-full"
                              >
                                Mark Read
                              </Button>
                            )}
                            {inq.status !== "replied" && (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={savingInquiries}
                                onClick={() => handleUpdateInquiryStatus(inq.id, "replied")}
                                className="h-8 text-xs rounded-full border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500/30 dark:text-emerald-300"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                                Mark Replied
                              </Button>
                            )}
                          </div>

                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            disabled={savingInquiries}
                            onClick={() => handleDeleteInquiry(inq.id)}
                            className="h-8 text-xs rounded-full"
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-1" />
                            Delete
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* TAB: WEBSITE INQUIRIES (PRODUCT SHOWCASE LEADS) */}
        {activeTab === "productInquiries" && (
          <AdminWebsiteInquiriesPanel
            inquiries={productInquiries}
            storage={productInquiriesStorage}
            teamMembers={cms.teamMembers}
            emailConfigured={emailConfigured}
            emailProvider={emailProvider}
            defaultEnvRecipient={productInquiryEnvRecipient}
            settings={productInquirySettings}
            loading={loadingProductInquiries}
            saving={savingProductInquiries}
            onRefresh={loadProductInquiries}
            onUpdateInquiry={handleUpdateProductInquiry}
            onDeleteInquiry={handleDeleteProductInquiry}
            onSaveSettings={handleSaveProductInquirySettings}
            onOpenSmtpSettings={() => selectTab("smtp")}
          />
        )}

        {/* TAB: SOCIAL MEDIA LINKS & ICONS */}
        {activeTab === "socialLinks" && (
          <div className="space-y-6">
            {/* Live Public Preview Banner */}
            <Card className="bg-white/95 dark:bg-brand-900/60 border border-teal-200/80 dark:border-white/10 shadow-sm">
              <CardContent className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <Share2 className="w-4 h-4 text-teal-600 dark:text-cyan-400 shrink-0" />
                    <h2 className="text-base sm:text-lg font-bold text-brand-950 dark:text-white">
                      Live Footer &amp; Contact Page Preview
                    </h2>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    {activeSocialCount} active channel{activeSocialCount === 1 ? "" : "s"} visible on your public site.
                    Add any social profile with its platform icon, reorder links, or hide channels anytime.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 rounded-2xl bg-slate-50/90 dark:bg-brand-950/70 border border-slate-200/80 dark:border-white/10 px-4 py-3 shrink-0 max-w-full overflow-x-auto">
                  {activeSocialCount > 0 ? (
                    <SocialLinksBar variant="icon" items={socialLinksList} />
                  ) : (
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      No visible social icons right now.
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>

            <div className="grid lg:grid-cols-12 gap-6 items-start">
              {/* Left Form: Add / Edit Social Media Channel & Icon */}
              <Card className="lg:col-span-5 bg-white/95 dark:bg-brand-900/60 border border-teal-200/80 dark:border-white/10 shadow-md">
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  <CardTitle className="text-lg text-brand-950 dark:text-white">
                    {editingSocialId ? "Edit Social Link" : "Add Social Media Link"}
                  </CardTitle>
                  {editingSocialId && (
                    <Button type="button" variant="ghost" size="sm" onClick={resetSocialForm}>
                      Cancel
                    </Button>
                  )}
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSaveSocial} className="space-y-4">
                    <div>
                      <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
                        Choose Platform Icon *
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {SOCIAL_PLATFORMS.map((platform) => {
                          const selected = socialPlatform === platform.id
                          return (
                            <button
                              key={platform.id}
                              type="button"
                              disabled={!canManageSocialLinks || saving}
                              onClick={() => handleSelectSocialPlatform(platform.id)}
                              className={cn(
                                "flex items-center gap-2 px-2.5 py-2 rounded-xl border text-left text-xs font-semibold transition-all",
                                selected
                                  ? "bg-teal-50 dark:bg-teal-950/70 border-teal-500 dark:border-cyan-400 text-teal-800 dark:text-cyan-300 shadow-sm ring-1 ring-teal-500/30"
                                  : "bg-white dark:bg-brand-950/50 border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-teal-300 dark:hover:border-teal-400/40",
                              )}
                            >
                              <span
                                className={cn(
                                  "w-6 h-6 rounded-lg flex items-center justify-center shrink-0",
                                  selected
                                    ? "bg-gradient-to-br from-teal-600 to-cyan-500 text-white"
                                    : "bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300",
                                )}
                              >
                                <SocialPlatformIcon platform={platform.id} className="w-3.5 h-3.5" />
                              </span>
                              <span className="truncate">{platform.label}</span>
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="social-label-input"
                        className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
                      >
                        Display Label *
                      </label>
                      <Input
                        id="social-label-input"
                        required
                        disabled={!canManageSocialLinks || saving}
                        value={socialLabel}
                        onChange={(e) => setSocialLabel(e.target.value)}
                        placeholder={getSocialPlatformMeta(socialPlatform).label}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="social-url-input"
                        className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
                      >
                        Profile / Channel URL *
                      </label>
                      <Input
                        id="social-url-input"
                        required
                        disabled={!canManageSocialLinks || saving}
                        value={socialUrl}
                        onChange={(e) => setSocialUrl(e.target.value)}
                        placeholder={getSocialPlatformMeta(socialPlatform).placeholder}
                      />
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                        Enter a full link starting with <code className="font-mono">https://</code> (or{" "}
                        <code className="font-mono">wa.me</code> / <code className="font-mono">mailto:</code>).
                      </p>
                    </div>

                    <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        disabled={!canManageSocialLinks || saving}
                        checked={socialEnabled}
                        onChange={(e) => setSocialEnabled(e.target.checked)}
                        className="rounded border-input accent-teal-600"
                      />
                      <span>Visible in Footer &amp; Contact page</span>
                    </label>

                    {canManageSocialLinks && (
                      <Button
                        type="submit"
                        disabled={saving}
                        className="w-full rounded-full bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 text-white font-semibold"
                      >
                        {editingSocialId ? (
                          <>
                            <Save className="w-4 h-4 mr-2" />
                            Update Social Link
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-4 mr-2" />
                            Add Social Link
                          </>
                        )}
                      </Button>
                    )}
                  </form>
                </CardContent>
              </Card>

              {/* Right Column: Configured Social Links List */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-brand-950 dark:text-white">
                      Configured Social Channels ({socialLinksList.length})
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Icons render left-to-right in this exact order on the public site.
                    </p>
                  </div>
                  {canManageSocialLinks && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={saving}
                      onClick={handleResetSocialDefaults}
                      className="rounded-full text-xs border-slate-200 dark:border-white/15"
                    >
                      <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                      Reset Defaults
                    </Button>
                  )}
                </div>

                {socialLinksList.length === 0 && (
                  <Card className="bg-white/95 dark:bg-brand-900/60 border border-teal-200/80 dark:border-white/10">
                    <CardContent className="p-8 text-center text-sm text-slate-600 dark:text-slate-300">
                      No social media links configured yet. Choose a platform icon on the left to add your first link.
                    </CardContent>
                  </Card>
                )}

                {socialLinksList.map((item, idx) => {
                  const meta = getSocialPlatformMeta(item.platform)
                  return (
                    <Card
                      key={item.id}
                      className={cn(
                        "bg-white/95 dark:bg-brand-900/60 border shadow-sm transition-opacity",
                        item.enabled
                          ? "border-teal-200/80 dark:border-white/10"
                          : "border-slate-200/70 dark:border-white/10 opacity-75",
                      )}
                    >
                      <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5 min-w-0 flex-1">
                          <div
                            className={cn(
                              "w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-sm",
                              item.enabled
                                ? "bg-gradient-to-br from-teal-600 to-cyan-500 text-white"
                                : "bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-400",
                            )}
                          >
                            <SocialPlatformIcon platform={item.platform} className="w-5 h-5" />
                          </div>

                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-bold text-brand-950 dark:text-white truncate">{item.label}</h4>
                              <Badge className="bg-teal-100 text-teal-800 dark:bg-brand-950 dark:text-cyan-300 border-0 text-[10px]">
                                {meta.label}
                              </Badge>
                              <Badge
                                className={cn(
                                  "border-0 text-[10px]",
                                  item.enabled
                                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                    : "bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-400",
                                )}
                              >
                                {item.enabled ? "Visible" : "Hidden"}
                              </Badge>
                            </div>
                            <a
                              href={sanitizeSocialHref(item.url) || "#"}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-teal-700 dark:text-cyan-300 hover:underline break-all max-w-full"
                            >
                              <span className="truncate max-w-[260px] sm:max-w-[360px]">{item.url}</span>
                              <ExternalLink className="w-3 h-3 shrink-0" />
                            </a>
                          </div>
                        </div>

                        {canManageSocialLinks && (
                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            <Button
                              type="button"
                              size="icon"
                              variant="outline"
                              disabled={saving || idx === 0}
                              aria-label={`Move ${item.label} up`}
                              onClick={() => handleMoveSocial(item.id, "up")}
                              className="h-8 w-8 rounded-lg"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              type="button"
                              size="icon"
                              variant="outline"
                              disabled={saving || idx === socialLinksList.length - 1}
                              aria-label={`Move ${item.label} down`}
                              onClick={() => handleMoveSocial(item.id, "down")}
                              className="h-8 w-8 rounded-lg"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={saving}
                              onClick={() => handleToggleSocialEnabled(item.id)}
                              className="h-8 rounded-lg text-xs"
                            >
                              {item.enabled ? (
                                <>
                                  <EyeOff className="w-3.5 h-3.5 mr-1" />
                                  Hide
                                </>
                              ) : (
                                <>
                                  <Eye className="w-3.5 h-3.5 mr-1" />
                                  Show
                                </>
                              )}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={saving}
                              onClick={() => startEditSocial(item)}
                              className="h-8 rounded-lg text-xs"
                            >
                              <Edit3 className="w-3.5 h-3.5 mr-1" />
                              Edit
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              disabled={saving}
                              onClick={() => handleDeleteSocial(item.id)}
                              className="h-8 rounded-lg text-xs"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB: FOOTER WORLD CLOCKS & FLAGS */}
        {activeTab === "worldClocks" && (
          <div className="space-y-6">
            {/* Live Footer Clocks Preview */}
            <Card className="bg-white/95 dark:bg-brand-900/60 border border-teal-200/80 dark:border-white/10 shadow-sm">
              <CardContent className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-teal-600 dark:text-cyan-400 shrink-0" />
                      <h2 className="text-base sm:text-lg font-bold text-brand-950 dark:text-white">
                        Live Footer World Watches Preview
                      </h2>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                      {activeClocksCount} visible watch{activeClocksCount === 1 ? "" : "es"} shown in the footer. Add any
                      country timezone, pick a flag or upload a custom flag, and reorder freely.
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-50/90 dark:bg-brand-950/70 border border-slate-200/80 dark:border-white/10 p-3 sm:p-4">
                  <FooterWorldWatches previewItems={worldClocksList} isPreview />
                </div>
              </CardContent>
            </Card>

            <div className="grid lg:grid-cols-12 gap-6 items-start">
              {/* Left Form: Add / Edit Footer Clock */}
              <Card className="lg:col-span-5 bg-white/95 dark:bg-brand-900/60 border border-teal-200/80 dark:border-white/10 shadow-md">
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  <CardTitle className="text-lg text-brand-950 dark:text-white">
                    {editingClockId ? "Edit Footer Watch" : "Add World Watch & Flag"}
                  </CardTitle>
                  {editingClockId && (
                    <Button type="button" variant="ghost" size="sm" onClick={resetClockForm}>
                      Cancel
                    </Button>
                  )}
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSaveClock} className="space-y-4">
                    {/* Quick Country Presets */}
                    <div>
                      <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
                        Quick Country Preset
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {WORLD_CLOCK_PRESETS.slice(0, 10).map((preset) => (
                          <button
                            key={`${preset.flagCode}-${preset.timezone}`}
                            type="button"
                            disabled={!canManageSocialLinks || saving}
                            onClick={() => applyClockPreset(preset)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-slate-200 dark:border-white/15 bg-white dark:bg-brand-950/60 hover:border-teal-400 hover:bg-teal-50/60 dark:hover:bg-white/10 text-[11px] font-semibold text-slate-700 dark:text-slate-200 transition-colors"
                          >
                            <CountryFlag flagCode={preset.flagCode} className="w-4 h-3 rounded-[2px]" />
                            <span>{preset.city}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Visual Flag Selector */}
                    <div>
                      <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
                        Choose Country Flag *
                      </span>
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                        {COUNTRY_FLAG_OPTIONS.map((opt) => {
                          const selected = clockFlagCode === opt.code
                          return (
                            <button
                              key={opt.code}
                              type="button"
                              disabled={!canManageSocialLinks || saving}
                              onClick={() => setClockFlagCode(opt.code)}
                              className={cn(
                                "flex items-center gap-1.5 px-2 py-1.5 rounded-lg border text-left text-[11px] font-semibold transition-all",
                                selected
                                  ? "bg-teal-50 dark:bg-teal-950/70 border-teal-500 dark:border-cyan-400 text-teal-800 dark:text-cyan-300 ring-1 ring-teal-500/30"
                                  : "bg-white dark:bg-brand-950/50 border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-teal-300",
                              )}
                            >
                              <CountryFlag
                                flagCode={opt.code}
                                customFlagUrl={opt.code === "custom" ? clockCustomFlagUrl : undefined}
                                className="w-5 h-3.5 rounded-[2px]"
                              />
                              <span className="truncate">{opt.label}</span>
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    {clockFlagCode === "custom" && (
                      <div className="rounded-xl border border-teal-200/80 dark:border-white/15 bg-slate-50/80 dark:bg-brand-950/60 p-3 space-y-2">
                        <label
                          htmlFor="clock-custom-flag-url"
                          className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                        >
                          Custom Flag Image URL or Upload
                        </label>
                        <div className="flex gap-2">
                          <Input
                            id="clock-custom-flag-url"
                            disabled={!canManageSocialLinks || saving}
                            value={clockCustomFlagUrl}
                            onChange={(e) => setClockCustomFlagUrl(e.target.value)}
                            placeholder="https://... or upload an image"
                            className="text-xs h-9"
                          />
                          <label className="inline-flex items-center justify-center px-3 h-9 rounded-md border border-teal-200 dark:border-white/15 bg-white dark:bg-brand-900 text-xs font-semibold text-teal-700 dark:text-cyan-300 cursor-pointer hover:bg-teal-50 shrink-0">
                            <Upload className="w-3.5 h-3.5 mr-1" />
                            Upload
                            <input
                              type="file"
                              accept="image/*"
                              disabled={!canManageSocialLinks || saving}
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0]
                                e.target.value = ""
                                if (!file) return
                                try {
                                  const dataUrl = await compressImageToDataUrl(file, 160)
                                  setClockCustomFlagUrl(dataUrl)
                                } catch {
                                  setNotice({ type: "error", text: "Unable to read custom flag image." })
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    )}

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="clock-country-input"
                          className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
                        >
                          Country Name *
                        </label>
                        <Input
                          id="clock-country-input"
                          required
                          disabled={!canManageSocialLinks || saving}
                          value={clockCountry}
                          onChange={(e) => setClockCountry(e.target.value)}
                          placeholder="e.g. Kuwait"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="clock-city-input"
                          className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
                        >
                          City / Office Label *
                        </label>
                        <Input
                          id="clock-city-input"
                          required
                          disabled={!canManageSocialLinks || saving}
                          value={clockCity}
                          onChange={(e) => setClockCity(e.target.value)}
                          placeholder="e.g. Kuwait City"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label
                          htmlFor="clock-timezone-input"
                          className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                        >
                          IANA Timezone *
                        </label>
                        <span
                          className={cn(
                            "text-[10px] font-bold px-2 py-0.5 rounded-full",
                            isValidIanaTimeZone(clockTimezone)
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                              : "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300",
                          )}
                        >
                          {isValidIanaTimeZone(clockTimezone) ? "Valid Timezone" : "Invalid Timezone"}
                        </span>
                      </div>
                      <Input
                        id="clock-timezone-input"
                        required
                        list="nexapath-world-timezones"
                        disabled={!canManageSocialLinks || saving}
                        value={clockTimezone}
                        onChange={(e) => handleClockTimezoneChange(e.target.value)}
                        placeholder="e.g. Asia/Kuwait or Asia/Kolkata"
                        className="font-mono text-xs"
                      />
                      <datalist id="nexapath-world-timezones">
                        {WORLD_CLOCK_PRESETS.map((p) => (
                          <option key={p.timezone} value={p.timezone}>
                            {p.country} — {p.city} ({p.utcOffset})
                          </option>
                        ))}
                      </datalist>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="clock-tz-code"
                          className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
                        >
                          Short Zone Code
                        </label>
                        <Input
                          id="clock-tz-code"
                          disabled={!canManageSocialLinks || saving}
                          value={clockTzCode}
                          onChange={(e) => setClockTzCode(e.target.value)}
                          placeholder="e.g. AST, IST, GST"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="clock-utc-offset"
                          className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
                        >
                          UTC Offset Label
                        </label>
                        <Input
                          id="clock-utc-offset"
                          disabled={!canManageSocialLinks || saving}
                          value={clockUtcOffset}
                          onChange={(e) => setClockUtcOffset(e.target.value)}
                          placeholder="e.g. UTC+3 or UTC+5:30"
                        />
                      </div>
                    </div>

                    <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        disabled={!canManageSocialLinks || saving}
                        checked={clockEnabled}
                        onChange={(e) => setClockEnabled(e.target.checked)}
                        className="rounded border-input accent-teal-600"
                      />
                      <span>Visible in Footer</span>
                    </label>

                    {canManageSocialLinks && (
                      <Button
                        type="submit"
                        disabled={saving}
                        className="w-full rounded-full bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 text-white font-semibold"
                      >
                        {editingClockId ? (
                          <>
                            <Save className="w-4 h-4 mr-2" />
                            Update Footer Watch
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-4 mr-2" />
                            Add Watch to Footer
                          </>
                        )}
                      </Button>
                    )}
                  </form>
                </CardContent>
              </Card>

              {/* Right Column: Configured Footer Watches */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-brand-950 dark:text-white">
                      Configured World Watches ({worldClocksList.length})
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Clocks display in this order across your website footer with analog dial, SVG flag &amp; live time.
                    </p>
                  </div>
                  {canManageSocialLinks && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={saving}
                      onClick={handleResetClockDefaults}
                      className="rounded-full text-xs border-slate-200 dark:border-white/15"
                    >
                      <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                      Reset Kuwait &amp; India
                    </Button>
                  )}
                </div>

                {worldClocksList.length === 0 && (
                  <Card className="bg-white/95 dark:bg-brand-900/60 border border-teal-200/80 dark:border-white/10">
                    <CardContent className="p-8 text-center text-sm text-slate-600 dark:text-slate-300">
                      No world clocks configured yet. Pick a preset or add a timezone on the left.
                    </CardContent>
                  </Card>
                )}

                {worldClocksList.map((item, idx) => (
                  <Card
                    key={item.id}
                    className={cn(
                      "bg-white/95 dark:bg-brand-900/60 border shadow-sm transition-opacity",
                      item.enabled
                        ? "border-teal-200/80 dark:border-white/10"
                        : "border-slate-200/70 dark:border-white/10 opacity-75",
                    )}
                  >
                    <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        <CountryFlag
                          flagCode={item.flagCode}
                          customFlagUrl={item.customFlagUrl}
                          label={item.country}
                          className="w-10 h-7 rounded-md"
                        />

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="font-bold text-brand-950 dark:text-white truncate">
                              {item.country} · {item.city}
                            </h4>
                            <Badge className="bg-teal-100 text-teal-800 dark:bg-brand-950 dark:text-cyan-300 border-0 text-[10px] font-mono">
                              {item.tzCode || getUtcOffsetDisplay(item.timezone)} ({item.utcOffset || getUtcOffsetDisplay(item.timezone)})
                            </Badge>
                            <Badge
                              className={cn(
                                "border-0 text-[10px]",
                                item.enabled
                                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                  : "bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-400",
                              )}
                            >
                              {item.enabled ? "Visible" : "Hidden"}
                            </Badge>
                          </div>
                          <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                            {item.timezone}
                          </p>
                        </div>
                      </div>

                      {canManageSocialLinks && (
                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            disabled={saving || idx === 0}
                            aria-label={`Move ${item.country} up`}
                            onClick={() => handleMoveClock(item.id, "up")}
                            className="h-8 w-8 rounded-lg"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            disabled={saving || idx === worldClocksList.length - 1}
                            aria-label={`Move ${item.country} down`}
                            onClick={() => handleMoveClock(item.id, "down")}
                            className="h-8 w-8 rounded-lg"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={saving}
                            onClick={() => handleToggleClockEnabled(item.id)}
                            className="h-8 rounded-lg text-xs"
                          >
                            {item.enabled ? (
                              <>
                                <EyeOff className="w-3.5 h-3.5 mr-1" />
                                Hide
                              </>
                            ) : (
                              <>
                                <Eye className="w-3.5 h-3.5 mr-1" />
                                Show
                              </>
                            )}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={saving}
                            onClick={() => startEditClock(item)}
                            className="h-8 rounded-lg text-xs"
                          >
                            <Edit3 className="w-3.5 h-3.5 mr-1" />
                            Edit
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            disabled={saving}
                            onClick={() => handleDeleteClock(item.id)}
                            className="h-8 rounded-lg text-xs"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: CTA BANNER & BUSINESS CONTACT SETTINGS */}
        {activeTab === "ctaContact" && (
          <AdminCtaContactPanel
            config={cms.ctaContact || defaultCtaContactConfig}
            saving={saving}
            canManage={canManageSocialLinks || canPublish}
            onSave={async (nextConfig: CtaContactConfig) => {
              await persistCms(
                { ...cms, ctaContact: nextConfig },
                "Contact Us Page & CTA settings saved.",
              )
            }}
          />
        )}

        {/* TAB: SMTP & EMAIL DELIVERY SETTINGS */}
        {activeTab === "smtp" && (
          <AdminSmtpPanel
            config={smtpConfig}
            loading={loadingSmtp}
            canManage={canPublish}
            onReload={loadSmtpConfig}
            onConfigUpdated={(nextConfig, nextStatus) => {
              setSmtpConfig(nextConfig)
              if (nextStatus) {
                setEmailConfigured(Boolean(nextStatus.configured))
                setEmailProvider(nextStatus.provider ?? null)
              }
              void loadUsersAndLogs()
            }}
          />
        )}

        {/* TAB 6: PERMANENT ADMIN LOGIN HISTORY & AUDIT LOGS */}
        {activeTab === "users" && (
          <div className="space-y-6">
            {/* KPI Summary Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <Card className="bg-white dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Total Login Events
                    </p>
                    <p className="text-2xl font-bold text-brand-950 dark:text-white mt-1">{accessLogs.length}</p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-teal-100 dark:bg-brand-950 text-teal-700 dark:text-cyan-300 flex items-center justify-center">
                    <Shield className="w-5 h-5" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-white dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Successful Logins
                    </p>
                    <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                      {accessLogs.filter((l) => l.status === "success").length}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-white dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Failed / Blocked
                    </p>
                    <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
                      {accessLogs.filter((l) => l.status !== "success").length}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 flex items-center justify-center">
                    <Lock className="w-5 h-5" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-white dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Admin Changes Logged
                    </p>
                    <p className="text-2xl font-bold text-teal-700 dark:text-cyan-300 mt-1">{changeLogs.length}</p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-teal-100 dark:bg-brand-950 text-teal-700 dark:text-cyan-300 flex items-center justify-center">
                    <Edit3 className="w-5 h-5" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {usersStorage === "tmp" && (
              <div className="rounded-2xl px-4 py-3 border bg-slate-100 dark:bg-brand-900/50 border-slate-200 dark:border-white/10 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Protected Admin Login History mode: records sync via an encrypted server cookie in this browser and
                cannot be deleted. Click <strong>Save Permanently</strong> or connect{" "}
                <code className="font-mono">NETLIFY_DATABASE_URL</code> / <code className="font-mono">DATABASE_URL</code>{" "}
                for permanent multi-device storage.
              </div>
            )}

            {/* Login History & Access Locations Table (Permanent) */}
            <Card className="bg-white dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <CardTitle className="text-base font-bold text-brand-950 dark:text-white flex flex-wrap items-center gap-2">
                      <Globe className="w-4 h-4 text-teal-600 dark:text-cyan-400" />
                      <span>Login History &amp; Access Locations ({accessLogs.length})</span>
                      <Badge className="inline-flex items-center gap-1 text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30">
                        <Lock className="w-2.5 h-2.5" />
                        Permanent · Protected
                      </Badge>
                    </CardTitle>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {usersStorage === "tmp"
                        ? "Protected from deletion. Click Save Permanently to store login history permanently or connect a SQL database."
                        : `Saved permanently in ${dbStatus?.engineLabel || (usersStorage === "repo" ? "Node.js Local DB" : usersStorage === "kv" ? "Netlify Blobs / Cloud KV" : "PostgreSQL / Cloud SQL DB")} — records cannot be cleared.`}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={logStatusFilter}
                      onChange={(e) =>
                        setLogStatusFilter(e.target.value as "all" | "success" | "failed" | "blocked")
                      }
                      aria-label="Filter login logs by status"
                      className="h-8 rounded-md border border-input bg-background px-2.5 text-xs"
                    >
                      <option value="all">All Statuses</option>
                      <option value="success">Success</option>
                      <option value="failed">Failed</option>
                      <option value="blocked">Blocked</option>
                    </select>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={loadUsersAndLogs}
                      className="rounded-full h-8 text-xs"
                    >
                      <RotateCcw className="w-3.5 h-3.5 mr-1" />
                      Refresh
                    </Button>
                    {accessLogs.length > 0 && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={handleExportAccessLogsCsv}
                        className="h-8 text-xs rounded-full"
                      >
                        <Download className="w-3.5 h-3.5 mr-1" />
                        Export CSV
                      </Button>
                    )}
                    {usersStorage === "tmp" && (
                      <Button
                        type="button"
                        size="sm"
                        disabled={publishing}
                        onClick={() => handlePublishPermanent(undefined, true)}
                        className="h-8 text-xs rounded-full bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 text-white font-semibold shadow-sm"
                      >
                        <Save className="w-3.5 h-3.5 mr-1" />
                        {publishing ? "Saving..." : "Save Permanently"}
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {accessLogs.filter((l) => logStatusFilter === "all" || l.status === logStatusFilter).length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                    No login events matching this filter. Every admin sign-in automatically tracks location, IP, device,
                    and time here permanently.
                  </p>
                ) : (
                  <div className="overflow-x-auto max-h-[440px] overflow-y-auto rounded-xl border border-slate-200/80 dark:border-white/10">
                    <table className="w-full min-w-[640px] text-left border-collapse text-xs">
                      <thead className="sticky top-0 z-10 bg-slate-100/95 dark:bg-brand-950/95 backdrop-blur border-b border-slate-200 dark:border-white/10 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                        <tr>
                          <th className="py-2.5 px-3">Date &amp; Time</th>
                          <th className="py-2.5 px-3">Status</th>
                          <th className="py-2.5 px-3">Account</th>
                          <th className="py-2.5 px-3">Location</th>
                          <th className="py-2.5 px-3">IP Address</th>
                          <th className="py-2.5 px-3">Device &amp; Note</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/70 dark:divide-white/10 bg-white/80 dark:bg-brand-900/30">
                        {accessLogs
                          .filter((l) => logStatusFilter === "all" || l.status === logStatusFilter)
                          .map((log) => (
                            <tr
                              key={log.id}
                              className="hover:bg-teal-50/50 dark:hover:bg-white/[0.04] transition-colors align-top"
                            >
                              <td className="py-2.5 px-3 whitespace-nowrap text-[11px] text-slate-500 dark:text-slate-400">
                                {formatAccessTimestamp(log.timestamp)}
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                <Badge
                                  className={cn(
                                    "text-[10px] uppercase",
                                    log.status === "success"
                                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                      : log.status === "blocked"
                                        ? "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                                        : "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300",
                                  )}
                                >
                                  {log.status}
                                </Badge>
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                <div className="font-bold text-brand-950 dark:text-white">{log.userName}</div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                  <span className="font-mono">@{log.userId}</span> · {log.role}
                                </div>
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap text-slate-600 dark:text-slate-300">
                                {log.location}
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap font-mono text-[11px] text-slate-600 dark:text-slate-300">
                                {log.ip}
                              </td>
                              <td className="py-2.5 px-3 min-w-[160px] text-[11px] text-slate-600 dark:text-slate-300">
                                <div>{log.device}</div>
                                {log.reason && (
                                  <div className="text-red-600 dark:text-red-400 font-medium mt-0.5">{log.reason}</div>
                                )}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Admin Change Activity Logs (Permanent) */}
            <Card className="bg-white dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <CardTitle className="text-base font-bold text-brand-950 dark:text-white flex items-center gap-2">
                    <Edit3 className="w-4 h-4 text-teal-600 dark:text-cyan-400" />
                    Admin Change Activity Logs ({changeLogs.length})
                  </CardTitle>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={changeSectionFilter}
                      onChange={(e) => setChangeSectionFilter(e.target.value)}
                      aria-label="Filter change logs by section"
                      className="h-8 rounded-md border border-input bg-background px-2.5 text-xs"
                    >
                      <option value="all">All Sections</option>
                      <option value="Projects">Projects</option>
                      <option value="Jobs / Careers">Jobs / Careers</option>
                      <option value="About Us Team">About Us Team</option>
                      <option value="Testimonials">Testimonials</option>
                      <option value="AI Chat">AI Chat</option>
                      <option value="Social Media">Social Media</option>
                      <option value="World Clocks">World Clocks</option>
                      <option value="Inquiries">Inquiries</option>
                      <option value="Site Publish">Site Publish</option>
                    </select>
                    <Badge className="h-8 px-3 rounded-full inline-flex items-center gap-1.5 bg-teal-50 dark:bg-brand-950 text-teal-800 dark:text-cyan-300 border border-teal-200 dark:border-teal-400/25 font-semibold text-[11px]">
                      <Lock className="w-3 h-3" />
                      Permanent Audit
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {changeLogs.filter((c) => changeSectionFilter === "all" || c.section === changeSectionFilter).length ===
                0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                    No admin changes recorded yet. Every project, job, team, testimonial, social, clock, publish, and
                    reset update is permanently logged here automatically.
                  </p>
                ) : (
                  <div className="overflow-x-auto max-h-[440px] overflow-y-auto rounded-xl border border-slate-200/80 dark:border-white/10">
                    <table className="w-full min-w-[680px] text-left border-collapse text-xs">
                      <thead className="sticky top-0 z-10 bg-slate-100/95 dark:bg-brand-950/95 backdrop-blur border-b border-slate-200 dark:border-white/10 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                        <tr>
                          <th className="py-2.5 px-3">Date &amp; Time</th>
                          <th className="py-2.5 px-3">Action</th>
                          <th className="py-2.5 px-3">Section</th>
                          <th className="py-2.5 px-3">Admin</th>
                          <th className="py-2.5 px-3">Summary &amp; Details</th>
                          <th className="py-2.5 px-3">Location / IP</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/70 dark:divide-white/10 bg-white/80 dark:bg-brand-900/30">
                        {changeLogs
                          .filter((c) => changeSectionFilter === "all" || c.section === changeSectionFilter)
                          .map((chg) => (
                            <tr
                              key={chg.id}
                              className="hover:bg-teal-50/50 dark:hover:bg-white/[0.04] transition-colors align-top"
                            >
                              <td className="py-2.5 px-3 whitespace-nowrap text-[11px] text-slate-500 dark:text-slate-400">
                                {formatAccessTimestamp(chg.timestamp)}
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                <Badge
                                  className={cn(
                                    "text-[10px] uppercase",
                                    chg.action === "create"
                                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                      : chg.action === "delete"
                                        ? "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300"
                                        : chg.action === "publish"
                                          ? "bg-cyan-100 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300"
                                          : chg.action === "reset"
                                            ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                                            : "bg-teal-100 text-teal-700 dark:bg-brand-900 dark:text-cyan-300",
                                  )}
                                >
                                  {chg.action}
                                </Badge>
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                <Badge variant="outline" className="text-[10px]">
                                  {chg.section}
                                </Badge>
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                <div className="font-bold text-brand-950 dark:text-white">{chg.userName}</div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                  <span className="font-mono">@{chg.userId}</span> · {chg.role}
                                </div>
                              </td>
                              <td className="py-2.5 px-3 min-w-[200px]">
                                <div className="font-semibold text-brand-950 dark:text-white">{chg.summary}</div>
                                {chg.details && (
                                  <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                                    {chg.details}
                                  </div>
                                )}
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap text-[11px] text-slate-500 dark:text-slate-400">
                                <div>{chg.location}</div>
                                <div className="font-mono">
                                  {chg.ip} · {chg.device}
                                </div>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
          </div>
        </main>
      </div>

      {/* Permanent Publish Token Setup Modal (shown on read-only hosts if GITHUB_TOKEN env var is not configured) */}
      {showPublishModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="publish-modal-title"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
        >
          <Card className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-3xl bg-white dark:bg-brand-950 border border-teal-200 dark:border-teal-400/25 shadow-2xl">
            <div className="h-1.5 w-full bg-gradient-to-r from-brand-900 via-teal-600 to-cyan-500" />
            <CardHeader className="flex flex-row items-start justify-between gap-4 pb-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-teal-700 dark:text-cyan-300">
                  <Database className="w-3.5 h-3.5" />
                  Node.js Direct Database Setup
                </div>
                <CardTitle id="publish-modal-title" className="text-xl font-extrabold text-brand-950 dark:text-white">
                  Connect Free Database (Instant Permanent Saves)
                </CardTitle>
              </div>
              <button
                type="button"
                aria-label="Close publish dialog"
                onClick={() => {
                  setShowPublishModal(false)
                  setPublishAuditOnly(false)
                  setPublishModalError("")
                  setEnvTokenFailed(false)
                }}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </CardHeader>

            <CardContent className="space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Your Node.js backend manages all CMS content, Social Links, World Clocks, Login History, Audit Logs,
                and Contact Inquiries directly through SQL tables. Add one free cloud database env variable below so
                every click saves permanently in real time — <strong>no GitHub token required</strong>.
              </p>

              {publishModalError && (
                <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/30 px-4 py-3 text-xs sm:text-sm text-red-700 dark:text-red-300 leading-relaxed">
                  {publishModalError}
                </div>
              )}

              {envTokenFailed && (
                <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-500/30 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
                  <strong>Host Env Note:</strong> Your deployment already has <code className="font-mono">GITHUB_TOKEN</code>{" "}
                  set, but GitHub rejected it. Connecting a free database env variable below removes GitHub dependency completely.
                </div>
              )}

              {/* Free & Fast Database Options */}
              <div className="rounded-2xl bg-teal-50/80 dark:bg-brand-900/50 border border-teal-200/80 dark:border-white/10 p-3.5 space-y-2 text-xs text-slate-700 dark:text-slate-300">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-brand-950 dark:text-white">Recommended Free &amp; Fast Databases:</span>
                  <a
                    href="https://console.neon.tech/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-teal-700 dark:text-cyan-300 hover:underline"
                  >
                    Open Neon Postgres (Free)
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <ul className="list-disc pl-4 space-y-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                  <li>
                    <strong>Netlify DB / Neon PostgreSQL (Best &amp; Free):</strong> Enable Netlify DB or copy a free Neon{" "}
                    <code className="font-mono">DATABASE_URL</code> (<code className="font-mono">NETLIFY_DATABASE_URL</code>).
                    Tables auto-create and seed automatically on first request.
                  </li>
                  <li>
                    <strong>Turso Edge SQLite (Free 5 GB):</strong> Set{" "}
                    <code className="font-mono">TURSO_DATABASE_URL</code> +{" "}
                    <code className="font-mono">TURSO_AUTH_TOKEN</code> in Netlify / Vercel env vars and redeploy.
                  </li>
                  <li>
                    <strong>Upstash Redis / KV (Free):</strong> Set <code className="font-mono">KV_REST_API_URL</code>{" "}
                    + <code className="font-mono">KV_REST_API_TOKEN</code>.
                  </li>
                  <li>
                    <strong>Optional GitHub Backup Commit:</strong> Or enter a GitHub token below (with{" "}
                    <code className="font-mono">repo</code> permission for <code className="font-mono">{targetRepo}</code>)
                    to commit <code className="font-mono">data/cms.json</code> directly.
                  </li>
                </ul>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  handlePublishPermanent(githubTokenInput)
                }}
                className="space-y-4"
              >
                <div>
                  <label
                    htmlFor="github-publish-token"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 mb-1.5"
                  >
                    GitHub Personal Access Token *
                  </label>
                  <Input
                    id="github-publish-token"
                    type="password"
                    required
                    value={githubTokenInput}
                    onChange={(e) => setGithubTokenInput(e.target.value)}
                    placeholder="ghp_... or github_pat_... (with write access)"
                    className="rounded-xl"
                  />
                  <div className="flex items-center justify-between gap-2 mt-1.5">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Set <code className="font-mono font-semibold">GITHUB_TOKEN</code> in Vercel / Netlify env vars for
                      1-click saves.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowTargetOptions((prev) => !prev)}
                      className="text-[11px] font-semibold text-teal-700 dark:text-cyan-300 hover:underline shrink-0"
                    >
                      {showTargetOptions ? "Hide repo/branch" : "Change repo/branch"}
                    </button>
                  </div>
                </div>

                {showTargetOptions && (
                  <div className="grid sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label
                        htmlFor="github-target-repo"
                        className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
                      >
                        GitHub Repo
                      </label>
                      <Input
                        id="github-target-repo"
                        value={targetRepo}
                        onChange={(e) => setTargetRepo(e.target.value)}
                        placeholder="owner/repo"
                        className="h-9 text-xs font-mono rounded-xl"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="github-target-branch"
                        className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
                      >
                        Branch
                      </label>
                      <Input
                        id="github-target-branch"
                        value={targetBranch}
                        onChange={(e) => setTargetBranch(e.target.value)}
                        placeholder="master"
                        className="h-9 text-xs font-mono rounded-xl"
                      />
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleExportJson}
                    className="rounded-full border-teal-200 dark:border-white/15"
                  >
                    <Download className="w-4 h-4 mr-1.5" />
                    Download cms.json
                  </Button>
                  <Button
                    type="submit"
                    disabled={publishing || !githubTokenInput.trim()}
                    className="rounded-full bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 text-white font-semibold shadow-md"
                  >
                    <Cloud className="w-4 h-4 mr-1.5" />
                    {publishing ? "Publishing..." : "Publish & Save Permanently"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
