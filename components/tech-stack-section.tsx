"use client"

import { useEffect, useState } from "react"
import {
  ChevronLeft,
  ChevronRight,
  Cloud,
  Cpu,
  Database,
  Layers,
  Monitor,
  Server,
  Smartphone,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Reveal } from "@/components/reveal"
import { TechLogo } from "@/components/tech-logos"
import { mergeSiteSectionsConfig, type TechCategory } from "@/lib/site-sections"
import { useCmsData } from "@/lib/use-cms"
import { cn } from "@/lib/utils"

type TabId = TechCategory | "all"

const tabs: { id: TabId; label: string; icon: typeof Monitor }[] = [
  { id: "all", label: "All Tech", icon: Layers },
  { id: "frontend", label: "Frontend", icon: Monitor },
  { id: "backend", label: "Backend", icon: Server },
  { id: "cloud", label: "Cloud & DevOps", icon: Cloud },
  { id: "database", label: "Database", icon: Database },
  { id: "ai", label: "AI & ML", icon: Cpu },
  { id: "mobile", label: "Mobile Apps", icon: Smartphone },
]

const ITEMS_PER_SLIDE = 4

export function TechStackSection() {
  const { data } = useCmsData()
  const techCfg = mergeSiteSectionsConfig(data.siteSections).techStack
  const technologies = techCfg.items

  const [activeTab, setActiveTab] = useState<TabId>("all")
  const [slideIndex, setSlideIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  const filtered =
    activeTab === "all" ? technologies : technologies.filter((item) => item.category === activeTab)

  const perSlide = activeTab === "all" ? 8 : ITEMS_PER_SLIDE
  const totalSlides = Math.max(1, Math.ceil(filtered.length / perSlide))
  const safeSlideIndex = slideIndex % totalSlides
  const visibleItems = filtered.slice(
    safeSlideIndex * perSlide,
    safeSlideIndex * perSlide + perSlide,
  )

  const handleTabChange = (tab: TabId) => {
    setActiveTab(tab)
    setSlideIndex(0)
  }

  useEffect(() => {
    if (isPaused || totalSlides <= 1 || techCfg.showSlider === false) return
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % totalSlides)
    }, 4200)
    return () => clearInterval(timer)
  }, [isPaused, totalSlides, activeTab, techCfg.showSlider])

  if (techCfg.showSection === false) {
    return null
  }

  const splitAt = Math.ceil(technologies.length / 2)
  const rowOne = technologies.slice(0, splitAt)
  const rowTwo = technologies.slice(splitAt)

  return (
    <section
      id="tech-stack"
      className="relative scroll-mt-24 py-24 px-4 sm:px-6 lg:px-8 overflow-hidden bg-white dark:bg-[#06161E] border-b border-teal-100/80 dark:border-teal-400/10"
    >
      <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-35 dark:opacity-25" />
      <div className="pointer-events-none absolute -top-24 left-1/3 w-96 h-96 rounded-full bg-teal-400/10 dark:bg-teal-500/15 blur-3xl animate-pulse-glow" />

      <div className="relative max-w-7xl mx-auto">
        <Reveal className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 dark:bg-brand-900 border border-teal-200 dark:border-teal-400/25 mb-4">
            <Cpu className="w-3.5 h-3.5 text-teal-600 dark:text-cyan-400" />
            <span className="text-xs font-bold uppercase tracking-widest text-teal-700 dark:text-teal-300">
              {techCfg.badgeText}
            </span>
          </div>

          <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
            <span className="bg-gradient-to-r from-brand-950 via-teal-800 to-cyan-600 dark:from-white dark:via-teal-200 dark:to-cyan-400 bg-clip-text text-transparent">
              {techCfg.title}
            </span>
          </h2>
          {techCfg.subtitle && (
            <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto mb-8">
              {techCfg.subtitle}
            </p>
          )}

          {/* Interactive Service Layer Tabs */}
          {techCfg.showSlider !== false && (
            <div className="inline-flex flex-wrap justify-center gap-1.5 p-1.5 rounded-2xl lg:rounded-full bg-slate-100/90 dark:bg-brand-900/75 border border-slate-200/80 dark:border-white/10 shadow-sm">
              {tabs.map((tab) => {
                const active = activeTab === tab.id
                const Icon = tab.icon
                return (
                  <Button
                    key={tab.id}
                    variant="ghost"
                    size="sm"
                    onClick={() => handleTabChange(tab.id)}
                    className={cn(
                      "rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all duration-300 inline-flex items-center gap-1.5",
                      active
                        ? "bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 text-white shadow-md hover:text-white"
                        : "text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-white/10 hover:text-teal-700 dark:hover:text-teal-200",
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </Button>
                )
              })}
            </div>
          )}
        </Reveal>

        {/* Interactive Tabbed Card Slider */}
        {techCfg.showSlider !== false && (
          <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className="relative"
          >
            {visibleItems.length > 0 ? (
              <div
                key={`${activeTab}-${safeSlideIndex}`}
                className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5"
              >
                {visibleItems.map((tech, idx) => (
                  <div
                    key={tech.id}
                    style={{ animationDelay: `${idx * 65}ms` }}
                    className="opacity-0 animate-hero-enter"
                  >
                    <Card className="group card-shine h-full bg-slate-50/85 dark:bg-brand-900/55 backdrop-blur-md border border-slate-200/80 dark:border-white/10 hover:border-teal-400/60 dark:hover:border-cyan-400/45 shadow-sm hover:shadow-xl hover:shadow-teal-600/10 transition-all duration-300 hover:-translate-y-1.5">
                      <CardContent className="p-6 flex flex-col h-full">
                        <div className="flex items-start justify-between gap-3 mb-4">
                          <div className="w-12 h-12 rounded-2xl bg-white dark:bg-brand-950/90 border border-slate-200/80 dark:border-white/10 flex items-center justify-center shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                            <TechLogo id={tech.logoId || tech.id} className="w-7 h-7" />
                          </div>
                          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-teal-100/80 dark:bg-brand-950 text-teal-700 dark:text-cyan-300 border border-teal-200/70 dark:border-teal-400/20">
                            {tech.tag}
                          </span>
                        </div>

                        <h3 className="text-lg font-bold text-brand-950 dark:text-white mb-1 group-hover:text-teal-700 dark:group-hover:text-cyan-300 transition-colors">
                          {tech.name}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {tech.detail}
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                No technologies added in this category yet.
              </div>
            )}

            {/* Slider Controls */}
            {totalSlides > 1 && (
              <div className="flex items-center justify-center gap-4 mt-7">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Previous technologies slide"
                  onClick={() => setSlideIndex((prev) => (prev - 1 + totalSlides) % totalSlides)}
                  className="rounded-full bg-white/85 dark:bg-brand-900/70 border-slate-200 dark:border-white/15 hover:bg-teal-50 dark:hover:bg-brand-800"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>

                <div className="flex items-center gap-2">
                  {Array.from({ length: totalSlides }).map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSlideIndex(idx)}
                      aria-label={`Go to tech slide ${idx + 1}`}
                      className={cn(
                        "h-2.5 rounded-full transition-all duration-300",
                        idx === safeSlideIndex
                          ? "w-8 bg-gradient-to-r from-teal-600 to-cyan-500 shadow-sm"
                          : "w-2.5 bg-slate-300 dark:bg-slate-700 hover:bg-teal-400",
                      )}
                    />
                  ))}
                </div>

                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Next technologies slide"
                  onClick={() => setSlideIndex((prev) => (prev + 1) % totalSlides)}
                  className="rounded-full bg-white/85 dark:bg-brand-900/70 border-slate-200 dark:border-white/15 hover:bg-teal-50 dark:hover:bg-brand-800"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Continuous Dual-Track Technology Logo Slider (Marquee) */}
        {techCfg.showMarquee !== false && technologies.length > 0 && (
          <Reveal delay={160} className="mt-14">
            <div className="marquee-wrapper relative overflow-hidden rounded-2xl bg-slate-50/80 dark:bg-brand-900/40 border border-teal-200/60 dark:border-white/10 py-6">
              {/* Left & Right fade masks */}
              <div className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-24 z-10 bg-gradient-to-r from-slate-50 dark:from-[#071B24] to-transparent" />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-24 z-10 bg-gradient-to-l from-slate-50 dark:from-[#071B24] to-transparent" />

              {/* Track 1 */}
              <div className="animate-marquee gap-4 mb-4">
                {[...rowOne, ...rowOne].map((tech, idx) => (
                  <div
                    key={`r1-${tech.id}-${idx}`}
                    className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white dark:bg-brand-950/80 border border-slate-200/80 dark:border-white/10 shadow-sm shrink-0 hover:border-teal-400/60 transition-colors"
                  >
                    <TechLogo id={tech.logoId || tech.id} className="w-5 h-5" />
                    <span className="text-sm font-semibold text-brand-950 dark:text-white whitespace-nowrap">
                      {tech.name}
                    </span>
                  </div>
                ))}
              </div>

              {/* Track 2 (reverse direction) */}
              {rowTwo.length > 0 && (
                <div className="animate-marquee-reverse gap-4">
                  {[...rowTwo, ...rowTwo].map((tech, idx) => (
                    <div
                      key={`r2-${tech.id}-${idx}`}
                      className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white dark:bg-brand-950/80 border border-slate-200/80 dark:border-white/10 shadow-sm shrink-0 hover:border-cyan-400/60 transition-colors"
                    >
                      <TechLogo id={tech.logoId || tech.id} className="w-5 h-5" />
                      <span className="text-sm font-semibold text-brand-950 dark:text-white whitespace-nowrap">
                        {tech.name}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Reveal>
        )}
      </div>
    </section>
  )
}
