"use client"

import { useState, useEffect } from "react"
import dynamic from "next/dynamic"
import { HeroShowcase } from "./HeroShowcase"
import { openProductShowcasePopup } from "@/components/product-showcase-popup"
import { Button } from "@/components/ui/button"

const HeroBackground = dynamic(() => import("./HeroBackground"), { ssr: false })
import {
  ArrowRight,
  Sparkles,
  Award,
  Users,
  Clock,
  ChevronRight,
  Rocket,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { SystemStatusPill } from "@/components/system-status-pill"
import { mergeSiteSectionsConfig, type HeroMetricIcon, type HeroSlideTheme } from "@/lib/site-sections"
import { useCmsData } from "@/lib/use-cms"

const HERO_THEME_STYLES: Record<HeroSlideTheme, { accentGradient: string; pillAccent: string }> = {
  "teal-cyan": {
    accentGradient:
      "from-brand-950 via-teal-700 to-cyan-500 dark:from-white dark:via-teal-200 dark:to-cyan-400",
    pillAccent: "from-teal-500 to-cyan-400",
  },
  "cyan-emerald": {
    accentGradient:
      "from-brand-950 via-cyan-700 to-emerald-600 dark:from-white dark:via-cyan-200 dark:to-emerald-400",
    pillAccent: "from-cyan-500 to-emerald-400",
  },
  "emerald-teal": {
    accentGradient:
      "from-brand-950 via-emerald-700 to-teal-500 dark:from-white dark:via-emerald-200 dark:to-cyan-300",
    pillAccent: "from-emerald-500 to-teal-500",
  },
}

const METRIC_ICONS: Record<HeroMetricIcon, { icon: LucideIcon; colorClass: string }> = {
  award: { icon: Award, colorClass: "text-teal-600 dark:text-teal-400" },
  users: { icon: Users, colorClass: "text-cyan-600 dark:text-cyan-400" },
  clock: { icon: Clock, colorClass: "text-amber-500 dark:text-amber-400" },
  rocket: { icon: Rocket, colorClass: "text-emerald-600 dark:text-emerald-400" },
  shield: { icon: ShieldCheck, colorClass: "text-sky-600 dark:text-sky-400" },
  sparkles: { icon: Sparkles, colorClass: "text-teal-600 dark:text-cyan-400" },
}

export function HeroSection() {
  const { data } = useCmsData()
  const hero = mergeSiteSectionsConfig(data.siteSections).hero
  const slides = hero.slides
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    if (slides.length <= 1) return
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length)
    }, 5500)
    return () => clearInterval(timer)
  }, [currentSlide, slides.length])

  useEffect(() => {
    const root = document.documentElement
    const update = () => setIsDark(root.classList.contains("dark"))
    update()
    const observer = new MutationObserver(update)
    observer.observe(root, { attributes: true, attributeFilter: ["class"] })
    return () => observer.disconnect()
  }, [])

  if (hero.showSection === false) {
    return null
  }

  const safeSlideIdx = slides.length > 0 ? currentSlide % slides.length : 0
  const active = slides[safeSlideIdx]
  const themeStyle = HERO_THEME_STYLES[active.theme || "teal-cyan"] || HERO_THEME_STYLES["teal-cyan"]

  return (
    <section className="relative min-h-[auto] lg:min-h-screen flex items-start justify-center overflow-hidden pt-24 pb-10 sm:pt-32 sm:pb-16 lg:pt-32 lg:pb-12">
      {/* Layered atmospheric color wash: Porcelain Ice-Mint | Obsidian Marine */}
      <div className="absolute inset-0 bg-gradient-to-br from-white via-teal-100/70 to-cyan-100/45 dark:from-[#040E14] dark:via-[#071D26] dark:to-[#0A2935]" />

      {/* Subtle architectural dot grid */}
      <div className="absolute inset-0 bg-dot-grid opacity-60 dark:opacity-50" />

      {/* Animated ambient glow orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-[12%] w-64 sm:w-80 h-64 sm:h-80 bg-teal-500/20 dark:bg-teal-500/20 rounded-full blur-3xl animate-float-slow" />
        <div className="absolute bottom-1/4 right-[15%] w-72 sm:w-[28rem] h-72 sm:h-[28rem] bg-cyan-400/20 dark:bg-cyan-500/15 rounded-full blur-3xl animate-pulse-glow" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 sm:w-96 h-72 sm:h-96 bg-emerald-500/15 dark:bg-emerald-500/20 rounded-full blur-3xl animate-float" />
        {/* Soft halo behind desktop Software & Cloud pipeline */}
        <div className="hidden lg:block absolute right-[6%] top-1/2 -translate-y-1/2 w-[32rem] h-[32rem] rounded-full bg-gradient-to-tr from-teal-600/20 via-cyan-400/20 to-amber-400/10 blur-3xl animate-pulse-glow" />
      </div>

      {/* Flowing Particle Constellation Background */}
      <div className="absolute inset-0 opacity-45 md:opacity-65 lg:opacity-100 pointer-events-none">
        <HeroBackground color={isDark ? "45,212,191" : "13,148,136"} />
      </div>

      {/* FIX 1: added min-w-0 */}
      <div className="relative z-10 w-full min-w-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* FIX 2: single mobile column can shrink; two columns from lg */}
        <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-2 gap-10 lg:gap-12 items-center">
          {/* Content — FIX 3: added min-w-0 */}
          <div className="min-w-0 text-center lg:text-left">
            {/* Responsive top badges */}
            <div className="flex flex-col items-center lg:items-start gap-3 mb-6 w-full min-w-0">
              <div className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-full bg-white/85 dark:bg-brand-900/75 backdrop-blur-md border border-teal-200/80 dark:border-teal-400/25 shadow-sm w-full max-w-fit min-w-0">
                <span className="relative flex h-2.5 w-2.5 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-teal-500" />
                </span>
                <Sparkles className="w-4 h-4 text-teal-600 dark:text-cyan-400 shrink-0" />
                <span className="text-[11px] sm:text-sm font-semibold text-brand-900 dark:text-teal-100 text-center leading-snug">
                  {hero.badgeText}
                </span>
              </div>

              <SystemStatusPill />
            </div>

            {/* Keyed animated slide content — instant paint on initial slide 0 */}
            <div key={safeSlideIdx} className={safeSlideIdx > 0 ? "animate-hero-enter" : undefined}>
              <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-4 sm:mb-5 leading-[1.08]">
                <span
                  className={cn(
                    "bg-gradient-to-r bg-[length:200%_auto] animate-gradient-x bg-clip-text text-transparent",
                    themeStyle.accentGradient,
                  )}
                >
                  {active.title}
                </span>
              </h1>

              <h2 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-semibold text-teal-700 dark:text-cyan-300 mb-3 sm:mb-4">
                {active.subtitle}
              </h2>

              <p className="text-sm sm:text-lg md:text-xl text-slate-600 dark:text-slate-300 mb-7 sm:mb-8 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                {active.description}
              </p>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start">
              <Button
                asChild
                size="lg"
                className="group card-shine relative overflow-hidden bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 hover:from-brand-950 hover:via-teal-800 hover:to-cyan-700 text-white px-7 sm:px-8 py-5 sm:py-6 text-base sm:text-lg font-semibold shadow-lg shadow-teal-600/25 hover:shadow-xl hover:shadow-cyan-500/30 transition-all duration-300 hover:-translate-y-0.5"
              >
                <Link href={active.href || "/portfolio"}>
                  {active.cta || "View Our Portfolio"}
                  <ArrowRight className="ml-2 w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Button>

              <Button
                asChild
                size="lg"
                variant="outline"
                className="group bg-white/80 dark:bg-brand-900/50 backdrop-blur-md border-teal-200 dark:border-teal-400/25 text-brand-900 dark:text-white hover:bg-white dark:hover:bg-brand-800/70 px-7 py-5 sm:py-6 text-base sm:text-lg font-semibold transition-all duration-300 hover:-translate-y-0.5"
              >
                <Link href={hero.secondaryCtaHref || "/contact"}>
                  {hero.secondaryCtaLabel || "Start a Project"}
                  <ChevronRight className="ml-1 w-5 h-5 text-teal-600 dark:text-cyan-400 transition-transform duration-300 group-hover:translate-x-0.5" />
                </Link>
              </Button>
            </div>

            {hero.showProductsPill !== false && (
              <div className="mt-4 flex justify-center lg:justify-start">
                <button
                  type="button"
                  onClick={() => openProductShowcasePopup("Hero Explore Our Products")}
                  className="group inline-flex items-center gap-2 rounded-full border border-teal-300/80 dark:border-cyan-400/30 bg-white/85 dark:bg-brand-900/60 backdrop-blur-md px-4 py-2 text-xs sm:text-sm font-semibold text-teal-800 dark:text-cyan-300 shadow-sm hover:border-teal-500 hover:bg-white dark:hover:bg-brand-900 transition-all"
                >
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                  <span>{hero.productsPillLabel || "Explore Our Products"}</span>
                  {hero.productsPillBadge && (
                    <span className="rounded-full bg-teal-700/10 dark:bg-teal-400/15 px-2 py-0.5 text-[10px] font-bold text-teal-800 dark:text-teal-200">
                      {hero.productsPillBadge}
                    </span>
                  )}
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
              </div>
            )}

            {/* Interactive Slide Selector with Progress Bar */}
            {slides.length > 1 && (
              <div className="flex flex-wrap justify-center lg:justify-start mt-7 sm:mt-8 gap-2 sm:gap-2.5">
                {slides.map((slide, index) => {
                  const isActive = index === safeSlideIdx
                  const slideTheme =
                    HERO_THEME_STYLES[slide.theme || "teal-cyan"] || HERO_THEME_STYLES["teal-cyan"]
                  return (
                    <button
                      key={slide.id}
                      onClick={() => setCurrentSlide(index)}
                      className={cn(
                        "relative overflow-hidden px-3.5 py-2 rounded-full text-xs font-semibold transition-all duration-300 border",
                        isActive
                          ? "bg-white/95 dark:bg-brand-900/90 text-brand-900 dark:text-white border-teal-400/70 dark:border-teal-400/50 shadow-md"
                          : "bg-white/55 dark:bg-brand-900/40 text-slate-600 dark:text-slate-300 border-white/60 dark:border-white/10 hover:bg-white/80 dark:hover:bg-brand-900/70",
                      )}
                      title={`Show ${slide.tag}`}
                      aria-label={`Go to slide ${index + 1}: ${slide.tag}`}
                    >
                      <span className="relative z-10">{slide.tag}</span>
                      {isActive && (
                        <span
                          key={`progress-${safeSlideIdx}`}
                          style={{ animationDuration: "5.5s" }}
                          className={cn(
                            "absolute bottom-0 left-0 right-0 h-0.5 origin-left animate-progress-fill bg-gradient-to-r",
                            slideTheme.pillAccent,
                          )}
                        />
                      )}
                    </button>
                  )
                })}
              </div>
            )}

            {/* Hero Metric Bar */}
            {hero.metrics.length > 0 && (
              <div
                className={cn(
                  "grid gap-2.5 sm:gap-5 mt-9 sm:mt-10 pt-7 sm:pt-8 border-t border-teal-200/60 dark:border-teal-400/15",
                  hero.metrics.length === 1
                    ? "grid-cols-1 max-w-xs mx-auto lg:mx-0"
                    : hero.metrics.length === 2
                      ? "grid-cols-2"
                      : hero.metrics.length >= 4
                        ? "grid-cols-2 sm:grid-cols-4"
                        : "grid-cols-3",
                )}
              >
                {hero.metrics.map((metric) => {
                  const iconSpec = METRIC_ICONS[metric.icon || "award"] || METRIC_ICONS.award
                  const MetricIcon = iconSpec.icon
                  return (
                    <div
                      key={metric.id}
                      className="group rounded-xl bg-white/70 dark:bg-brand-900/45 backdrop-blur-sm border border-white/70 dark:border-white/10 p-2.5 sm:p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                    >
                      <div className="flex items-center justify-center mb-1">
                        <MetricIcon
                          className={cn(
                            "w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-1.5 transition-transform duration-300 group-hover:scale-110",
                            iconSpec.colorClass,
                          )}
                        />
                        <span className="text-lg sm:text-2xl font-bold text-brand-950 dark:text-white">
                          {metric.value}
                        </span>
                      </div>
                      <p className="text-[11px] sm:text-sm text-slate-600 dark:text-slate-300 font-medium">
                        {metric.label}
                      </p>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Interactive Engineering & AI Studio Showcase — FIX 4: added min-w-0 */}
          <div className="mt-4 min-w-0 lg:mt-0">
            <HeroShowcase activeSlide={safeSlideIdx} onSelectSlide={setCurrentSlide} />
          </div>
        </div>
      </div>
    </section>
  )
}
