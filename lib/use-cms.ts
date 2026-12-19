"use client"

import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react"
import { projects as defaultProjects } from "@/lib/projects"
import { jobs as defaultJobs } from "@/lib/careers"
import { teamMembers as defaultTeamMembers } from "@/lib/team"
import { testimonials as defaultTestimonials } from "@/lib/testimonials"
import type { CmsData } from "@/lib/cms-types"
import { defaultAiChatConfig } from "@/lib/ai-chat"
import { defaultSystemStatus } from "@/lib/system-status"
import { defaultSocialLinks } from "@/lib/social-links"
import { defaultWorldClocks } from "@/lib/world-clocks"
import { defaultCtaContactConfig, mergeCtaContactConfig } from "@/lib/cta-contact"
import { defaultSiteSectionsConfig, mergeSiteSectionsConfig } from "@/lib/site-sections"

export const CMS_LOCAL_KEY = "nexapath-cms-override"
export const CMS_UPDATED_EVENT = "nexapath-cms-updated"
const CMS_BROADCAST_CHANNEL = "nexapath-cms-sync"

export type ClientCmsStorageMode = "db" | "kv" | "repo" | "tmp"

export type LocalCmsDraftMeta = {
  data: CmsData
  savedAt: number
}

export const DEFAULT_CMS_DATA: CmsData = {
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

function normalizeCmsData(partial: Partial<CmsData>): CmsData {
  return {
    projects: Array.isArray(partial.projects) ? partial.projects : defaultProjects,
    jobs: Array.isArray(partial.jobs) ? partial.jobs : defaultJobs,
    teamMembers: Array.isArray(partial.teamMembers) ? partial.teamMembers : defaultTeamMembers,
    testimonials: Array.isArray(partial.testimonials) ? partial.testimonials : defaultTestimonials,
    aiChat: partial.aiChat ? { ...defaultAiChatConfig, ...partial.aiChat } : defaultAiChatConfig,
    systemStatus: partial.systemStatus ? { ...defaultSystemStatus, ...partial.systemStatus } : defaultSystemStatus,
    socialLinks: Array.isArray(partial.socialLinks) ? partial.socialLinks : defaultSocialLinks,
    worldClocks: Array.isArray(partial.worldClocks) ? partial.worldClocks : defaultWorldClocks,
    ctaContact: mergeCtaContactConfig(partial.ctaContact),
    siteSections: mergeSiteSectionsConfig(partial.siteSections),
  }
}

export function isPersistentCmsStorage(storage?: string | null): boolean {
  return storage === "db" || storage === "kv" || storage === "repo"
}

export function readLocalCmsDraftMeta(): LocalCmsDraftMeta | null {
  try {
    const raw = window.localStorage.getItem(CMS_LOCAL_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as
      | (Partial<CmsData> & { data?: Partial<CmsData>; savedAt?: number })
      | null
    if (!parsed || typeof parsed !== "object") return null

    // Support versioned envelope { data, savedAt } as well as legacy raw CmsData
    if (parsed.data && typeof parsed.data === "object") {
      const candidate = parsed.data
      if (
        Array.isArray(candidate.projects) &&
        Array.isArray(candidate.jobs) &&
        Array.isArray(candidate.teamMembers)
      ) {
        return {
          data: normalizeCmsData(candidate),
          savedAt: typeof parsed.savedAt === "number" ? parsed.savedAt : 0,
        }
      }
      return null
    }

    if (
      Array.isArray(parsed.projects) &&
      Array.isArray(parsed.jobs) &&
      Array.isArray(parsed.teamMembers)
    ) {
      return {
        data: normalizeCmsData(parsed),
        savedAt: 0,
      }
    }
    return null
  } catch {
    return null
  }
}

export function readLocalCmsOverride(): CmsData | null {
  return readLocalCmsDraftMeta()?.data || null
}

function postCmsBroadcast(message: { type: "sync"; data: CmsData; updatedAt: number } | { type: "refresh" }) {
  try {
    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      const channel = new BroadcastChannel(CMS_BROADCAST_CHANNEL)
      channel.postMessage(message)
      channel.close()
    }
  } catch {
    // ignore BroadcastChannel failures
  }
}

export function broadcastCmsSync(data?: CmsData, updatedAt = Date.now()) {
  try {
    if (data) {
      postCmsBroadcast({ type: "sync", data, updatedAt })
    } else {
      postCmsBroadcast({ type: "refresh" })
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent(CMS_UPDATED_EVENT, {
          detail: data ? { data, updatedAt } : undefined,
        }),
      )
    }
  } catch {
    // ignore event errors
  }
}

