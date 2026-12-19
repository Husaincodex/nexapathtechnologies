"use client"

import { Compass, Map, Code2, Rocket, TrendingUp, type LucideIcon } from "lucide-react"
import { Reveal, useInView } from "@/components/reveal"
import {
  mergeSiteSectionsConfig,
  type ProcessColor,
  type ProcessIcon,
} from "@/lib/site-sections"
import { useCmsData } from "@/lib/use-cms"
import { cn } from "@/lib/utils"

const PROCESS_ICONS: Record<ProcessIcon, LucideIcon> = {
  compass: Compass,
  map: Map,
  code: Code2,
  rocket: Rocket,
  trending: TrendingUp,
}

const PROCESS_GRADIENTS: Record<ProcessColor, string> = {
  teal: "from-teal-600 to-cyan-500",
  brand: "from-brand-900 to-teal-600",
  emerald: "from-emerald-500 to-teal-600",
  sky: "from-sky-500 to-cyan-600",
  amber: "from-amber-500 to-orange-500",
}

export function ProcessSection() {
  const { ref: timelineRef, inView: timelineInView } = useInView<HTMLDivElement>({ threshold: 0.2 })
  const { data } = useCmsData()
  const processCfg = mergeSiteSectionsConfig(data.siteSections).process

  if (processCfg.showSection === false || processCfg.steps.length === 0) {
    return null
  }

  const steps = processCfg.steps
  const gridColsClass =
    steps.length <= 2
      ? "sm:grid-cols-2 max-w-3xl mx-auto"
      : steps.length === 3
        ? "sm:grid-cols-3"
        : steps.length === 4
          ? "sm:grid-cols-2 lg:grid-cols-4"
          : "sm:grid-cols-2 lg:grid-cols-5"

  return (
    <section className="relative scroll-mt-24 py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden bg-white/90 dark:bg-[#06161E] border-y border-teal-100/80 dark:border-teal-400/10">
      <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-40" />

      <div className="relative max-w-7xl mx-auto">
        <Reveal className="text-center mb-14 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 dark:bg-brand-900 border border-teal-200 dark:border-teal-400/25 mb-4">
            <span className="text-xs font-bold uppercase tracking-widest text-teal-700 dark:text-teal-300">
              {processCfg.badgeText}
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight">
            <span className="bg-gradient-to-r from-brand-950 via-teal-800 to-cyan-600 dark:from-white dark:via-teal-200 dark:to-cyan-400 bg-clip-text text-transparent">
              {processCfg.title}
            </span>
          </h2>
        </Reveal>

        <div ref={timelineRef} className={cn("relative grid gap-6 lg:gap-5", gridColsClass)}>
          {/* Animated desktop timeline connector */}
          {steps.length >= 3 && (
            <div
              aria-hidden
              className={cn(
                "hidden lg:block absolute top-11 left-[10%] right-[10%] h-0.5 origin-left bg-gradient-to-r from-teal-300 via-cyan-400 to-amber-400 dark:from-teal-800 dark:via-cyan-500/70 dark:to-amber-600/70 transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]",
                timelineInView ? "scale-x-100" : "scale-x-0",
              )}
            />
          )}

          {steps.map((step, idx) => {
            const StepIcon = PROCESS_ICONS[step.icon || "compass"] || Compass
            const gradient = PROCESS_GRADIENTS[step.color || "teal"] || PROCESS_GRADIENTS.teal
            return (
              <Reveal key={step.id} variant="up" delay={idx * 90} className="min-w-0">
                <div className="group relative h-full rounded-2xl bg-slate-50/90 dark:bg-brand-900/50 backdrop-blur-sm border border-slate-200/80 dark:border-white/10 hover:border-teal-400/60 dark:hover:border-cyan-400/40 p-6 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-teal-600/10">
                  <div className="flex sm:flex-col items-start sm:items-center sm:text-center gap-4 sm:gap-0">
                    <div className="relative z-10 shrink-0 sm:mx-auto sm:mb-5">
                      <div
                        className={cn(
                          "w-14 h-14 rounded-2xl bg-gradient-to-br flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3",
                          gradient,
                        )}
                      >
                        <StepIcon className="w-6 h-6 text-white" />
                      </div>
                      <span className="absolute -top-2 -right-2 px-1.5 py-0.5 rounded-md bg-brand-950 dark:bg-cyan-400 text-white dark:text-brand-950 text-[10px] font-extrabold shadow">
                        {step.number}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-brand-950 dark:text-white mb-1.5 group-hover:text-teal-700 dark:group-hover:text-cyan-300 transition-colors">
                        {step.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
