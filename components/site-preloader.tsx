"use client"

import { useEffect, useRef, useState } from "react"
import logo from "@/public/logo.png"
import { mergeSiteSectionsConfig } from "@/lib/site-sections"
import { useCmsData } from "@/lib/use-cms"
import { cn } from "@/lib/utils"

type LoaderPhase = "active" | "exiting" | "done"

export function SitePreloader() {
  const { data } = useCmsData()
  const tagline =
    mergeSiteSectionsConfig(data.siteSections).footer.eyebrow ||
    "Transforming Ideas into Digital Excellence"

  const [phase, setPhase] = useState<LoaderPhase>("active")
  const [progress, setProgress] = useState(18)
  const exitedRef = useRef(false)

  useEffect(() => {
    let isReload = false
    let alreadyShown = false
    try {
      const navEntry = performance.getEntriesByType("navigation")?.[0] as PerformanceNavigationTiming | undefined
      isReload = navEntry?.type === "reload"
      alreadyShown = window.sessionStorage.getItem("nexapath-intro-shown") === "1"
    } catch {
      // ignore
    }

    if (alreadyShown && !isReload) {
      document.documentElement.style.overflow = ""
      setPhase("done")
      return
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const holdMs = reduceMotion ? 220 : 1200
    const exitDurationMs = reduceMotion ? 180 : 520

    let doneTimer: number | undefined
    const stage1Timer = window.setTimeout(() => setProgress(64), reduceMotion ? 40 : 160)
    const stage2Timer = window.setTimeout(() => setProgress(94), reduceMotion ? 110 : 620)
    const stage3Timer = window.setTimeout(() => setProgress(100), reduceMotion ? 180 : 980)

    const finish = () => {
      if (exitedRef.current) return
      exitedRef.current = true
      setProgress(100)
      document.documentElement.style.overflow = ""
      try {
        window.sessionStorage.setItem("nexapath-intro-shown", "1")
      } catch {
        // ignore
      }
      setPhase("exiting")
      doneTimer = window.setTimeout(() => setPhase("done"), exitDurationMs)
    }

    const minTimer = window.setTimeout(() => {
      if (document.readyState === "interactive" || document.readyState === "complete") {
        finish()
      } else {
        window.addEventListener("DOMContentLoaded", finish, { once: true })
      }
    }, holdMs)

    const capTimer = window.setTimeout(finish, reduceMotion ? 320 : 1650)

    return () => {
      window.clearTimeout(stage1Timer)
      window.clearTimeout(stage2Timer)
      window.clearTimeout(stage3Timer)
      window.clearTimeout(minTimer)
      window.clearTimeout(capTimer)
      if (doneTimer) window.clearTimeout(doneTimer)
      window.removeEventListener("DOMContentLoaded", finish)
      document.documentElement.style.overflow = ""
    }
  }, [])

  if (phase === "done") return null

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Nexapath Technologies — ${tagline}`}
      className={cn(
        "fixed inset-0 z-[120] flex flex-col items-center justify-center px-6 select-none overflow-hidden",
        "bg-gradient-to-br from-white via-[#F0FDFA] to-[#ECFEFF] dark:from-[#040E14] dark:via-[#061821] dark:to-[#08222E]",
        "transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        phase === "exiting"
          ? "opacity-0 scale-[1.015] pointer-events-none"
          : "opacity-100 scale-100",
      )}
    >
      {/* Subtle architectural background texture & symmetrical ambient wash */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-dot-grid opacity-30 dark:opacity-25" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-teal-400/15 dark:bg-cyan-500/15 blur-3xl"
      />

      {/* Centered, balanced brand splash lockup */}
      <div className="relative z-10 flex flex-col items-center text-center w-full max-w-md animate-preloader-logo-in">
        <div className="flex items-center justify-center gap-3.5 sm:gap-4">
          <div className="w-14 h-14 sm:w-[72px] sm:h-[72px] rounded-2xl p-[2px] bg-gradient-to-br from-teal-500 via-cyan-400 to-teal-300 shadow-lg shadow-teal-600/20 shrink-0">
            <img
              src={logo.src}
              alt="Nexapath Technologies Logo"
              width={72}
              height={72}
              decoding="sync"
              className="w-full h-full rounded-[14px] object-cover bg-[#031015]"
            />
          </div>

          <div className="flex flex-col items-start text-left leading-none">
            <span className="text-3xl sm:text-[42px] font-extrabold tracking-tight bg-gradient-to-r from-brand-950 via-teal-700 to-cyan-500 dark:from-white dark:via-teal-200 dark:to-cyan-400 bg-clip-text text-transparent">
              Nexapath
            </span>
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.29em] text-teal-700 dark:text-cyan-300 mt-1.5">
              Technologies
            </span>
          </div>
        </div>

        {/* Brand tagline pill */}
        <div className="mt-5 inline-flex items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-white/95 dark:bg-brand-900/80 border border-teal-200/80 dark:border-teal-400/25 shadow-sm">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500" />
          </span>
          <p className="text-xs sm:text-sm font-semibold tracking-wide text-brand-900 dark:text-teal-100">
            {tagline}
          </p>
        </div>

        {/* Proportional smooth progress hairline */}
        <div className="mt-5 w-56 sm:w-72 h-1.5 rounded-full bg-teal-950/10 dark:bg-white/10 overflow-hidden">
          <div
            style={{ width: `${progress}%` }}
            className="h-full rounded-full bg-gradient-to-r from-teal-600 via-cyan-500 to-teal-400 transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          />
        </div>
      </div>
    </div>
  )
}
