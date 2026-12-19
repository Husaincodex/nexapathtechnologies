"use client"

import { useEffect, useState } from "react"
import { CMS_UPDATED_EVENT, useCmsData } from "@/lib/use-cms"
import { cn } from "@/lib/utils"

type HealthSnapshot = {
  ok: boolean
  mode: "operational" | "maintenance" | "degraded"
  label: string
  showOnSite: boolean
  aiChatOnline?: boolean
  projectsCount?: number
  latencyMs?: number
  timestamp?: string
}

const HEALTH_CACHE_TTL_MS = 15_000
let cachedHealth: { data: HealthSnapshot; fetchedAt: number } | null = null
let inflightHealth: Promise<HealthSnapshot | null> | null = null

async function fetchLiveHealth(force = false): Promise<HealthSnapshot | null> {
  if (!force && cachedHealth && Date.now() - cachedHealth.fetchedAt < HEALTH_CACHE_TTL_MS) {
    return cachedHealth.data
  }
  if (!force && inflightHealth) {
    return inflightHealth
  }

  inflightHealth = fetch("/api/health", { cache: "no-store" })
    .then(async (res) => {
      const payload = (await res.json()) as HealthSnapshot
      const normalized: HealthSnapshot = {
        ok: Boolean(res.ok && payload.ok),
        mode: payload.mode || (res.ok ? "operational" : "degraded"),
        label: payload.label || (res.ok ? "99.98% SLA Uptime" : "Service Check Failed"),
        showOnSite: payload.showOnSite ?? true,
        aiChatOnline: payload.aiChatOnline,
        projectsCount: payload.projectsCount,
        latencyMs: payload.latencyMs,
        timestamp: payload.timestamp,
      }
      cachedHealth = { data: normalized, fetchedAt: Date.now() }
      return normalized
    })
    .catch(() => ({
      ok: false,
      mode: "degraded" as const,
      label: "Reconnecting...",
      showOnSite: true,
    }))
    .finally(() => {
      inflightHealth = null
    })

  return inflightHealth
}

type SystemStatusPillProps = {
  variant?: "site" | "sidebar"
  className?: string
}

export function SystemStatusPill({ variant = "site", className }: SystemStatusPillProps) {
  const { data } = useCmsData()
  const [health, setHealth] = useState<HealthSnapshot | null>(() => cachedHealth?.data || null)

  useEffect(() => {
    let active = true
    const runProbe = async (force = false) => {
      const res = await fetchLiveHealth(force)
      if (active && res) setHealth(res)
    }

    // Defer initial live latency probe so SSR systemStatus renders cleanly without competing at t=0
    const initialTimer = window.setTimeout(() => {
      void runProbe(false)
    }, 1500)
    const onCmsUpdate = () => void runProbe(true)
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void runProbe(true)
      }
    }, 60_000)

    window.addEventListener(CMS_UPDATED_EVENT, onCmsUpdate)
    return () => {
      active = false
      window.clearTimeout(initialTimer)
      window.clearInterval(interval)
      window.removeEventListener(CMS_UPDATED_EVENT, onCmsUpdate)
    }
  }, [])

  const cmsStatus = data.systemStatus
  const showOnSite = cmsStatus?.showOnSite ?? health?.showOnSite ?? true

  if (variant === "site" && !showOnSite) {
    return null
  }

  const effectiveMode: "operational" | "maintenance" | "degraded" =
    health && !health.ok ? "degraded" : cmsStatus?.mode || health?.mode || "operational"

  const effectiveLabel =
    health && !health.ok ? health.label : cmsStatus?.label || health?.label || "99.98% SLA Uptime"

  const dotBg =
    effectiveMode === "operational"
      ? "bg-emerald-500"
      : effectiveMode === "maintenance"
        ? "bg-amber-500"
        : "bg-red-500"

  const dotPing =
    effectiveMode === "operational"
      ? "bg-emerald-400"
      : effectiveMode === "maintenance"
        ? "bg-amber-400"
        : "bg-red-400"

  const valueTextColor =
    effectiveMode === "operational"
      ? "text-emerald-700 dark:text-emerald-400"
      : effectiveMode === "maintenance"
        ? "text-amber-700 dark:text-amber-400"
        : "text-red-700 dark:text-red-400"

  const titleDetail = health?.latencyMs
    ? `Live health check: ${effectiveMode} · ${health.latencyMs}ms · AI Chat ${data.aiChat?.enabled ? "Online" : "Offline"}`
    : `System Status: ${effectiveLabel}`

  if (variant === "sidebar") {
    return (
      <div
        title={titleDetail}
        className={cn(
          "flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#091224] border border-slate-200/80 dark:border-slate-700/70 text-slate-700 dark:text-slate-300",
          className,
        )}
      >
        <span className={cn("w-2 h-2 rounded-full shrink-0", dotBg)} />
        <span className="truncate">Status:</span>
        <span className={cn("font-bold ml-auto truncate", valueTextColor)}>
          {effectiveMode === "operational"
            ? health?.latencyMs
              ? `Live (${health.latencyMs}ms)`
              : "Live"
            : effectiveLabel}
        </span>
      </div>
    )
  }

  return (
    <div
      title={titleDetail}
      className={cn(
        "inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-[#061820] backdrop-blur-md border border-teal-200/80 dark:border-slate-700/70 shadow-sm text-[11px] sm:text-xs max-w-full",
        className,
      )}
    >
      <span className="relative flex h-2 w-2 shrink-0">
        <span className={cn("animate-ping absolute inline-flex h-full w-full rounded-full opacity-75", dotPing)} />
        <span className={cn("relative inline-flex rounded-full h-2 w-2", dotBg)} />
      </span>
      <span className="text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap">System Status:</span>
      <span className={cn("font-bold whitespace-nowrap truncate", valueTextColor)}>{effectiveLabel}</span>
      {health?.ok && typeof health.latencyMs === "number" && (
        <span className="hidden sm:inline text-[10px] font-medium text-slate-400 dark:text-slate-400 whitespace-nowrap">
          · {health.latencyMs}ms
        </span>
      )}
    </div>
  )
}
