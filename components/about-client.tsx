"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Globe2,
  Mail,
  MapPin,
  Phone,
  Quote,
  ShieldCheck,
  Sparkles,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Reveal, useInView } from "@/components/reveal"
import { TeamMemberCard } from "@/components/team-member-card"
import { useCmsData } from "@/lib/use-cms"
import {
  defaultCtaContactConfig,
  formatTelHref,
  sanitizeEmailAddress,
} from "@/lib/cta-contact"
import { cn } from "@/lib/utils"

const heroMetrics = [
  { code: "01 / YEARS OF WORK", value: 9, suffix: "+", decimals: 0 },
  { code: "02 / PROJECTS DELIVERED", value: 100, suffix: "+", decimals: 0 },
  { code: "03 / HAPPY CLIENTS", value: 100, suffix: "+", decimals: 0 },
  { code: "04 / CUSTOMER RATING", value: 4.9, suffix: "/5", decimals: 1 },
]

const originPillars = [
  {
    title: "Engineering depth",
    description:
      "Full-stack software, mobile apps, AI/ML, cloud & DevOps, and QA — every discipline working together under one roof.",
  },
  {
    title: "Industry patterns",
    description:
      "Proven architectures across SaaS, FinTech, healthcare, e-commerce, and enterprise automation.",
  },
  {
    title: "Transparent delivery",
    description:
      "Every sprint is demoed. Every milestone is measured. Clean repositories and documentation — no black boxes.",
  },
]

const coreValues = [
  {
    number: "01",
    tag: "CORE VALUE",
    title: "Optimum Client Satisfaction",
    description:
      "Every engagement is measured by the outcome you ship, not the tickets we close. If it is not live, tested, and reliable, it is not done.",
    gradient: "from-teal-600 to-cyan-500",
  },
  {
    number: "02",
    tag: "CORE VALUE",
    title: "Result-oriented Approach",
    description:
      "We focus on measurable gains — faster release velocity, lower cloud spend, and products that convert and retain users.",
    gradient: "from-brand-900 to-teal-600",
  },
  {
    number: "03",
    tag: "CORE VALUE",
    title: "Integrity in Everything",
    description:
      "NDAs honored. Full IP assigned. Timelines respected. What we commit to at kickoff is what we demonstrate in review.",
    gradient: "from-emerald-600 to-teal-600",
  },
  {
    number: "04",
    tag: "CORE VALUE",
    title: "Craft-Driven Culture",
    description:
      "Senior engineers lead every build with high ownership, clear architecture, and long-term support so your product keeps shipping.",
    gradient: "from-amber-500 to-orange-500",
  },
]

const recognitionItems = [
  { label: "AWS Cloud", sub: "Architecture & DevOps" },
  { label: "Google Cloud", sub: "AI & Cloud Native" },
  { label: "ISO-Aligned", sub: "Security Practices" },
  { label: "OWASP", sub: "Secure SDLC" },
  { label: "AI-First Studio", sub: "LLM & Agent Systems" },
  { label: "Full IP Ownership", sub: "Zero Vendor Lock-In" },
  { label: "99.9% Uptime", sub: "Production SLA" },
  { label: "24/7 Support", sub: "Global Delivery" },
]

const globalOffices = [
  {
    id: "ahmedabad",
    country: "India",
    city: "Ahmedabad, India",
    badge: "INDIA",
    timezone: "Asia/Kolkata",
    tzLabel: "IST (UTC+5:30)",
    pinX: 74,
    pinY: 42,
  },
  {
    id: "kuwait",
    country: "Kuwait",
    city: "Kuwait",
    badge: "KUWAIT",
    timezone: "Asia/Kuwait",
    tzLabel: "AST (UTC+3)",
    pinX: 26,
    pinY: 36,
  },
]

const invitationStages = [
  {
    stage: "STAGE 01",
    title: "Idea Stage",
    description: "Shaping a concept into a clear, buildable plan — scope, feasibility, and a roadmap forward.",
  },
  {
    stage: "STAGE 02",
    title: "Prototype Stage",
    description: "Turning the idea into a working prototype or proof of concept to validate it fast.",
  },
  {
    stage: "STAGE 03",
    title: "Growth Stage",
    description: "Scaling an existing product with new features, stronger cloud performance, and reliability.",
  },
  {
    stage: "STAGE 04",
    title: "Integration Stage",
    description: "Connecting AI, APIs, and existing systems into one cohesive, maintainable platform.",
  },
]

