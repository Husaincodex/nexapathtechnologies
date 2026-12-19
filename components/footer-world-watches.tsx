"use client"

import { useEffect, useState } from "react"
import { Moon, Sun } from "lucide-react"
import { CountryFlag } from "@/components/country-flag"
import { useCmsData } from "@/lib/use-cms"
import {
  defaultWorldClocks,
  getZonedClockSnapshot,
  type WorldClockItem,
} from "@/lib/world-clocks"
import { cn } from "@/lib/utils"

export function AnalogWatchDial({
  hour24,
  minute,
  second,
  mounted,
  size = "md",
}: {
  hour24: number
  minute: number
  second: number
  mounted: boolean
  size?: "sm" | "md"
}) {
  const hourDeg = mounted ? (hour24 % 12) * 30 + minute * 0.5 : 0
  const minuteDeg = mounted ? minute * 6 + second * 0.1 : 0
  const secondDeg = mounted ? second * 6 : 0

  return (
    <div
      className={cn(
        "relative shrink-0 flex items-center justify-center rounded-full bg-gradient-to-br from-slate-100 via-white to-teal-100/70 dark:from-[#0B2530] dark:via-[#061820] dark:to-[#041016] p-[3px] shadow-md ring-1 ring-teal-500/25 dark:ring-cyan-400/25",
        size === "sm" ? "w-11 h-11" : "w-14 h-14 sm:w-16 sm:h-16",
      )}
    >
      <svg viewBox="0 0 64 64" aria-hidden="true" className="w-full h-full">
        <circle
          cx="32"
          cy="32"
          r="29"
          className="fill-white dark:fill-[#041016] stroke-slate-200 dark:stroke-white/15"
          strokeWidth="1.2"
        />

        {Array.from({ length: 12 }, (_, idx) => {
          const angle = (idx * 30 * Math.PI) / 180
          const isQuarter = idx % 3 === 0
          const rOuter = 26
          const rInner = isQuarter ? 21.8 : 23.5
          const x1 = 32 + Math.sin(angle) * rInner
          const y1 = 32 - Math.cos(angle) * rInner
          const x2 = 32 + Math.sin(angle) * rOuter
          const y2 = 32 - Math.cos(angle) * rOuter
          return (
            <line
              key={idx}
              x1={x1.toFixed(2)}
              y1={y1.toFixed(2)}
              x2={x2.toFixed(2)}
              y2={y2.toFixed(2)}
              className={
                isQuarter
                  ? "stroke-teal-600 dark:stroke-cyan-400"
                  : "stroke-slate-300 dark:stroke-slate-600"
              }
              strokeWidth={isQuarter ? "1.8" : "1.1"}
              strokeLinecap="round"
            />
          )
        })}

        <g transform={`rotate(${hourDeg} 32 32)`}>
          <line
            x1="32"
            y1="35"
            x2="32"
            y2="17"
            className="stroke-brand-950 dark:stroke-white"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </g>

        <g transform={`rotate(${minuteDeg} 32 32)`}>
          <line
            x1="32"
            y1="36"
            x2="32"
            y2="11.5"
            className="stroke-teal-700 dark:stroke-cyan-300"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>

        <g transform={`rotate(${secondDeg} 32 32)`}>
          <line
            x1="32"
            y1="38"
            x2="32"
            y2="9.5"
            stroke="#F59E0B"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        </g>

        <circle cx="32" cy="32" r="2.4" className="fill-brand-950 dark:fill-white" />
        <circle cx="32" cy="32" r="1.1" fill="#F59E0B" />
      </svg>
    </div>
  )
}

function getWatchGridClass(count: number): string {
  if (count === 1) return "grid-cols-1 max-w-xl"
  if (count === 2 || count === 4) return "grid-cols-1 md:grid-cols-2"
  return "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
}

