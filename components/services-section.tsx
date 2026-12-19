"use client"

import Link from "next/link"
import {
  ArrowRight,
  Brain,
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
import { mergeSiteSectionsConfig, type ServiceIcon } from "@/lib/site-sections"
import { useCmsData } from "@/lib/use-cms"
import { Reveal } from "@/components/reveal"
import { cn } from "@/lib/utils"

const serviceIconStyles: Record<
  ServiceIcon,
  { icon: LucideIcon; gradient: string; glow: string; dot: string }
> = {
  brain: {
    icon: Brain,
    gradient: "from-teal-600 to-cyan-500",
    glow: "group-hover:shadow-cyan-500/15",
    dot: "bg-cyan-500 dark:bg-cyan-400",
  },
  code: {
    icon: Code2,
    gradient: "from-brand-900 to-teal-600",
    glow: "group-hover:shadow-teal-600/15",
    dot: "bg-teal-600 dark:bg-teal-400",
  },
  smartphone: {
    icon: Smartphone,
    gradient: "from-emerald-600 to-teal-500",
    glow: "group-hover:shadow-emerald-500/15",
    dot: "bg-emerald-500 dark:bg-emerald-400",
  },
  cloud: {
    icon: Cloud,
    gradient: "from-cyan-500 to-sky-600",
    glow: "group-hover:shadow-cyan-500/15",
    dot: "bg-cyan-500 dark:bg-sky-300",
  },
  globe: {
    icon: Globe,
    gradient: "from-teal-600 to-emerald-600",
    glow: "group-hover:shadow-teal-500/15",
    dot: "bg-teal-500 dark:bg-teal-400",
  },
  cart: {
    icon: ShoppingCart,
    gradient: "from-amber-500 to-orange-500",
    glow: "group-hover:shadow-amber-500/15",
    dot: "bg-amber-500 dark:bg-amber-400",
  },
  sparkles: {
    icon: Sparkles,
    gradient: "from-teal-600 to-cyan-500",
    glow: "group-hover:shadow-cyan-500/15",
    dot: "bg-teal-500 dark:bg-cyan-400",
  },
  layers: {
    icon: Layers,
    gradient: "from-brand-900 to-cyan-600",
    glow: "group-hover:shadow-teal-600/15",
    dot: "bg-teal-600 dark:bg-cyan-400",
  },
}

export function ServicesSection() {
  const { data } = useCmsData()
  const servicesCfg = mergeSiteSectionsConfig(data.siteSections).services

  if (servicesCfg.showSection === false || servicesCfg.items.length === 0) {
    return null
  }

  return (
    <section className="relative py-24 px-4 sm:px-6 lg:px-8 overflow-hidden bg-gradient-to-b from-teal-50/70 via-white to-slate-50 dark:from-[#040E14] dark:via-[#071B24] dark:to-[#040E14] border-y border-teal-100/80 dark:border-teal-400/10">
      {/* Ambient lighting & grid */}
      <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-40 dark:opacity-30" />
      <div className="pointer-events-none absolute -top-32 right-0 w-[32rem] h-[32rem] rounded-full bg-teal-400/15 dark:bg-teal-600/20 blur-3xl animate-pulse-glow" />
      <div className="pointer-events-none absolute -bottom-32 left-0 w-[28rem] h-[28rem] rounded-full bg-cyan-400/15 dark:bg-cyan-500/15 blur-3xl animate-float-slow" />

      <div className="relative max-w-7xl mx-auto">
        <Reveal className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-100/80 dark:bg-white/10 border border-teal-200 dark:border-teal-400/25 backdrop-blur-sm mb-4">
            <Sparkles className="w-3.5 h-3.5 text-teal-600 dark:text-cyan-400" />
            <span className="text-xs font-bold uppercase tracking-widest text-teal-700 dark:text-teal-200">
              {servicesCfg.homeSectionBadge}
            </span>
          </div>

          <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
            <span className="bg-gradient-to-r from-brand-950 via-teal-800 to-cyan-600 dark:from-white dark:via-teal-200 dark:to-cyan-400 bg-clip-text text-transparent">
              {servicesCfg.homeSectionTitle}
            </span>
          </h2>
          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
            {servicesCfg.homeSectionSubtitle}
          </p>
        </Reveal>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
          {servicesCfg.items.map((service, idx) => {
            const style = serviceIconStyles[service.icon || "code"] || serviceIconStyles.code
            const Icon = style.icon

            return (
              <Reveal key={service.slug} variant="up" delay={idx * 75}>
                <Card
                  className={cn(
                    "group card-shine relative h-full flex flex-col overflow-hidden bg-white/90 dark:bg-white/[0.06] backdrop-blur-md border border-slate-200/80 dark:border-white/15 hover:border-teal-400/60 dark:hover:border-cyan-400/50 shadow-sm hover:shadow-2xl transition-all duration-300 hover:-translate-y-1.5",
                    style.glow,
                  )}
                >
                  <CardHeader className="p-0">
                    <div className="relative overflow-hidden">
                      <img
                        src={service.image}
                        alt={service.title}
                        className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-brand-950/75 via-brand-950/20 to-transparent dark:from-[#040E14] dark:via-[#040E14]/30" />

                      {service.popular && (
                        <Badge className="absolute top-3.5 right-3.5 bg-gradient-to-r from-teal-600 to-cyan-500 text-white border-0 shadow-lg">
                          Most Requested
                        </Badge>
                      )}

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
                      <CardDescription className="text-slate-600 dark:text-slate-300 mt-2 min-h-[3.75rem] text-sm leading-relaxed">
                        {service.description}
                      </CardDescription>
                    </div>
                  </CardHeader>

                  <CardContent className="pt-0 pb-6 px-6 flex flex-1 flex-col">
                    <ul className="space-y-2 mb-6 flex-1">
                      {service.features.map((feature) => (
                        <li key={feature} className="flex items-center text-sm text-slate-600 dark:text-slate-200">
                          <span className={cn("w-2 h-2 rounded-full mr-3 flex-shrink-0", style.dot)} />
                          {feature}
                        </li>
                      ))}
                    </ul>

                    <Button
                      asChild
                      variant="outline"
                      className="w-full mt-auto bg-teal-50/70 dark:bg-white/10 border-teal-200 dark:border-white/20 text-brand-900 dark:text-white hover:bg-gradient-to-r hover:from-teal-600 hover:to-cyan-500 hover:border-transparent hover:text-white transition-all duration-300 py-5 font-semibold"
                    >
                      <Link href={`/services#${service.slug}`} className="flex items-center justify-center">
                        Learn More
                        <ArrowRight className="ml-2 w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                        <span className="sr-only"> about our {service.title} services</span>
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              </Reveal>
            )
          })}
        </div>

        <Reveal delay={150} className="text-center mt-14">
          <Button
            asChild
            size="lg"
            className="group card-shine bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 hover:from-brand-950 hover:via-teal-800 hover:to-cyan-700 text-white px-8 py-6 font-semibold shadow-lg shadow-teal-600/20 hover:shadow-xl hover:shadow-cyan-500/25 transition-all duration-300 hover:-translate-y-0.5"
          >
            <Link href="/services">
              Explore All Services
              <ArrowRight className="ml-2 w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </Button>
        </Reveal>
      </div>
    </section>
  )
}