export function writeLocalCmsOverride(data: CmsData | null, savedAt = Date.now()) {
  try {
    if (data === null) {
      window.localStorage.removeItem(CMS_LOCAL_KEY)
      broadcastCmsSync()
    } else {
      window.localStorage.setItem(CMS_LOCAL_KEY, JSON.stringify({ data, savedAt }))
      broadcastCmsSync(data, savedAt)
    }
  } catch {
    // ignore storage errors
  }
}

type CmsContextValue = {
  data: CmsData
  loading: boolean
  refresh: (force?: boolean) => Promise<void>
  setData: Dispatch<SetStateAction<CmsData>>
}

const CmsContext = createContext<CmsContextValue | null>(null)

function useStandaloneCmsState(
  initialData?: CmsData,
  initialStorage?: ClientCmsStorageMode,
  initialUpdatedAt = 0,
  enabled = true,
): CmsContextValue {
  const [data, setData] = useState<CmsData>(() =>
    initialData ? normalizeCmsData(initialData) : DEFAULT_CMS_DATA,
  )
  const [loading, setLoading] = useState(!initialData)
  const inflightRef = useRef<Promise<void> | null>(null)
  const lastAppliedAtRef = useRef<number>(initialUpdatedAt || 0)

  const refresh = useCallback(async (force = false) => {
    if (!enabled) return
    if (!force && inflightRef.current) {
      return inflightRef.current
    }

    const run = (async () => {
      try {
        const res = await fetch(`/api/cms?t=${Date.now()}`, {
          cache: "no-store",
          headers: { "Cache-Control": "no-cache" },
        })
        if (!res.ok) return

        const remoteRaw = (await res.json()) as Partial<CmsData>
        if (!remoteRaw?.projects || !remoteRaw?.jobs || !remoteRaw?.teamMembers) return

        const normalizedRemote = normalizeCmsData(remoteRaw)
        const serverStorage = res.headers.get("X-Nexapath-Cms-Storage")
        const serverUpdatedAt = Number(res.headers.get("X-Nexapath-Cms-UpdatedAt") || "0") || 0
        const localDraft = readLocalCmsDraftMeta()

        if (isPersistentCmsStorage(serverStorage)) {
          if (localDraft) {
            try {
              window.localStorage.removeItem(CMS_LOCAL_KEY)
            } catch {
              // ignore
            }
          }
          lastAppliedAtRef.current = Math.max(lastAppliedAtRef.current, serverUpdatedAt)
          setData(normalizedRemote)
          return
        }

        // Serverless temporary mode (`tmp`): only keep local browser draft if strictly newer than server state
        if (localDraft && localDraft.savedAt > serverUpdatedAt) {
          setData(localDraft.data)
          return
        }

        if (localDraft && serverUpdatedAt >= localDraft.savedAt) {
          try {
            window.localStorage.removeItem(CMS_LOCAL_KEY)
          } catch {
            // ignore
          }
        }

        lastAppliedAtRef.current = Math.max(lastAppliedAtRef.current, serverUpdatedAt)
        setData(normalizedRemote)
      } catch {
        const localDraft = readLocalCmsDraftMeta()
        if (localDraft && !isPersistentCmsStorage(initialStorage)) {
          setData(localDraft.data)
        }
      } finally {
        setLoading(false)
        inflightRef.current = null
      }
    })()

    inflightRef.current = run
    return run
  }, [enabled, initialStorage])

  useEffect(() => {
    if (!enabled) return

    if (isPersistentCmsStorage(initialStorage)) {
      try {
        window.localStorage.removeItem(CMS_LOCAL_KEY)
      } catch {
        // ignore
      }
    } else {
      const localDraft = readLocalCmsDraftMeta()
      if (localDraft && localDraft.savedAt > initialUpdatedAt) {
        setData(localDraft.data)
      } else if (localDraft && initialUpdatedAt >= localDraft.savedAt) {
        try {
          window.localStorage.removeItem(CMS_LOCAL_KEY)
        } catch {
          // ignore
        }
      }
    }

    // Avoid blocking critical initial paint with a duplicate fetch when SSR
    // already hydrated fresh persistent DB data.
    let mountTimer: number | null = null
    if (!isPersistentCmsStorage(initialStorage) || initialUpdatedAt <= 0) {
      mountTimer = window.setTimeout(() => {
        void refresh(true)
      }, 150)
    }

    const onCustomUpdate = (ev: Event) => {
      const detail = (ev as CustomEvent<{ data?: CmsData; updatedAt?: number }>).detail
      if (detail?.data) {
        lastAppliedAtRef.current = Math.max(lastAppliedAtRef.current, detail.updatedAt || Date.now())
        setData(normalizeCmsData(detail.data))
        return
      }
      const localDraft = readLocalCmsDraftMeta()
      if (localDraft && !isPersistentCmsStorage(initialStorage) && localDraft.savedAt > lastAppliedAtRef.current) {
        setData(localDraft.data)
      } else {
        void refresh(true)
      }
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key !== CMS_LOCAL_KEY) return
      const localDraft = readLocalCmsDraftMeta()
      if (localDraft && !isPersistentCmsStorage(initialStorage)) {
        setData(localDraft.data)
      } else {
        void refresh(true)
      }
    }

    const onFocusOrVisible = () => {
      if (document.visibilityState === "visible") {
        void refresh(true)
      }
    }

    let bc: BroadcastChannel | null = null
    try {
      if ("BroadcastChannel" in window) {
        bc = new BroadcastChannel(CMS_BROADCAST_CHANNEL)
        bc.onmessage = (ev: MessageEvent<{ type?: string; data?: CmsData; updatedAt?: number }>) => {
          if (ev.data?.type === "sync" && ev.data.data) {
            lastAppliedAtRef.current = Math.max(lastAppliedAtRef.current, ev.data.updatedAt || Date.now())
            setData(normalizeCmsData(ev.data.data))
          } else {
            void refresh(true)
          }
        }
      }
    } catch {
      bc = null
    }

    window.addEventListener(CMS_UPDATED_EVENT, onCustomUpdate)
    window.addEventListener("storage", onStorage)
    window.addEventListener("focus", onFocusOrVisible)
    document.addEventListener("visibilitychange", onFocusOrVisible)

    return () => {
      if (mountTimer !== null) {
        window.clearTimeout(mountTimer)
      }
      window.removeEventListener(CMS_UPDATED_EVENT, onCustomUpdate)
      window.removeEventListener("storage", onStorage)
      window.removeEventListener("focus", onFocusOrVisible)
      document.removeEventListener("visibilitychange", onFocusOrVisible)
      try {
        bc?.close()
      } catch {
        // ignore
      }
    }
  }, [enabled, initialStorage, initialUpdatedAt, refresh])

  return useMemo(
    () => ({ data, loading, refresh, setData }),
    [data, loading, refresh],
  )
}

export function CmsProvider({
  initialCms,
  initialStorage,
  initialUpdatedAt = 0,
  children,
}: {
  initialCms?: CmsData
  initialStorage?: ClientCmsStorageMode
  initialUpdatedAt?: number
  children: ReactNode
}) {
  const value = useStandaloneCmsState(initialCms, initialStorage, initialUpdatedAt, true)
  return createElement(CmsContext.Provider, { value }, children)
}

export function useCmsData(): CmsContextValue {
  const ctx = useContext(CmsContext)
  const fallback = useStandaloneCmsState(undefined, undefined, 0, !ctx)
  return ctx || fallback
}
