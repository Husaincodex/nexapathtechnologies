import Link from "next/link"
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  FolderOpen,
  Layers,
  Shield,
  Sparkles,
  Store,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Reveal } from "@/components/reveal"
import {
  HRMS_BENEFITS,
  HRMS_BUSINESS_SIZES,
  HRMS_BUSINESS_TYPES,
  HRMS_FEATURE_AREAS,
  HRMS_WHY_BLOCKS,
} from "@/components/products/hrms-data"
import {
  HeroHrmsDashboardMockup,
  InteractiveHrmsShowcase,
} from "@/components/products/hrms-interactive-preview"
import { ProductDemoForm } from "@/components/products/pos-demo-form"

const FEATURE_ICONS: Record<string, LucideIcon> = {
  employees: Users,
  attendance: Clock,
  leaves: CalendarDays,
  payroll: Wallet,
  departments: Building2,
  documents: FolderOpen,
  reports: BarChart3,
  roles: Shield,
}

const ORG_ICONS = [Briefcase, Building2, Layers, Store, FileText, Users, Sparkles] as const

/**
 * Full NexaHRMS product showcase page (/products/nexahrms).
 */
export function NexaHrmsShowcase() {
  return (
    <div className="min-h-screen pt-16 overflow-x-hidden bg-[#f6f6f4] dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      {/* 1. Hero Section */}
      <section className="relative py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden bg-[#f6f6f4] dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-dot-grid opacity-35 dark:opacity-20"
        />

        <div className="relative max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5 text-center lg:text-left min-w-0">
              <Reveal>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm mb-5">
                  <span className="w-2 h-2 rounded-full bg-teal-700 dark:bg-teal-400" />
                  <span className="text-xs font-bold uppercase tracking-widest text-teal-800 dark:text-teal-300">
                    NexaHRMS
                  </span>
                </div>

                <p className="text-xs sm:text-sm font-semibold text-teal-700 dark:text-teal-400 mb-3">
                  Human Resource &amp; Workforce Management Platform
                </p>

                <h1 className="font-display text-3xl sm:text-5xl lg:text-[50px] font-extrabold tracking-tight leading-[1.08] mb-5 text-zinc-950 dark:text-zinc-50">
                  Manage People. Simplify HR.{" "}
                  <span className="text-teal-700 dark:text-teal-400">
                    Empower Your Workforce.
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed mb-8 max-w-2xl mx-auto lg:mx-0">
                  NexaHRMS brings employee management, attendance, leave, payroll workflows and
                  workforce operations together in one streamlined platform designed for modern
                  businesses.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
                  <Button
                    asChild
                    size="lg"
                    className="group w-full sm:w-auto bg-teal-700 hover:bg-teal-800 text-white px-7 py-6 text-base font-semibold shadow-lg shadow-teal-900/15 transition-all duration-300 hover:-translate-y-0.5 rounded-xl"
                  >
                    <a href="#hrms-demo">
                      Request a Demo
                      <ArrowRight className="ml-2 w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </a>
                  </Button>

                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="w-full sm:w-auto px-7 py-6 text-base font-semibold rounded-xl border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-teal-700 text-zinc-900 dark:text-zinc-100"
                  >
                    <a href="#hrms-features">Explore Features</a>
                  </Button>
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-7 min-w-0">
              <Reveal variant="scale" delay={75}>
                <HeroHrmsDashboardMockup />
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Comprehensive HRMS Features (8 Structured Modules with Visual Previews) */}
      <section
        id="hrms-features"
        className="scroll-mt-20 py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800"
      >
        <div className="max-w-7xl mx-auto">
          <Reveal className="max-w-3xl mx-auto text-center mb-12 sm:mb-14">
            <Badge className="rounded-full bg-teal-700/10 dark:bg-teal-400/15 text-teal-800 dark:text-teal-300 border border-teal-700/20 px-3.5 py-1 text-xs font-bold uppercase tracking-wider mb-4">
              Core HR Modules
            </Badge>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50 mb-4">
              Everything Your HR Team Needs. All in One Place.
            </h2>
            <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed">
              From employee records to attendance and HR operations, NexaHRMS helps businesses manage
              their workforce with greater visibility and control.
            </p>
          </Reveal>

          <div className="grid md:grid-cols-2 gap-6">
            {HRMS_FEATURE_AREAS.map((area, idx) => {
              const Icon = FEATURE_ICONS[area.id] ?? Users
              return (
                <Reveal key={area.id} variant="up" delay={(idx % 2) * 60}>
                  <Card className="h-full border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4]/75 dark:bg-zinc-950 hover:border-teal-700/70 transition-all duration-300 flex flex-col">
                    <CardContent className="p-6 flex-1 flex flex-col justify-between gap-5">
                      <div className="space-y-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-xl bg-teal-700 text-white flex items-center justify-center shrink-0">
                              <Icon className="w-5 h-5" />
                            </div>
                            <div>
                              <h3 className="text-lg font-bold text-zinc-950 dark:text-white leading-snug">
                                {area.title}
                              </h3>
                              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 mt-1 leading-relaxed">
                                {area.description}
                              </p>
                            </div>
                          </div>
                          <span className="font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-teal-700 dark:text-teal-400 shrink-0">
                            {area.previewBadge}
                          </span>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-zinc-700 dark:text-zinc-300">
                          {area.capabilities.map((cap) => (
                            <div key={cap} className="flex items-start gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
                              <span>{cap}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Compact Visual UI Mini-Preview inside Card */}
                      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 space-y-2">
                        {area.previewRows.map((row) => (
                          <div
                            key={row.label}
                            className="flex items-center justify-between gap-2 text-[11px]"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                                {row.label}
                              </p>
                              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
                                {row.meta}
                              </p>
                            </div>
                            <span className="px-2 py-0.5 rounded-full bg-teal-700/10 text-teal-800 dark:bg-teal-400/15 dark:text-teal-300 text-[10px] font-bold shrink-0">
                              {row.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* 3. Interactive HRMS Dashboard Showcase */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#f6f6f4] dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto">
          <Reveal className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
            <Badge className="rounded-full bg-teal-700/10 dark:bg-teal-400/15 text-teal-800 dark:text-teal-300 border border-teal-700/20 px-3.5 py-1 text-xs font-bold uppercase tracking-wider mb-4">
              Interactive Platform Preview
            </Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 dark:text-white mb-3.5">
              Experience the NexaHRMS Workspace
            </h2>
            <p className="text-base text-zinc-600 dark:text-zinc-300">
              Navigate between Dashboard, Employees, Attendance, Leaves, Payroll, Departments, and
              Reports using the sidebar below. Sample data shown for product demonstration only.
            </p>
          </Reveal>

          <Reveal variant="scale">
            <InteractiveHrmsShowcase />
          </Reveal>
        </div>
      </section>

      {/* 4. Business Benefits Section */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto">
          <Reveal className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-700 dark:text-teal-400 mb-2.5">
              Operational Value
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 dark:text-white">
              Designed to Make HR Operations Easier
            </h2>
          </Reveal>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {HRMS_BENEFITS.map((b, idx) => (
              <Reveal key={b.title} variant="up" delay={(idx % 4) * 50}>
                <Card className="h-full border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4]/80 dark:bg-zinc-950 hover:border-teal-700/60 transition-colors">
                  <CardContent className="p-5 space-y-2">
                    <div className="w-8 h-8 rounded-lg bg-teal-700/10 dark:bg-teal-400/15 text-teal-700 dark:text-teal-300 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-zinc-950 dark:text-white">
                      {b.title}
                    </h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                      {b.detail}
                    </p>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Why NexaHRMS + Who Can Use NexaHRMS */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-[#f6f6f4] dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto space-y-16">
          {/* Why NexaHRMS */}
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <Reveal>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-700 dark:text-teal-400 mb-3">
                  Why NexaHRMS
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 dark:text-white mb-4">
                  A Smarter Way to Manage Your Workforce
                </h2>
                <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  NexaHRMS helps businesses bring everyday HR operations into a more organized digital
                  workflow. Manage employees, track attendance, organize leave requests and simplify HR
                  administration through a centralized platform.
                </p>
              </Reveal>
            </div>

            <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
              {HRMS_WHY_BLOCKS.map((item, idx) => (
                <Reveal key={item.id} variant="up" delay={idx * 60}>
                  <Card className="h-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                    <CardContent className="p-5 space-y-2">
                      <span className="text-[10px] font-mono font-bold text-teal-700 dark:text-teal-400">
                        0{idx + 1}
                      </span>
                      <h3 className="text-base font-bold text-zinc-950 dark:text-white">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                        {item.description}
                      </p>
                    </CardContent>
                  </Card>
                </Reveal>
              ))}
            </div>
          </div>

          {/* Built for Businesses of Different Sizes */}
          <div>
            <Reveal className="text-center max-w-2xl mx-auto mb-10">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-700 dark:text-teal-400 mb-2">
                Team Compatibility
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 dark:text-white">
                Built for Businesses of Different Sizes
              </h2>
            </Reveal>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {HRMS_BUSINESS_SIZES.map((org, idx) => {
                const Icon = ORG_ICONS[idx % ORG_ICONS.length]
                return (
                  <Reveal key={org.name} variant="up" delay={(idx % 4) * 50}>
                    <Card className="h-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                      <CardContent className="p-5 space-y-2.5">
                        <div className="w-9 h-9 rounded-lg bg-teal-700 text-white flex items-center justify-center">
                          <Icon className="w-4 h-4" />
                        </div>
                        <h3 className="text-sm sm:text-base font-bold text-zinc-950 dark:text-white">
                          {org.name}
                        </h3>
                        <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                          {org.detail}
                        </p>
                      </CardContent>
                    </Card>
                  </Reveal>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Product CTA & Demo Section */}
      <section
        id="hrms-demo"
        className="scroll-mt-20 py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white dark:bg-zinc-900"
      >
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <Reveal>
              <Badge className="rounded-full bg-teal-700/10 dark:bg-teal-400/15 text-teal-800 dark:text-teal-300 border border-teal-700/20 px-3.5 py-1 text-xs font-bold uppercase tracking-wider mb-4">
                Get Started with NexaHRMS
              </Badge>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 dark:text-white mb-4">
                Ready to Simplify Your HR Operations?
              </h2>
              <p className="text-base text-zinc-600 dark:text-zinc-300 leading-relaxed mb-6">
                Discover how NexaHRMS can help your business manage employees, attendance, leave and
                HR workflows in one organized platform.
              </p>

              <div className="flex flex-wrap gap-3 mb-6">
                <Button
                  asChild
                  className="rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-6 font-semibold"
                >
                  <a href="#hrms-demo-name">Request a Demo</a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="rounded-xl border-zinc-300 dark:border-zinc-700 px-6 font-semibold"
                >
                  <Link href="/contact">
                    Contact NexaPath Technologies
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Link>
                </Button>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <Reveal variant="up" delay={70}>
              <Card className="border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4]/80 dark:bg-zinc-950 shadow-xl">
                <CardContent className="p-6 sm:p-8">
                  <div className="mb-6">
                    <h3 className="text-xl font-bold text-zinc-950 dark:text-white">
                      Book a NexaHRMS Demo
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                      Submitted directly to our NexaPath Technologies contact desk.
                    </p>
                  </div>
                  <ProductDemoForm
                    productName="NexaHRMS"
                    idPrefix="hrms-demo"
                    businessTypes={HRMS_BUSINESS_TYPES}
                    messagePlaceholder="Tell us about your team size, departments, attendance or leave workflows..."
                  />
                </CardContent>
              </Card>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  )
}
