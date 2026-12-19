"use client"

import Link from "next/link"
import {
  ArrowRight,
  Brain,
  CheckCircle,
  Cloud,
  Code2,
  Globe,
  Layers,
  ShoppingCart,
  Smartphone,
  Sparkles,
  type LucideIcon,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Reveal } from "@/components/reveal"
import { TechStackSection } from "@/components/tech-stack-section"
import { mergeSiteSectionsConfig, type ServiceIcon } from "@/lib/site-sections"
import { useCmsData } from "@/lib/use-cms"
import { cn } from "@/lib/utils"

const serviceStyles: Record<ServiceIcon, { icon: LucideIcon; gradient: string }> = {
  brain: { icon: Brain, gradient: "from-teal-600 to-cyan-500" },
  code: { icon: Code2, gradient: "from-brand-900 to-teal-600" },
  smartphone: { icon: Smartphone, gradient: "from-emerald-600 to-teal-500" },
  cloud: { icon: Cloud, gradient: "from-cyan-500 to-sky-600" },
  globe: { icon: Globe, gradient: "from-teal-600 to-emerald-600" },
  cart: { icon: ShoppingCart, gradient: "from-amber-500 to-orange-500" },
  sparkles: { icon: Sparkles, gradient: "from-teal-600 to-cyan-500" },
  layers: { icon: Layers, gradient: "from-brand-900 to-cyan-600" },
}

