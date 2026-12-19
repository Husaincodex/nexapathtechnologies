"use client"

import { useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Code2,
  Compass,
  Globe,
  Home,
  Layers,
  Mail,
  Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"

const quickDestinations = [
  {
    href: "/services",
    title: "Our Services",
    description: "AI systems, cloud, apps & web engineering",
    icon: Code2,
    accent: "from-teal-600 to-cyan-500",
  },
  {
    href: "/portfolio",
    title: "Portfolio",
    description: "Live SaaS, automation & digital products",
    icon: Layers,
    accent: "from-brand-900 to-teal-600",
  },
  {
    href: "/about",
    title: "About Us",
    description: "Our engineering craft, mission & leadership",
    icon: Users,
    accent: "from-emerald-600 to-teal-500",
  },
  {
    href: "/careers",
    title: "Careers",
    description: "Remote roles in AI, cloud & product",
    icon: Briefcase,
    accent: "from-cyan-600 to-sky-500",
  },
  {
    href: "/contact",
    title: "Contact Us",
    description: "Scope a new project or talk to our team",
    icon: Mail,
    accent: "from-amber-500 to-orange-500",
  },
  {
    href: "/sitemap",
    title: "Sitemap",
    description: "Browse every page across the website",
    icon: Globe,
    accent: "from-teal-700 to-emerald-600",
  },
] as const

export function NotFoundView() {
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    document.title = "404 — Page Not Found | Nexapath Technologies"
  }, [])

  const handleGoBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back()
    } else {
      router.push("/")
    }
  }

  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center overflow-x-clip bg-[#F4FBFA] dark:bg-[#040E14] pt-28 pb-16 sm:pt-32 sm:pb-24 px-4 sm:px-6 lg:px-8">
      {/* Opaque Atmospheric Layered Background */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/95 via-teal-50/90 to-cyan-100/75 dark:from-[#040E14] dark:via-[#071D26] dark:to-[#0A2935]" />
      <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-60 dark:opacity-50" />

      {/* Ambient Glow Orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 left-[12%] w-72 sm:w-96 h-72 sm:h-96 rounded-full bg-teal-500/20 blur-3xl animate-float-slow" />
        <div className="absolute -bottom-24 right-[10%] w-80 sm:w-[28rem] h-80 sm:h-[28rem] rounded-full bg-cyan-400/20 dark:bg-cyan-500/15 blur-3xl animate-pulse-glow" />
        <div className="hidden md:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[26rem] h-[26rem] rounded-full bg-amber-400/10 blur-3xl animate-float" />
      </div>

      <div className="relative z-10 w-full max-w-5xl mx-auto">
        <div className="rounded-3xl bg-white/95 dark:bg-brand-900/80 backdrop-blur-xl border border-teal-200/85 dark:border-teal-400/25 shadow-2xl shadow-teal-950/10 overflow-hidden">
          {/* Top Accent Ribbon */}
          <div className="h-1.5 w-full bg-gradient-to-r from-brand-900 via-teal-500 to-cyan-400" />

          <div className="p-6 sm:p-10 lg:p-12">
            <div className="text-center max-w-2xl mx-auto">
              {/* Status Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 dark:bg-brand-950/90 border border-teal-200 dark:border-teal-400/30 shadow-sm mb-5 max-w-full">
                <span className="relative flex h-2.5 w-2.5 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500" />
                </span>
                <Compass className="w-3.5 h-3.5 text-teal-600 dark:text-cyan-400 shrink-0" />
                <span className="text-xs font-bold uppercase tracking-widest text-brand-900 dark:text-teal-200 truncate">
                  404 · Page Not Found
                </span>
              </div>

              {/* Stylized 404 Hero Graphic */}
              <div className="relative inline-flex items-center justify-center mb-4 px-8 py-2">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 inset-y-2 rounded-full border border-teal-300/40 dark:border-cyan-400/20 bg-gradient-to-r from-teal-500/5 via-cyan-400/10 to-teal-500/5"
                />
                <span
                  aria-hidden="true"
                  className="relative pointer-events-none select-none font-display text-[6rem] sm:text-[8.25rem] lg:text-[9.25rem] font-extrabold leading-none tracking-tighter bg-gradient-to-r from-brand-950 via-teal-700 to-cyan-500 dark:from-white dark:via-teal-300 dark:to-cyan-400 bg-clip-text text-transparent drop-shadow-sm"
                >
                  404
                </span>
              </div>

              {/* Diagnostic Attempted Path Strip */}
              {pathname && (
                <div className="mx-auto mb-6 max-w-lg rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-brand-950/90 px-3.5 py-2 flex items-center justify-center gap-2 text-xs font-mono text-slate-700 dark:text-slate-200 overflow-hidden shadow-xs">
                  <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 dark:bg-amber-500/25 dark:text-amber-300 font-bold shrink-0">
                    NOT FOUND
                  </span>
                  <span className="truncate">{pathname}</span>
                </div>
              )}

              <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-brand-950 dark:text-white mb-3">
                This page could not be found.
              </h1>

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-8">
                The link may be outdated or the route was moved. Head back home or jump straight to one of our main sections below.
              </p>

              {/* Primary CTA Group */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 mb-10">
                <Button
                  asChild
                  size="lg"
                  className="card-shine rounded-full bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 hover:from-brand-950 hover:via-teal-800 hover:to-cyan-700 text-white font-semibold px-7 shadow-lg shadow-teal-600/25"
                >
                  <Link href="/">
                    <Home className="w-4 h-4 mr-2" />
                    Back to Home
                  </Link>
                </Button>

                <Button
                  type="button"
                  size="lg"
                  variant="outline"
                  onClick={handleGoBack}
                  className="rounded-full border-slate-300 dark:border-white/20 bg-white dark:bg-brand-950/75 text-brand-950 dark:text-white hover:bg-teal-50 dark:hover:bg-white/10 font-semibold px-6"
                >
                  <ArrowLeft className="w-4 h-4 mr-2 text-teal-700 dark:text-cyan-400" />
                  Go Back
                </Button>

                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="rounded-full border-slate-300 dark:border-white/20 bg-white dark:bg-brand-950/75 text-brand-950 dark:text-white hover:bg-teal-50 dark:hover:bg-white/10 font-semibold px-6"
                >
                  <Link href="/portfolio">
                    <Layers className="w-4 h-4 mr-2 text-teal-700 dark:text-cyan-400" />
                    View Portfolio
                  </Link>
                </Button>
              </div>
            </div>

            {/* Quick Navigation Cards */}
            <div className="border-t border-slate-200 dark:border-white/10 pt-8">
              <p className="text-xs font-bold uppercase tracking-widest text-center text-teal-700 dark:text-cyan-400 mb-5">
                Explore Nexapath
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {quickDestinations.map((item) => {
                  const Icon = item.icon
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="group flex items-start gap-3.5 rounded-2xl border border-slate-200 dark:border-white/15 bg-slate-50/70 dark:bg-brand-950/65 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white dark:hover:bg-brand-950/90 hover:border-teal-400/70 hover:shadow-lg hover:shadow-teal-600/10"
                    >
                      <div
                        className={`w-10 h-10 rounded-xl bg-gradient-to-br ${item.accent} flex items-center justify-center shrink-0 shadow-sm`}
                      >
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-brand-950 dark:text-white group-hover:text-teal-700 dark:group-hover:text-cyan-300 transition-colors">
                            {item.title}
                          </span>
                          <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-teal-600 dark:group-hover:text-cyan-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                          {item.description}
                        </p>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
