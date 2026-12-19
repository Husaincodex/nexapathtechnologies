import Link from "next/link"
import {
  ArrowRight,
  BarChart3,
  Boxes,
  CheckCircle2,
  CreditCard,
  FileText,
  Keyboard,
  Package,
  Receipt,
  Shield,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Reveal } from "@/components/reveal"
import {
  POS_BENEFITS,
  POS_FEATURE_MODULES,
  POS_OVERVIEW_PILLARS,
  POS_ROLES_MATRIX,
  POS_SHORTCUT_ACTIONS,
} from "@/components/products/pos-data"
import {
  HeroPosDashboardMockup,
  InteractivePosPreview,
  PosGlobalTaxSlider,
  PosIndustrySlider,
  PosModuleShowcaseSlider,
  PosScreensGallery,
} from "@/components/products/pos-interactive-preview"
import { NexaPosAdvancedFeatures } from "@/components/products/nexapos-advanced-features"
import { PosDemoForm } from "@/components/products/pos-demo-form"
import { cn } from "@/lib/utils"

const FEATURE_ICONS: Record<string, LucideIcon> = {
  billing: Receipt,
  inventory: Boxes,
  reports: BarChart3,
  customers: Users,
  staff: Shield,
  expenses: Wallet,
  payments: CreditCard,
  gst: FileText,
}

const OVERVIEW_ICONS: Record<string, LucideIcon> = {
  counter: ShoppingCart,
  stock: Package,
  customers: Users,
  compliance: ShieldCheck,
}

/**
 * Full NexaPath POS product showcase page (/products) styled with the authentic
 * NexaPath POS palette (#f6f6f4 alabaster, zinc-900/950 ink, and #0f766e Deep Pine Teal).
 */