export function ServicesPageClient() {
  const { data } = useCmsData()
  const sections = mergeSiteSectionsConfig(data.siteSections)
  const servicesCfg = sections.services
  const processCfg = sections.process

  return (
    <div className="min-h-screen pt-16 overflow-x-hidden">
      {/* Hero Banner */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8 overflow-hidden bg-gradient-to-br from-slate-50 via-teal-100/70 to-cyan-100/50 dark:from-brand-950 dark:via-[#071D26] dark:to-[#0A2935]">
        <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-50 dark:opacity-40" />
        <div className="pointer-events-none absolute -top-24 left-1/4 w-80 h-80 rounded-full bg-teal-400/20 dark:bg-teal-500/20 blur-3xl animate-float-slow" />
        <div className="pointer-events-none absolute -bottom-24 right-1/4 w-96 h-96 rounded-full bg-cyan-400/20 dark:bg-cyan-400/15 blur-3xl animate-pulse-glow" />

        <div className="relative max-w-7xl mx-auto text-center">
          <Reveal>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-brand-900/70 border border-teal-200/80 dark:border-teal-400/25 backdrop-blur-md mb-5">
              <Sparkles className="w-3.5 h-3.5 text-teal-600 dark:text-cyan-400" />
              <span className="text-xs font-bold uppercase tracking-widest text-teal-700 dark:text-teal-200">
                {servicesCfg.heroBadge}
              </span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6">
              <span className="bg-gradient-to-r from-brand-950 via-teal-800 to-cyan-600 dark:from-white dark:via-teal-200 dark:to-cyan-400 bg-clip-text text-transparent">
                {servicesCfg.heroTitle}
              </span>
            </h1>

            <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto mb-8 leading-relaxed">
              {servicesCfg.heroSubtitle}
            </p>

            <Button
              asChild
              size="lg"
              className="group card-shine bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 hover:from-brand-950 hover:via-teal-800 hover:to-cyan-700 text-white px-8 py-6 text-base sm:text-lg font-semibold shadow-lg shadow-teal-600/25 transition-all duration-300 hover:-translate-y-0.5"
            >
              <Link href={servicesCfg.heroCtaHref || "/contact?tab=quote"}>
                {servicesCfg.heroCtaLabel}
                <ArrowRight className="ml-2 w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </Button>
          </Reveal>
        </div>
      </section>

      {/* Services Grid */}
      {servicesCfg.items.length > 0 && (
        <section className="relative py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-[#06161E]">
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {servicesCfg.items.map((service, idx) => {
                const style = serviceStyles[service.icon || "code"] || serviceStyles.code
                const Icon = style.icon
                return (
                  <Reveal key={service.slug} variant="up" delay={idx * 75}>
                    <Card
                      id={service.slug}
                      className={cn(
                        "relative group card-shine h-full flex flex-col overflow-hidden scroll-mt-24 backdrop-blur-md transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-teal-600/10",
                        service.popular
                          ? "ring-2 ring-teal-600 dark:ring-cyan-400 bg-gradient-to-b from-teal-50/80 to-white dark:from-brand-900/80 dark:to-brand-950/90 border-teal-200 dark:border-cyan-400/30"
                          : "bg-white/90 dark:bg-brand-900/55 border border-slate-200/80 dark:border-white/10 hover:border-teal-400/60 dark:hover:border-cyan-400/40",
                      )}
                    >
                      {service.popular && (
                        <Badge className="absolute z-10 top-3.5 right-3.5 bg-gradient-to-r from-teal-600 to-cyan-500 text-white border-0 shadow-md">
                          Most Popular
                        </Badge>
                      )}

                      <CardHeader className="p-0">
                        <div className="relative overflow-hidden">
                          <img
                            src={service.image}
                            alt={service.title}
                            className="w-full h-60 object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-brand-950/75 via-brand-950/20 to-transparent" />
                          <div
                            className={cn(
                              "absolute bottom-3.5 left-4 w-11 h-11 rounded-xl bg-gradient-to-br flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110",
                              style.gradient,
                            )}
                          >
                            <Icon className="w-5 h-5 text-white" />
                          </div>
                        </div>
                        <div className="p-6 pb-3">
                          <CardTitle className="text-xl font-bold text-brand-950 dark:text-white group-hover:text-teal-700 dark:group-hover:text-cyan-300 transition-colors">
                            {service.title}
                          </CardTitle>
                          <CardDescription className="text-slate-600 dark:text-slate-300 mt-2 min-h-[3.75rem] leading-relaxed">
                            {service.description}
                          </CardDescription>
                        </div>
                      </CardHeader>

                      <CardContent className="pt-0 pb-6 px-6 flex flex-1 flex-col">
                        <ul className="space-y-2.5 mb-6 flex-1">
                          {service.features.map((feature) => (
                            <li key={feature} className="flex items-center text-sm text-slate-600 dark:text-slate-300">
                              <CheckCircle className="w-4 h-4 text-teal-600 dark:text-cyan-400 mr-3 flex-shrink-0" />
                              {feature}
                            </li>
                          ))}
                        </ul>

                        <Button
                          asChild
                          className={cn(
                            "w-full mt-auto py-5 font-semibold transition-all duration-300",
                            service.popular
                              ? "bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 hover:from-brand-950 hover:via-teal-800 hover:to-cyan-700 text-white shadow-md"
                              : "bg-teal-50/80 dark:bg-white/10 hover:bg-gradient-to-r hover:from-teal-600 hover:to-cyan-500 text-brand-900 dark:text-white hover:text-white border border-teal-200/80 dark:border-white/15 hover:border-transparent",
                          )}
                        >
                          <Link href="/contact" className="flex items-center justify-center">
                            Contact Us
                            <ArrowRight className="ml-2 w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                          </Link>
                        </Button>
                      </CardContent>
                    </Card>
                  </Reveal>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* Software Services Technology Stack with Logos, Tabs & Slider */}
      <TechStackSection />

      {/* Process */}
      {processCfg.showSection !== false && processCfg.steps.length > 0 && (
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-slate-50 to-teal-50/40 dark:from-[#06161E] dark:to-[#040E14] border-t border-teal-100 dark:border-teal-400/10">
          <div className="max-w-7xl mx-auto">
            <Reveal className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4">
                <span className="bg-gradient-to-r from-brand-950 via-teal-800 to-cyan-600 dark:from-white dark:via-teal-200 dark:to-cyan-400 bg-clip-text text-transparent">
                  {processCfg.title}
                </span>
              </h2>
              <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
                From discovery to launch, we keep delivery clear, collaborative, and production-ready
              </p>
            </Reveal>

            <div
              className={cn(
                "grid gap-6",
                processCfg.steps.length <= 2
                  ? "sm:grid-cols-2 max-w-3xl mx-auto"
                  : processCfg.steps.length === 3
                    ? "sm:grid-cols-3"
                    : processCfg.steps.length === 4
                      ? "sm:grid-cols-2 md:grid-cols-4"
                      : "sm:grid-cols-2 lg:grid-cols-5",
              )}
            >
              {processCfg.steps.map((process, idx) => (
                <Reveal key={process.id} variant="up" delay={idx * 85}>
                  <div className="group h-full rounded-2xl bg-white/90 dark:bg-brand-900/60 border border-slate-200/80 dark:border-white/10 hover:border-teal-400/60 dark:hover:border-cyan-400/40 p-6 text-center shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                    <div className="w-14 h-14 bg-gradient-to-br from-teal-600 to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-md transition-transform duration-300 group-hover:scale-110">
                      <span className="text-white font-bold text-lg">{process.number}</span>
                    </div>
                    <h3 className="text-lg font-bold text-brand-950 dark:text-white mb-2">
                      {process.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300">{process.description}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
