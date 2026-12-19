"use client"

import Link from "next/link"
import {
  ArrowRight,
  Building2,
  CreditCard,
  HeartPulse,
  Rocket,
  ShoppingBag,
  GraduationCap,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Reveal } from "@/components/reveal"
import { cn } from "@/lib/utils"

const industries = [
  {
    icon: Rocket,
    title: "VC-Backed SaaS & Startups",
    description: "Rapid MVP builds, multi-tenant platforms, AI copilots, and scalable cloud foundations.",
    metric: "Fast time-to-market",
    gradient: "from-teal-600 to-cyan-500",
  },
  {
    icon: CreditCard,
    title: "FinTech & Digital Payments",
    description: "High-trust payment flows, automated reconciliation, billing engines, and compliance-first APIs.",
    metric: "Security-first architecture",
    gradient: "from-brand-900 to-teal-600",
  },
  {
    icon: ShoppingBag,
    title: "E-Commerce & Retail",
    description: "High-converting storefronts, custom checkouts, inventory sync, and seller portals.",
    metric: "Conversion optimized",
    gradient: "from-amber-500 to-orange-500",
  },
  {
    icon: HeartPulse,
    title: "Healthcare & Regulated Tech",
    description: "Privacy-aware portals, automated intake workflows, and encrypted cloud deployments.",
    metric: "Audit-ready pipelines",
    gradient: "from-emerald-600 to-teal-500",
  },
  {
    icon: Building2,
    title: "Enterprise & Operations",
    description: "Internal automation, document intelligence, ERP integrations, and legacy modernization.",
    metric: "Hours saved weekly",
    gradient: "from-sky-600 to-cyan-500",
  },
  {
    icon: GraduationCap,
    title: "EdTech & Digital Platforms",
    description: "Interactive learning apps, content management systems, and real-time analytics dashboards.",
    metric: "99.9% cloud uptime",
    gradient: "from-teal-600 to-emerald-600",
  },
]

export function IndustriesSection() {
  return (
    <section
      id="industries"
      className="relative scroll-mt-24 py-24 px-4 sm:px-6 lg:px-8 overflow-hidden bg-white dark:bg-[#06161E] border-t border-teal-100/80 dark:border-teal-400/10"
    >
      <div className="pointer-events-none absolute -top-24 left-1/3 w-96 h-96 rounded-full bg-teal-400/10 dark:bg-teal-500/10 blur-3xl" />

      <div className="relative max-w-7xl mx-auto">
        <Reveal className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 dark:bg-brand-900 border border-teal-200 dark:border-teal-400/25 mb-4">
            <Building2 className="w-3.5 h-3.5 text-teal-600 dark:text-cyan-400" />
            <span className="text-xs font-bold uppercase tracking-widest text-teal-700 dark:text-teal-300">
              Industries We Serve
            </span>
          </div>

          <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
            <span className="bg-gradient-to-r from-brand-950 via-teal-800 to-cyan-600 dark:from-white dark:via-teal-200 dark:to-cyan-400 bg-clip-text text-transparent">
              Built for Teams Like Yours
            </span>
          </h2>
          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
            Domain-aware software, cloud, and AI solutions tailored to how your industry operates.
          </p>
        </Reveal>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {industries.map((item, idx) => (
            <Reveal key={item.title} variant="up" delay={idx * 75}>
              <Card className="group card-shine h-full bg-slate-50/85 dark:bg-brand-900/55 backdrop-blur-md border border-slate-200/80 dark:border-white/10 hover:border-teal-400/60 dark:hover:border-cyan-400/40 shadow-sm hover:shadow-xl hover:shadow-teal-600/10 transition-all duration-300 hover:-translate-y-1.5">
                <CardContent className="p-7 flex flex-col h-full">
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className={cn(
                        "w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3",
                        item.gradient,
                      )}
                    >
                      <item.icon className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-100/80 dark:bg-brand-950 text-teal-700 dark:text-cyan-300 border border-teal-200/70 dark:border-teal-400/20">
                      {item.metric}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-brand-950 dark:text-white mb-2 group-hover:text-teal-700 dark:group-hover:text-cyan-300 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed flex-1">
                    {item.description}
                  </p>

                  <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-white/10">
                    <Link
                      href="/contact"
                      className="inline-flex items-center text-xs font-bold text-teal-700 dark:text-teal-300 hover:text-cyan-600 dark:hover:text-cyan-300 transition-colors"
                    >
                      Discuss your industry use case
                      <ArrowRight className="ml-1.5 w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