function MetricCounter({
  value,
  suffix,
  decimals,
  start,
}: {
  value: number
  suffix: string
  decimals: number
  start: boolean
}) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!start) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(value)
      return
    }
    const duration = 1400
    let startTime: number | null = null
    let raf = 0
    const step = (ts: number) => {
      if (startTime === null) startTime = ts
      const progress = Math.min((ts - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = value * eased
      if (progress < 1) {
        const factor = 10 ** decimals
        setCount(Math.floor(current * factor) / factor)
        raf = requestAnimationFrame(step)
      } else {
        setCount(value)
      }
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [value, decimals, start])

  return (
    <span className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-brand-950 via-teal-700 to-cyan-600 dark:from-white dark:via-teal-200 dark:to-cyan-300 bg-clip-text text-transparent">
      {decimals > 0 ? count.toFixed(decimals) : count}
      {suffix}
    </span>
  )
}

function OfficeClock({ timezone }: { timezone: string }) {
  const [timeStr, setTimeStr] = useState("--:--")

  useEffect(() => {
    const update = () => {
      try {
        setTimeStr(
          new Intl.DateTimeFormat("en-US", {
            timeZone: timezone,
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          }).format(new Date()),
        )
      } catch {
        setTimeStr("Online")
      }
    }
    update()
    const timer = setInterval(update, 30000)
    return () => clearInterval(timer)
  }, [timezone])

  return <span>{timeStr}</span>
}

export function AboutPageClient() {
  const { data } = useCmsData()
  const teamMembers = data.teamMembers
  const { ref: metricsRef, inView: metricsInView } = useInView<HTMLDivElement>({ threshold: 0.2 })
  const [activeOfficeId, setActiveOfficeId] = useState("ahmedabad")

  const activeOffice = globalOffices.find((o) => o.id === activeOfficeId) || globalOffices[0]

  return (
    <div className="min-h-screen pt-16 overflow-x-hidden">
      {/* 1. Hero & Key Metrics */}
      <section className="relative py-20 lg:py-28 px-4 sm:px-6 lg:px-8 overflow-hidden bg-gradient-to-br from-white via-teal-50/75 to-cyan-100/45 dark:from-[#040E14] dark:via-[#071B24] dark:to-[#0A2935]">
        <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-55 dark:opacity-45" />
        <div className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-teal-500/20 blur-3xl animate-float-slow" />
        <div className="pointer-events-none absolute -bottom-24 right-1/4 w-96 h-96 rounded-full bg-cyan-400/20 blur-3xl animate-pulse-glow" />

        <div className="relative max-w-7xl mx-auto">
          <Reveal className="max-w-4xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/85 dark:bg-brand-900/70 border border-teal-200 dark:border-teal-400/25 mb-6 shadow-sm max-w-full">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 shrink-0" />
              <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.14em] sm:tracking-[0.2em] text-teal-800 dark:text-teal-200 truncate">
                Transforming Ideas into Digital Excellence
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.06] mb-6">
              <span className="bg-gradient-to-r from-brand-950 via-teal-700 to-cyan-600 dark:from-white dark:via-teal-200 dark:to-cyan-300 bg-clip-text text-transparent">
                Engineered by humans. Amplified by AI.
              </span>
            </h1>

            <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 leading-relaxed mb-9 max-w-3xl">
              An AI-first software, mobile app, and cloud engineering partner — turning ambitious ideas from brief into
              reliable production products across global markets. Senior engineers in the room, clear delivery methods,
              and modern AI stacks doing the heavy lifting.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Button
                asChild
                size="lg"
                className="group card-shine rounded-full bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 hover:from-brand-950 hover:via-teal-800 hover:to-cyan-700 text-white px-8 py-6 text-base font-semibold shadow-lg shadow-teal-600/25"
              >
                <Link href="/contact">
                  Work with us
                  <ArrowRight className="ml-2 w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full bg-white/80 dark:bg-brand-900/60 border-teal-200 dark:border-teal-400/25 text-brand-950 dark:text-white px-7 py-6 text-base font-semibold hover:bg-teal-50/70"
              >
                <Link href="/portfolio">See our work</Link>
              </Button>
            </div>
          </Reveal>

          {/* 4-column horizontal stats bar */}
          <div
            ref={metricsRef}
            className="grid grid-cols-2 lg:grid-cols-4 gap-5 mt-16 pt-12 border-t border-teal-200/70 dark:border-teal-400/15"
          >
            {heroMetrics.map((metric, idx) => (
              <Reveal key={metric.code} variant="up" delay={idx * 80}>
                <div className="rounded-2xl bg-white/85 dark:bg-brand-900/55 backdrop-blur-md border border-teal-200/70 dark:border-white/10 p-6 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                  <MetricCounter
                    value={metric.value}
                    suffix={metric.suffix}
                    decimals={metric.decimals}
                    start={metricsInView}
                  />
                  <p className="text-xs font-bold tracking-widest text-slate-500 dark:text-slate-400 mt-3">
                    {metric.code}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Origin */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-white dark:bg-[#06161E] border-b border-teal-100/80 dark:border-teal-400/10">
        <div className="max-w-7xl mx-auto">
          <Reveal className="max-w-3xl mb-14">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-teal-700 dark:text-cyan-400 mb-3">
              Origin
            </p>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight mb-6">
              <span className="bg-gradient-to-r from-brand-950 via-teal-700 to-cyan-600 dark:from-white dark:via-teal-200 dark:to-cyan-300 bg-clip-text text-transparent">
                Built on craft. Still founder-led.
              </span>
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              Nexapath Technologies started as a focused team of engineers who believed software should be built by
              people who genuinely care about architecture and client outcomes. Over nine years later, our distributed
              specialists build across the UK, US, and global hubs — with leadership still closely involved in every
              launch.
            </p>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-6">
            {originPillars.map((item, idx) => (
              <Reveal key={item.title} variant="up" delay={idx * 90}>
                <Card className="group card-shine h-full bg-slate-50/90 dark:bg-brand-900/55 border border-slate-200/80 dark:border-white/10 hover:border-teal-400/60 dark:hover:border-teal-400/45 transition-all duration-300 hover:-translate-y-1">
                  <CardContent className="p-7">
                    <div className="w-10 h-1 rounded-full bg-gradient-to-r from-teal-600 to-cyan-500 mb-5 group-hover:w-16 transition-all duration-300" />
                    <h3 className="text-xl font-bold text-brand-950 dark:text-white mb-2.5">{item.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.description}</p>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Philosophy Quote */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-teal-50 via-white to-cyan-50/60 dark:from-[#071B24] dark:via-brand-950 dark:to-[#0A2935] border-b border-teal-100/80 dark:border-teal-400/10">
        <div className="max-w-4xl mx-auto text-center">
          <Reveal variant="scale">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-teal-700 dark:text-cyan-400 mb-6">
              Philosophy
            </p>
            <figure>
              <Quote className="w-10 h-10 text-teal-500/55 dark:text-cyan-400/50 mx-auto mb-5" />
              <blockquote className="text-2xl sm:text-3xl md:text-4xl font-bold text-brand-950 dark:text-white leading-snug tracking-tight mb-6">
                &ldquo;Great software removes friction from how businesses think, ship, and grow — combining human
                judgment with intelligent automation.&rdquo;
              </blockquote>
              <figcaption className="text-sm font-semibold text-teal-700 dark:text-teal-300">
                Nexapath Technologies &bull; Engineering Philosophy
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* 4. Core Values (2x2 numbered grid) */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-white dark:bg-[#040E14]">
        <div className="max-w-7xl mx-auto">
          <Reveal className="mb-14 max-w-3xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-teal-700 dark:text-cyan-400 mb-3">
              Values
            </p>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
              <span className="bg-gradient-to-r from-brand-950 via-teal-700 to-cyan-600 dark:from-white dark:via-teal-200 dark:to-cyan-300 bg-clip-text text-transparent">
                Principles that survive contact.
              </span>
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-300">
              The standards we refuse to trade away — no matter how the project or the technology shifts.
            </p>
          </Reveal>

          <div className="grid md:grid-cols-2 gap-6">
            {coreValues.map((val, idx) => (
              <Reveal key={val.number} variant="up" delay={idx * 80}>
                <Card className="group card-shine h-full bg-slate-50/85 dark:bg-brand-900/55 border border-slate-200/80 dark:border-white/10 hover:border-teal-400/60 dark:hover:border-teal-400/45 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl">
                  <CardContent className="p-8">
                    <div className="flex items-center justify-between mb-6">
                      <span
                        className={cn(
                          "px-3 py-1 rounded-full text-xs font-extrabold text-white bg-gradient-to-r shadow-sm",
                          val.gradient,
                        )}
                      >
                        {val.number}
                      </span>
                      <span className="text-[11px] font-bold tracking-widest text-slate-400 dark:text-slate-500">
                        {val.tag}
                      </span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-brand-950 dark:text-white mb-3 group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors">
                      {val.title}
                    </h3>
                    <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                      {val.description}
                    </p>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Centered Gradient-Framed Leadership & Team Showcase */}
      <section
        id="leadership"
        className="scroll-mt-20 py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-white via-slate-50/55 to-white dark:from-[#06161E] dark:via-[#071B24] dark:to-[#06161E] border-y border-teal-100/80 dark:border-teal-400/10"
      >
        <div className="max-w-7xl mx-auto">
          <Reveal className="text-center max-w-3xl mx-auto mb-12 sm:mb-14">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 dark:bg-brand-900 border border-teal-200 dark:border-teal-400/25 mb-4">
              <Sparkles className="w-3.5 h-3.5 text-teal-600 dark:text-cyan-400" />
              <span className="text-xs font-bold uppercase tracking-widest text-teal-700 dark:text-teal-300">
                Leadership &amp; Team
              </span>
            </div>

            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.1] text-brand-950 dark:text-white">
              Meet the{" "}
              <span className="bg-gradient-to-r from-brand-950 via-teal-700 to-cyan-600 dark:from-white dark:via-teal-200 dark:to-cyan-400 bg-clip-text text-transparent">
                People Behind Nexapath
              </span>
            </h2>

            <p className="mt-3.5 text-sm sm:text-base lg:text-lg text-slate-500 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Operators who have built, shipped, and scaled software globally — aligning engineering craft, AI architecture, and delivery.
            </p>
          </Reveal>

          {teamMembers.length > 0 ? (
            <div className="flex flex-wrap justify-center gap-5 sm:gap-6 lg:gap-7">
              {teamMembers.map((member, idx) => (
                <Reveal
                  key={member.id}
                  variant="up"
                  delay={(idx % 6) * 55}
                  className={cn(
                    "w-full max-w-[300px] sm:w-[calc(50%-0.75rem)] sm:max-w-[290px]",
                    teamMembers.length <= 3 ? "lg:w-[280px]" : "lg:w-[220px] xl:w-[274px]",
                  )}
                >
                  <TeamMemberCard member={member} index={idx} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 dark:border-white/15 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              Team members can be added from the Admin dashboard.
            </div>
          )}

          {/* Culture Quote Sub-block */}
          <Reveal delay={140} className="mt-16">
            <div className="rounded-3xl bg-gradient-to-r from-brand-950 via-teal-800 to-cyan-800 dark:from-brand-950 dark:via-[#0A3A44] dark:to-brand-900 p-8 md:p-12 text-white shadow-xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-amber-300 mb-3">
                Our Philosophy
              </p>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-bold leading-snug max-w-4xl mb-4">
                &ldquo;Visionary leadership is about more than setting the direction. It&apos;s about engineering the
                environment where talent can&apos;t help but succeed.&rdquo;
              </h3>
              <p className="text-xs font-bold uppercase tracking-widest text-teal-200/80">
                The Nexapath Standard
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. Recognition & Standards */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-white dark:bg-[#040E14]">
        <div className="max-w-7xl mx-auto">
          <Reveal className="mb-12">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-teal-700 dark:text-cyan-400 mb-3">
              — Feathers in our cap
            </p>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight">
              <span className="bg-gradient-to-r from-brand-950 via-teal-700 to-cyan-600 dark:from-white dark:via-teal-200 dark:to-cyan-300 bg-clip-text text-transparent">
                Recognized for excellence.
              </span>
            </h2>
          </Reveal>

          <div className="grid grid-cols-2 md:grid-cols-4 border-t border-l border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden">
            {recognitionItems.map((item, idx) => (
              <Reveal key={item.label} variant="fade" delay={idx * 45}>
                <div className="h-full p-6 sm:p-8 border-r border-b border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-brand-900/30 hover:bg-teal-50/70 dark:hover:bg-brand-900/60 transition-colors">
                  <Award className="w-5 h-5 text-amber-500 dark:text-amber-400 mb-3" />
                  <p className="text-base sm:text-lg font-bold text-brand-950 dark:text-white">{item.label}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{item.sub}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-10 pt-8 border-t border-slate-200/80 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">
              Core Engineering Domains
            </span>
            <div className="flex flex-wrap gap-6 text-sm font-bold text-slate-600 dark:text-slate-300">
              <span>AI &amp; Automation</span>
              <span>Cloud &amp; DevOps</span>
              <span>SaaS Platforms</span>
              <span>Mobile Apps</span>
              <span>E-Commerce</span>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Global Presence (Interactive Map & Office Switcher) */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-slate-50 via-teal-50/40 to-white dark:from-[#06161E] dark:via-[#071B24] dark:to-[#040E14] border-y border-teal-100/80 dark:border-teal-400/10">
        <div className="max-w-7xl mx-auto">
          <Reveal className="mb-12">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-teal-700 dark:text-cyan-400 mb-3">
              — Global Presence
            </p>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight mb-3">
              <span className="bg-gradient-to-r from-brand-950 via-teal-700 to-cyan-600 dark:from-white dark:via-teal-200 dark:to-cyan-300 bg-clip-text text-transparent">
                Follow the sun. Never lose a day.
              </span>
            </h2>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300">
              Ahmedabad, India &bull; Kuwait. Select a location to view live local time.
            </p>
          </Reveal>

          {/* Interactive Map Card */}
          <Reveal variant="scale">
            <div className="relative rounded-3xl bg-white/90 dark:bg-brand-900/55 border border-teal-200/80 dark:border-white/10 shadow-xl overflow-hidden p-6 sm:p-10 mb-6">
              <div className="relative h-64 sm:h-80 w-full rounded-2xl bg-dot-grid bg-slate-50/80 dark:bg-brand-950/70 border border-slate-200/70 dark:border-white/10 overflow-hidden">
                {/* Decorative flight arc connecting Kuwait & Ahmedabad */}
                <svg
                  viewBox="0 0 100 60"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  aria-hidden="true"
                >
                  <path
                    d="M 26 36 Q 50 18 74 42"
                    fill="none"
                    stroke="rgba(13,148,136,0.55)"
                    strokeWidth="0.45"
                    strokeDasharray="1.2 1.2"
                  />
                </svg>

                {/* Clickable Pins */}
                {globalOffices.map((office) => {
                  const selected = office.id === activeOffice.id
                  return (
                    <button
                      key={office.id}
                      type="button"
                      onClick={() => setActiveOfficeId(office.id)}
                      style={{ left: `${office.pinX}%`, top: `${office.pinY}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 group focus:outline-none"
                      aria-label={`Select ${office.city}`}
                    >
                      <span
                        className={cn(
                          "absolute inset-0 rounded-full animate-ping",
                          selected ? "bg-amber-400/60" : "bg-teal-500/30",
                        )}
                      />
                      <span
                        className={cn(
                          "relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shadow-lg transition-all",
                          selected
                            ? "bg-gradient-to-r from-teal-600 to-cyan-600 text-white scale-110"
                            : "bg-white dark:bg-brand-900 text-brand-950 dark:text-white border border-teal-200 dark:border-white/20 hover:scale-105",
                        )}
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{office.city}</span>
                      </span>
                    </button>
                  )
                })}

                {/* Active Floating Time Detail */}
                <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:bottom-4 sm:left-4 sm:min-w-[240px] rounded-2xl bg-white/95 dark:bg-brand-950/95 backdrop-blur-md border border-teal-200/80 dark:border-teal-400/25 p-3.5 sm:p-4 shadow-lg">
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <span className="text-sm font-bold text-brand-950 dark:text-white">{activeOffice.city}</span>
                    <Badge className="bg-teal-100 dark:bg-brand-900 text-teal-800 dark:text-teal-200 border-0 text-[10px]">
                      {activeOffice.badge}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-teal-700 dark:text-cyan-300">
                    <Clock className="w-3.5 h-3.5" />
                    <OfficeClock timezone={activeOffice.timezone} /> ({activeOffice.tzLabel})
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          {/* 2 Timezone Switcher Cards */}
          <div className="grid md:grid-cols-2 gap-5">
            {globalOffices.map((office) => {
              const selected = office.id === activeOffice.id
              return (
                <button
                  key={office.id}
                  type="button"
                  onClick={() => setActiveOfficeId(office.id)}
                  className={cn(
                    "text-left rounded-2xl p-6 border transition-all duration-300",
                    selected
                      ? "bg-white dark:bg-brand-900/90 border-teal-500 dark:border-cyan-400 shadow-lg shadow-teal-600/10"
                      : "bg-white/75 dark:bg-brand-900/45 border-slate-200/80 dark:border-white/10 hover:border-teal-300",
                  )}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-teal-700 dark:text-cyan-400">
                      {office.country}
                    </span>
                    <span className="text-sm font-bold text-brand-950 dark:text-white inline-flex items-center gap-1.5">
                      <Globe2 className="w-4 h-4 text-teal-600 dark:text-cyan-400" />
                      <OfficeClock timezone={office.timezone} />
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-brand-950 dark:text-white mb-1">{office.city}</h3>
                  <p className="text-xs font-semibold text-teal-700 dark:text-teal-300">{office.tzLabel}</p>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* 8. Final Invitation & 4 Engagement Stages */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-white dark:bg-[#040E14]">
        <div className="max-w-7xl mx-auto">
          <Reveal className="text-center max-w-3xl mx-auto mb-14">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-teal-700 dark:text-cyan-400 mb-3">
              — The Invitation
            </p>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
              <span className="bg-gradient-to-r from-brand-950 via-teal-700 to-cyan-600 dark:from-white dark:via-teal-200 dark:to-cyan-300 bg-clip-text text-transparent">
                Build intelligent applications with AI.
              </span>
            </h2>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              Looking to develop AI-powered web, cloud, or mobile applications? Our team helps you design, build, and
              scale software that delivers measurable business outcomes.
            </p>
          </Reveal>

          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-center text-slate-400 dark:text-slate-500 mb-6">
            — Wherever you are
          </p>

          <div className="grid md:grid-cols-2 gap-5 mb-12">
            {invitationStages.map((item, idx) => (
              <Reveal key={item.stage} variant="up" delay={idx * 75}>
                <Link href="/contact" className="group block h-full">
                  <Card className="card-shine h-full bg-slate-50/90 dark:bg-brand-900/55 border border-slate-200/80 dark:border-white/10 hover:border-teal-500 dark:hover:border-cyan-400 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                    <CardContent className="p-7 flex flex-col justify-between h-full">
                      <div>
                        <span className="text-[11px] font-extrabold tracking-widest text-teal-700 dark:text-cyan-400">
                          {item.stage}
                        </span>
                        <h3 className="text-xl font-bold text-brand-950 dark:text-white mt-1.5 mb-2 group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                      <div className="mt-5 inline-flex items-center text-xs font-bold text-teal-700 dark:text-teal-300">
                        Start here
                        <ArrowRight className="ml-1.5 w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </Reveal>
            ))}
          </div>

          {/* CTA Row */}
          <Reveal delay={140}>
            {(() => {
              const contactCfg = data.ctaContact || defaultCtaContactConfig
              const cleanEmail = sanitizeEmailAddress(contactCfg.email)
              const telHref = formatTelHref(contactCfg.phone)
              return (
                <div className="flex flex-wrap items-center justify-center gap-4 mb-10">
                  <Button
                    asChild
                    variant="outline"
                    className="rounded-full h-auto min-h-12 py-3 px-5 sm:px-6 max-w-full border-teal-200 dark:border-white/15 bg-white dark:bg-brand-900/60 text-xs sm:text-sm hover:bg-teal-50/70"
                  >
                    <a href={`mailto:${cleanEmail}`} className="inline-flex items-center gap-2 break-all sm:break-normal">
                      <Mail className="w-4 h-4 text-teal-600 dark:text-cyan-400 shrink-0" />
                      <span>{cleanEmail}</span>
                    </a>
                  </Button>

                  <Button
                    asChild
                    className="group card-shine rounded-full h-12 px-8 bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 hover:from-brand-950 hover:via-teal-800 hover:to-cyan-700 text-white font-semibold shadow-lg shadow-teal-600/25"
                  >
                    <Link href="/contact">
                      Book a Consultation
                      <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </Button>

                  <Button
                    asChild
                    variant="outline"
                    className="rounded-full h-12 px-6 border-emerald-300 dark:border-emerald-500/35 text-emerald-700 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-100/80"
                  >
                    <a href={telHref} className="inline-flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      {contactCfg.phone}
                    </a>
                  </Button>
                </div>
              )
            })()}

            {/* Trust / SLA Strip */}
            <div className="max-w-2xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 rounded-2xl bg-teal-50/80 dark:bg-brand-900/55 border border-teal-200/70 dark:border-white/10 p-5 text-center">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  Response Time
                </p>
                <p className="text-sm sm:text-base font-extrabold text-brand-950 dark:text-white mt-1">&lt; 4 hours</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  NDA
                </p>
                <p className="text-sm sm:text-base font-extrabold text-brand-950 dark:text-white mt-1 inline-flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-cyan-400" />
                  On request
                </p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  Free POC
                </p>
                <p className="text-sm sm:text-base font-extrabold text-brand-950 dark:text-white mt-1 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                  3 – 5 days
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
