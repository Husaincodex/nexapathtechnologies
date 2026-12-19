"use client"

import {
  Brain,
  CheckCircle2,
  Cloud,
  Code2,
  Cpu,
  Globe,
  Layers,
  Rocket,
  Server,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingUp,
} from "lucide-react"
import { cn } from "@/lib/utils"

type HeroShowcaseProps = {
  activeSlide: number
  onSelectSlide: (index: number) => void
}

const SHOWCASE_MODES = [
  {
    id: "ai",
    label: "AI Core",
    badge: "AI & Automation",
    icon: Brain,
    headline: "Autonomous Agent & LLM Pipeline",
    status: "14 AI Workflows Running Live",
    command: "$ nexapath agent --deploy llm-orchestrator",
    result: "99.4% automation accuracy · 3.8x faster review cycles",
    metrics: [
      { label: "Inference Speed", value: "120ms" },
      { label: "Auto-Resolved", value: "94.6%" },
      { label: "Hours Saved", value: "1,200+/mo" },
    ],
    steps: [
      { title: "Data & Docs", tag: "Ingest API", icon: Layers },
      { title: "AI Reasoning", tag: "LLM Agents", icon: Cpu },
      { title: "Live Action", tag: "Auto-Sync", icon: Sparkles },
    ],
    accentGradient: "from-teal-500 via-cyan-400 to-emerald-400",
  },
  {
    id: "cloud",
    label: "Cloud & Apps",
    badge: "Cloud Architecture",
    icon: Cloud,
    headline: "Multi-Region Cloud & Mobile Mesh",
    status: "Zero-Downtime Cluster Healthy",
    command: "$ nexapath cluster --scale auto --regions global",
    result: "18ms global edge latency · 99.98% production SLA",
    metrics: [
      { label: "Global Latency", value: "18ms" },
      { label: "Uptime SLA", value: "99.98%" },
      { label: "Platforms", value: "iOS + Web" },
    ],
    steps: [
      { title: "CI/CD Build", tag: "Automated QA", icon: Code2 },
      { title: "Cloud Cluster", tag: "AWS / K8s", icon: Server },
      { title: "Mobile & Edge", tag: "App Store + CDN", icon: Smartphone },
    ],
    accentGradient: "from-cyan-500 via-teal-500 to-amber-400",
  },
  {
    id: "web",
    label: "Web SaaS",
    badge: "Full-Stack Web",
    icon: Globe,
    headline: "High-Conversion SaaS & Commerce Engine",
    status: "Core Web Vitals · 100 / 100",
    command: "$ nexapath build --next --edge-cache",
    result: "Sub-50ms API delivery · Full analytics & billing ready",
    metrics: [
      { label: "Performance", value: "100 / 100" },
      { label: "API Response", value: "32ms" },
      { label: "Scalability", value: "10M+ req/d" },
    ],
    steps: [
      { title: "Next.js UI", tag: "App Router", icon: Globe },
      { title: "Scalable API", tag: "TypeScript", icon: Server },
      { title: "Growth Stack", tag: "Analytics + Pay", icon: TrendingUp },
    ],
    accentGradient: "from-emerald-500 via-teal-500 to-sky-500",
  },
] as const