export function FooterWorldWatches({
  previewItems,
  isPreview = false,
}: {
  previewItems?: WorldClockItem[]
  isPreview?: boolean
}) {
  const { data } = useCmsData()
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    setNow(new Date())
    const timer = window.setInterval(() => {
      setNow(new Date())
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  const mounted = now !== null
  const sourceClocks = previewItems ?? data.worldClocks ?? defaultWorldClocks
  const clocks = sourceClocks.filter((c) => c.enabled)

  if (clocks.length === 0) {
    if (!isPreview) return null
    return (
      <div className="rounded-xl border border-dashed border-slate-300 dark:border-white/15 px-4 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
        No visible footer watches enabled. Toggle Show or add a clock below.
      </div>
    )
  }

  return (
    <div className={isPreview ? "" : "mt-12 pt-8 border-t border-slate-200/90 dark:border-white/10"}>
      {!isPreview && (
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-teal-700 dark:text-cyan-400">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            Global Operations Clocks
          </div>
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Live local times · {clocks.map((c) => c.country).join(" · ")}
          </span>
        </div>
      )}

      <div className={cn("grid gap-4", getWatchGridClass(clocks.length))}>
        {clocks.map((zone) => {
          const snap = now
            ? getZonedClockSnapshot(now, zone.timezone)
            : {
                hour24: 12,
                minute: 0,
                second: 0,
                timeMain: "--:--:--",
                dayPeriod: "--",
                dateLabel: "Syncing...",
                isDaytime: true,
                liveUtcOffset: zone.utcOffset || "UTC",
              }

          const offsetDisplay = zone.utcOffset?.trim() || snap.liveUtcOffset
          const tzDisplay = zone.tzCode?.trim()
            ? `${zone.tzCode} (${offsetDisplay})`
            : offsetDisplay

          return (
            <div
              key={zone.id}
              className="group relative overflow-hidden rounded-2xl bg-white/85 dark:bg-white/[0.04] backdrop-blur-md border border-slate-200/90 dark:border-white/10 hover:border-teal-400/60 dark:hover:border-cyan-400/40 px-4 py-3.5 sm:px-5 sm:py-4 shadow-sm hover:shadow-lg hover:shadow-teal-900/10 transition-all duration-300"
            >
              <div className="pointer-events-none absolute -right-10 -top-10 w-28 h-28 rounded-full bg-teal-400/10 dark:bg-cyan-400/10 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              <div className="relative flex items-center justify-between gap-3 sm:gap-4">
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                  <AnalogWatchDial
                    hour24={snap.hour24}
                    minute={snap.minute}
                    second={snap.second}
                    mounted={mounted}
                    size={isPreview ? "sm" : "md"}
                  />

                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <CountryFlag
                        flagCode={zone.flagCode}
                        customFlagUrl={zone.customFlagUrl}
                        label={zone.country}
                      />
                      <span className="text-sm sm:text-base font-bold text-brand-950 dark:text-white tracking-tight truncate">
                        {zone.country}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider shrink-0",
                          snap.isDaytime
                            ? "bg-amber-100/90 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                            : "bg-cyan-100/90 text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-300",
                        )}
                      >
                        {snap.isDaytime ? <Sun className="w-2.5 h-2.5" /> : <Moon className="w-2.5 h-2.5" />}
                        {snap.isDaytime ? "Day" : "Night"}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium text-slate-600 dark:text-slate-300 truncate">{zone.city}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-[11px] font-semibold text-teal-700 dark:text-cyan-300">
                        {tzDisplay}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="flex items-baseline justify-end gap-1">
                    <span
                      suppressHydrationWarning
                      className="font-mono tabular-nums text-base sm:text-xl font-extrabold tracking-tight text-brand-950 dark:text-white"
                    >
                      {snap.timeMain}
                    </span>
                    <span
                      suppressHydrationWarning
                      className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-cyan-400"
                    >
                      {snap.dayPeriod}
                    </span>
                  </div>
                  <p suppressHydrationWarning className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                    {snap.dateLabel}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