export function NexaPathPosShowcase() {
  return (
    <div className="min-h-screen pt-16 overflow-x-hidden bg-[#f6f6f4] dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      {/* 1. Hero Section (NexaPath POS Alabaster + Pine Teal Combination) */}
      <section className="relative py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden bg-[#f6f6f4] dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-dot-grid opacity-35 dark:opacity-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-1/4 w-96 h-96 rounded-full bg-teal-700/10 dark:bg-teal-500/10 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-5 text-center lg:text-left min-w-0">
              <Reveal>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm mb-5">
                  <span className="w-2 h-2 rounded-full bg-teal-700 dark:bg-teal-400" />
                  <span className="text-xs font-bold uppercase tracking-widest text-teal-800 dark:text-teal-300">
                    NexaPath POS
                  </span>
                </div>

                <p className="text-xs sm:text-sm font-semibold text-teal-700 dark:text-teal-400 mb-3">
                  NexaPath POS &ndash; Smart Point of Sale &amp; Business Management System
                </p>

                <h1 className="font-display text-3xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight leading-[1.07] mb-5 text-zinc-950 dark:text-zinc-50">
                  Run Your Business.{" "}
                  <span className="text-teal-700 dark:text-teal-400">
                    Simplify Every Sale.
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed mb-8 max-w-2xl mx-auto lg:mx-0">
                  Meet NexaPath POS &mdash; a smarter way to manage billing, inventory, customers,
                  sales, and business operations from one powerful platform.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
                  <Button
                    asChild
                    size="lg"
                    className="group w-full sm:w-auto bg-teal-700 hover:bg-teal-800 text-white px-7 py-6 text-base font-semibold shadow-lg shadow-teal-900/15 transition-all duration-300 hover:-translate-y-0.5 rounded-xl"
                  >
                    <a href="#experience-pos">
                      Explore NexaPath POS
                      <ArrowRight className="ml-2 w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </a>
                  </Button>

                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="w-full sm:w-auto px-7 py-6 text-base font-semibold rounded-xl border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-teal-700 hover:bg-white dark:hover:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                  >
                    <a href="#request-demo">Request a Demo</a>
                  </Button>
                </div>

                <div className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs font-medium text-zinc-600 dark:text-zinc-300">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                    GST Split &amp; Global VAT
                  </span>
                  <a
                    href="#transport-lr-tracking"
                    className="inline-flex items-center gap-1.5 hover:text-teal-700 dark:hover:text-teal-300 transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                    Transport LR Tracking
                  </a>
                  <a
                    href="#credit-recovery"
                    className="inline-flex items-center gap-1.5 hover:text-teal-700 dark:hover:text-teal-300 transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                    Credit Recovery
                  </a>
                </div>
              </Reveal>
            </div>

            {/* Right Interactive 3-Mode POS Hero Mockup */}
            <div className="lg:col-span-7 min-w-0">
              <Reveal variant="scale" delay={80}>
                <HeroPosDashboardMockup />
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Product Overview & Worldwide Tax Support */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto space-y-12">
          <Reveal className="max-w-3xl mx-auto text-center">
            <Badge className="rounded-full bg-teal-700/10 dark:bg-teal-400/15 text-teal-800 dark:text-teal-300 border border-teal-700/20 dark:border-teal-400/25 px-3.5 py-1 text-xs font-bold uppercase tracking-wider mb-4">
              Product Overview
            </Badge>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50 mb-4">
              Everything Your Business Needs. All in One Place.
            </h2>
            <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed">
              NexaPath POS is designed to help businesses manage everyday operations more efficiently,
              from sales and billing to inventory management, reporting, and customer management.
            </p>
          </Reveal>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {POS_OVERVIEW_PILLARS.map((pillar, idx) => {
              const Icon = OVERVIEW_ICONS[pillar.id] ?? Sparkles
              return (
                <Reveal key={pillar.id} variant="up" delay={idx * 65}>
                  <Card className="h-full border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4]/80 dark:bg-zinc-950 hover:border-teal-700 dark:hover:border-teal-500/60 hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
                    <CardContent className="p-6 space-y-3">
                      <div className="w-11 h-11 rounded-xl bg-teal-700 text-white flex items-center justify-center shadow-sm">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-lg font-bold text-zinc-950 dark:text-zinc-50">
                        {pillar.title}
                      </h3>
                      <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                        {pillar.description}
                      </p>
                    </CardContent>
                  </Card>
                </Reveal>
              )
            })}
          </div>

          <Reveal variant="up">
            <PosGlobalTaxSlider />
          </Reveal>
        </div>
      </section>

      {/* 3. Interactive 8-Slide POS Module & Screen Slider */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#f6f6f4] dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto">
          <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-700 dark:text-teal-400 mb-2">
                Interactive Tour Slider
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">
                Explore Every Module Step by Step
              </h2>
            </div>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 max-w-md">
              Slide through all 8 live NexaPath POS sections &mdash; from counter billing and batch
              tracking to credit recovery, GST reporting, and audit trails.
            </p>
          </Reveal>

          <Reveal variant="scale">
            <PosModuleShowcaseSlider />
          </Reveal>
        </div>
      </section>

      {/* 4. Features Showcase (8 Verified Modules) */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto">
          <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-700 dark:text-teal-400 mb-2.5">
                Core Platform Modules
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">
                Complete Operational Toolkit in One System
              </h2>
            </div>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 max-w-md">
              Built in cohesive modules so every checkout updates stock, shift totals, GST summaries,
              and profit reports automatically.
            </p>
          </Reveal>

          <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5">
            {POS_FEATURE_MODULES.map((mod, idx) => {
              const Icon = FEATURE_ICONS[mod.id] ?? Sparkles
              return (
                <Reveal key={mod.id} variant="up" delay={(idx % 4) * 55}>
                  <Card className="h-full border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4]/70 dark:bg-zinc-950 hover:border-teal-700 dark:hover:border-teal-500/60 hover:shadow-lg transition-all duration-300 flex flex-col">
                    <div className={cn("h-1 w-full bg-gradient-to-r", mod.accent)} />
                    <CardContent className="p-5 sm:p-6 flex-1 flex flex-col gap-4">
                      <div className="flex items-start gap-3">
                        <div
                          className={cn(
                            "w-10 h-10 rounded-xl bg-gradient-to-br text-white flex items-center justify-center shrink-0 shadow-sm",
                            mod.accent,
                          )}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-zinc-950 dark:text-zinc-50 leading-snug">
                            {mod.title}
                          </h3>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 leading-snug">
                            {mod.subtitle}
                          </p>
                        </div>
                      </div>

                      <ul className="space-y-2 pt-2 border-t border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-300">
                        {mod.items.map((point) => (
                          <li key={point} className="flex items-start gap-2 leading-relaxed">
                            <CheckCircle2 className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* 4B. New Capabilities Deep Dive: Transport LR Tracking & Credit Recovery */}
      <NexaPosAdvancedFeatures />

      {/* 5. Interactive POS Preview */}
      <section
        id="experience-pos"
        className="scroll-mt-20 py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800"
      >
        <div className="max-w-7xl mx-auto">
          <Reveal className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
            <Badge className="rounded-full bg-teal-700/10 dark:bg-teal-400/15 text-teal-800 dark:text-teal-300 border border-teal-700/20 dark:border-teal-400/25 px-3.5 py-1 text-xs font-bold uppercase tracking-wider mb-4">
              Live Interactive Sandbox
            </Badge>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50 mb-4">
              Experience NexaPath POS
            </h2>
            <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300">
              Test sample billing in real time: add items, switch CGST+SGST / IGST / VAT, toggle
              Thermal 80mm or A4 invoice output, and browse Dashboard, Inventory, and Reports tabs.
            </p>
          </Reveal>

          <Reveal variant="scale">
            <InteractivePosPreview />
          </Reveal>
        </div>
      </section>

      {/* 6. Configurable Keyboard Shortcuts & Staff Role Permissions */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-[#f6f6f4] dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-8 items-start">
          {/* Keyboard Shortcuts */}
          <div className="lg:col-span-5">
            <Reveal>
              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-teal-700 text-white flex items-center justify-center">
                    <Keyboard className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-zinc-950 dark:text-zinc-50">
                      Configurable POS Shortcuts
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Run high-volume checkout without lifting hands off the keyboard
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  {POS_SHORTCUT_ACTIONS.map((s) => (
                    <div
                      key={s.keyLabel}
                      className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 px-3.5 py-2.5 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <kbd className="inline-flex items-center justify-center min-w-[34px] px-2 py-1 rounded-md bg-zinc-900 text-white dark:bg-zinc-800 font-mono text-[11px] font-bold shrink-0">
                          {s.keyLabel}
                        </kbd>
                        <span className="font-semibold text-zinc-800 dark:text-zinc-200 truncate">
                          {s.action}
                        </span>
                      </div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400 shrink-0">
                        {s.scope}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>

          {/* Role-Based Permissions Matrix */}
          <div className="lg:col-span-7">
            <Reveal delay={70}>
              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <h3 className="text-lg font-bold text-zinc-950 dark:text-zinc-50">
                      Staff Roles &amp; Permissions Control
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Builtin role separation plus immutable audit trail protection
                    </p>
                  </div>
                  <Badge className="rounded-full bg-zinc-900 dark:bg-teal-700 text-white border-0 text-[11px]">
                    4 Built-In Role Profiles
                  </Badge>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  {POS_ROLES_MATRIX.map((r) => (
                    <div
                      key={r.role}
                      className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-zinc-950 dark:text-zinc-50">
                          {r.role}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-700/10 text-teal-800 dark:bg-teal-400/15 dark:text-teal-300">
                          {r.badge}
                        </span>
                      </div>
                      <ul className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-300">
                        {r.permissions.map((perm) => (
                          <li key={perm} className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
                            <span>{perm}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 7. Industry Use Cases Slider */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto">
          <Reveal className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-700 dark:text-teal-400 mb-2.5">
              Retail Use Cases Slider
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50 mb-3.5">
              Built for Businesses That Want to Grow.
            </h2>
            <p className="text-base text-zinc-600 dark:text-zinc-300">
              Select or slide across store types to see how each business applies NexaPath POS workflows.
            </p>
          </Reveal>

          <Reveal variant="scale">
            <PosIndustrySlider />
          </Reveal>
        </div>
      </section>

      {/* 8. Benefits Section */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-[#f6f6f4] dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <Reveal>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-700 dark:text-teal-400 mb-3">
                Operational Impact
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50 mb-4">
                More Control. Less Manual Work.
              </h2>
              <p className="text-base text-zinc-600 dark:text-zinc-300 leading-relaxed mb-6">
                Replace disconnected spreadsheets and manual bill books with a single connected system
                where every checkout updates stock, ledgers, shift totals, and net margin automatically.
              </p>

              <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-6 text-white shadow-xl space-y-3">
                <div className="flex items-center gap-2 text-teal-400 text-xs font-bold uppercase tracking-wider">
                  <TrendingUp className="w-4 h-4" />
                  Automated Store Pipeline
                </div>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  One POS Sale &rarr; Updates Branch Stock &rarr; Records Payment Tender
                  (Cash/UPI/Card/Split/Credit) &rarr; Updates GST &amp; Net Profit Reports &rarr; Logs
                  Immutable Audit Trail.
                </p>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            {POS_BENEFITS.map((benefit, idx) => (
              <Reveal
                key={benefit.id}
                variant="up"
                delay={(idx % 4) * 55}
                className={idx === POS_BENEFITS.length - 1 ? "sm:col-span-2" : undefined}
              >
                <Card className="h-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-teal-700/70 transition-colors">
                  <CardContent className="p-5 space-y-2">
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-teal-700/10 dark:bg-teal-400/15 text-teal-800 dark:text-teal-300 border border-teal-700/20">
                      {benefit.metricTag}
                    </span>
                    <h3 className="text-base font-bold text-zinc-950 dark:text-zinc-50">
                      {benefit.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                      {benefit.description}
                    </p>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Product Screens UI Showcase */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto">
          <Reveal className="text-center max-w-3xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-700 dark:text-teal-400 mb-2.5">
              UI Architecture
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50 mb-3.5">
              Inside Every Screen of NexaPath POS
            </h2>
            <p className="text-base text-zinc-600 dark:text-zinc-300">
              Clean operational workspaces engineered in warm alabaster light and crisp dark surfaces.
            </p>
          </Reveal>

          <Reveal variant="scale">
            <PosScreensGallery />
          </Reveal>
        </div>
      </section>

      {/* 10. Demo / Contact Section */}
      <section
        id="request-demo"
        className="scroll-mt-20 py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#f6f6f4] dark:bg-zinc-950"
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-6">
              <Reveal>
                <Badge className="rounded-full bg-teal-700/10 dark:bg-teal-400/15 text-teal-800 dark:text-teal-300 border border-teal-700/20 dark:border-teal-400/25 px-3.5 py-1 text-xs font-bold uppercase tracking-wider mb-4">
                  Get Started
                </Badge>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50 mb-4">
                  Ready to Make Your Business Smarter?
                </h2>
                <p className="text-base text-zinc-600 dark:text-zinc-300 leading-relaxed mb-6">
                  Discover how NexaPath POS can help you manage your business operations more efficiently.
                </p>

                <div className="flex flex-wrap gap-3 mb-7">
                  <Button
                    asChild
                    className="rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-6 font-semibold"
                  >
                    <a href="#pos-demo-name">Request a Demo</a>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="rounded-xl border-zinc-300 dark:border-zinc-700 px-6 font-semibold"
                  >
                    <Link href="/contact">
                      Contact Our Team
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Link>
                  </Button>
                </div>

                <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-2.5 text-sm text-zinc-600 dark:text-zinc-300">
                  <p className="font-bold text-zinc-950 dark:text-zinc-50">
                    What we cover in your NexaPath POS walkthrough:
                  </p>
                  <ul className="space-y-1.5 text-xs sm:text-sm">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                      Billing speed, barcode printing, and Thermal 80mm / A4 invoice setup
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                      GST split (CGST+SGST/IGST) or regional VAT / TRN / EIN tax rules
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                      Multi-branch transfers, staff permission profiles, LR tracking &amp; credit recovery
                    </li>
                  </ul>
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-7">
              <Reveal variant="up" delay={75}>
                <Card className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl">
                  <CardContent className="p-6 sm:p-8">
                    <div className="mb-6">
                      <h3 className="text-xl font-bold text-zinc-950 dark:text-zinc-50">
                        Book a NexaPath POS Demo
                      </h3>
                      <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                        Submitted directly to our Nexapath product &amp; engineering desk.
                      </p>
                    </div>
                    <PosDemoForm />
                  </CardContent>
                </Card>
              </Reveal>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