export function HeroShowcase({ activeSlide, onSelectSlide }: HeroShowcaseProps) {
  const mode = SHOWCASE_MODES[activeSlide % SHOWCASE_MODES.length]

  return (
    <div className="relative mx-auto w-full min-w-0 max-w-[540px] py-3 sm:py-4">
      {/* Subtle rotating orbital ring behind deck */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 sm:-inset-6 flex items-center justify-center"
      >
        <div className="w-[320px] h-[320px] sm:w-[420px] sm:h-[420px] rounded-full border border-dashed border-teal-400/30 dark:border-teal-400/20 animate-[spin_36s_linear_infinite] motion-reduce:animate-none" />
      </div>

      {/* Top-Right Floating Pill */}
      <div className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/95 dark:bg-brand-900/90 backdrop-blur-xl border border-teal-200/80 dark:border-teal-400/25 shadow-lg shadow-teal-900/10 dark:shadow-black/40 absolute -top-2 -right-2 z-20 animate-float">
        <span className="w-7 h-7 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-4 h-4" />
        </span>
        <div className="leading-tight">
          <p className="text-[11px] font-bold text-brand-950 dark:text-white">Enterprise Grade</p>
          <p className="text-[10px] text-slate-500 dark:text-slate-300">Security &amp; 99.98% SLA</p>
        </div>
      </div>

      {/* Main Glassmorphic Console Showcase */}
      <div className="relative z-10 rounded-[28px] overflow-hidden bg-white/90 dark:bg-[#061820]/90 backdrop-blur-2xl border border-teal-200/85 dark:border-teal-400/25 shadow-[0_24px_75px_-16px_rgba(13,148,136,0.25)] dark:shadow-[0_28px_90px_-15px_rgba(0,0,0,0.65)]">
        {/* Top gradient bar */}
        <div className={cn("h-1.5 w-full bg-gradient-to-r transition-all duration-500", mode.accentGradient)} />

        {/* Studio Window Bar + Mode Switcher */}
        <div className="px-4 sm:px-6 pt-4 pb-3 border-b border-teal-100 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-teal-500" />
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
            </span>
            <span className="ml-1.5 text-xs font-bold text-brand-950 dark:text-white tracking-tight">
              Nexapath Engine
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-500/30 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              LIVE
            </span>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-teal-100/75 dark:bg-brand-950 border border-teal-200/60 dark:border-white/10">
            {SHOWCASE_MODES.map((m, idx) => {
              const Icon = m.icon
              const selected = idx === activeSlide % SHOWCASE_MODES.length
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectSlide(idx)}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all",
                    selected
                      ? "bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-white",
                  )}
                >
                  <Icon className="w-3 h-3" />
                  <span className="hidden sm:inline">{m.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Dynamic Visual Content Synced to Active Slide — instant paint on initial slide 0 */}
        <div
          key={mode.id}
          className={cn("p-5 sm:p-6 space-y-5", activeSlide > 0 && "animate-hero-enter")}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700 dark:text-cyan-300">
                {mode.badge}
              </span>
              <h3 className="text-base sm:text-lg font-extrabold text-brand-950 dark:text-white mt-0.5">
                {mode.headline}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-300 mt-0.5 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                {mode.status}
              </p>
            </div>
          </div>

          {/* 3-Step Animated Architecture Flow */}
          <div className="relative grid grid-cols-3 gap-2.5 sm:gap-3">
            {/* Connecting animated energy beam behind cards */}
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute top-1/2 left-8 right-8 h-0.5 -translate-y-1/2 bg-gradient-to-r opacity-60",
                mode.accentGradient,
              )}
            />
            {mode.steps.map((step) => {
              const StepIcon = step.icon
              return (
                <div
                  key={step.title}
                  className="relative rounded-2xl bg-teal-50/90 dark:bg-brand-950/85 border border-teal-200/80 dark:border-teal-400/25 p-3 text-center shadow-sm transition-transform duration-300 hover:-translate-y-1"
                >
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-900 via-teal-700 to-cyan-600 text-white flex items-center justify-center mx-auto mb-2 shadow-md shadow-teal-600/20">
                    <StepIcon className="w-4 h-4" />
                  </div>
                  <p className="text-xs font-bold text-brand-950 dark:text-white leading-tight">{step.title}</p>
                  <p className="text-[10px] font-medium text-teal-700 dark:text-cyan-300 mt-0.5">{step.tag}</p>
                </div>
              )
            })}
          </div>

          {/* Live Telemetry Visual Wave + KPI Row */}
          <div className="rounded-2xl bg-gradient-to-br from-teal-50/90 via-white to-cyan-50/70 dark:from-brand-950/90 dark:via-brand-900/50 dark:to-brand-950/80 border border-teal-200/75 dark:border-white/10 p-4 space-y-3.5">
            {/* SVG Sparkline Growth Wave */}
            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              <span>Live System Throughput</span>
              <span className="text-teal-700 dark:text-cyan-300 font-bold">Optimized · Real-Time</span>
            </div>
            <svg viewBox="0 0 320 56" className="w-full h-12 overflow-visible" aria-hidden="true">
              <defs>
                <linearGradient id={`hero-spark-${mode.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0D9488" />
                  <stop offset="55%" stopColor="#06B6D4" />
                  <stop offset="100%" stopColor="#38BDF8" />
                </linearGradient>
                <linearGradient id={`hero-fill-${mode.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#14B8A6" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#14B8A6" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,44 C38,40 52,18 90,26 C128,34 150,12 192,18 C230,24 265,6 320,10 L320,56 L0,56 Z"
                fill={`url(#hero-fill-${mode.id})`}
              />
              <path
                d="M0,44 C38,40 52,18 90,26 C128,34 150,12 192,18 C230,24 265,6 320,10"
                fill="none"
                stroke={`url(#hero-spark-${mode.id})`}
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <circle cx="192" cy="18" r="4" fill="#F59E0B" />
              <circle cx="320" cy="10" r="4.5" fill="#22D3EE" />
            </svg>

            {/* 3 KPI Tiles */}
            <div className="grid grid-cols-3 gap-2 pt-1 border-t border-teal-100 dark:border-white/10">
              {mode.metrics.map((metric) => (
                <div key={metric.label} className="text-center">
                  <p className="text-sm sm:text-base font-extrabold text-brand-950 dark:text-white">{metric.value}</p>
                  <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">{metric.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Terminal Delivery Line */}
          <div className="min-w-0 overflow-hidden rounded-xl bg-brand-950 dark:bg-black/70 border border-teal-500/30 px-3.5 py-2.5 font-mono text-[11px] space-y-1">
            <div className="text-teal-200/85 truncate">{mode.command}</div>
            <div className="text-emerald-300 font-semibold truncate">&gt; {mode.result}</div>
          </div>
        </div>
      </div>

      {/* Bottom-Left Floating Pill */}
      <div className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/95 dark:bg-brand-900/90 backdrop-blur-xl border border-teal-200/80 dark:border-teal-400/25 shadow-lg shadow-teal-900/10 dark:shadow-black/40 absolute -bottom-2 -left-2 z-20 animate-float-slow">
        <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-teal-600 to-cyan-500 text-white flex items-center justify-center shrink-0">
          <Rocket className="w-3.5 h-3.5" />
        </span>
        <div className="leading-tight">
          <p className="text-[11px] font-bold text-brand-950 dark:text-white">100+ Projects Delivered</p>
          <p className="text-[10px] text-slate-500 dark:text-slate-300">India · Kuwait · Global</p>
        </div>
      </div>
    </div>
  )
}
