"use client"

import Link from "next/link"
import { ArrowRight, Mail, MessageCircle, Phone, Sparkles } from "lucide-react"
import { Reveal } from "@/components/reveal"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  defaultCtaContactConfig,
  formatTelHref,
  sanitizeEmailAddress,
} from "@/lib/cta-contact"
import { useCmsData } from "@/lib/use-cms"
import { cn } from "@/lib/utils"

export function CTASection() {
  const { data } = useCmsData()
  const cfg = data.ctaContact || defaultCtaContactConfig

  if (cfg.showSection === false) {
    return null
  }

  const cleanEmail = sanitizeEmailAddress(cfg.email)
  const telHref = formatTelHref(cfg.phone)
  const visibleCardCount =
    Number(cfg.showCallCard !== false) +
    Number(cfg.showEmailCard !== false) +
    Number(cfg.showChatCard !== false)

  const cardsGridClass =
    visibleCardCount === 1
      ? "grid-cols-1 max-w-md mx-auto"
      : visibleCardCount === 2
        ? "grid-cols-1 sm:grid-cols-2 max-w-3xl mx-auto"
        : "grid-cols-1 sm:grid-cols-3"

  return (
    <section className="py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 bg-white dark:bg-[#040E14]">
      <div className="max-w-7xl mx-auto">
        <Reveal variant="scale">
          <Card className="relative overflow-hidden border border-teal-400/30 dark:border-teal-400/25 shadow-2xl shadow-teal-900/20 dark:shadow-teal-950/30 bg-gradient-to-br from-brand-900 via-teal-800 to-cyan-900 dark:from-brand-950 dark:via-[#082B36] dark:to-teal-800">
            {/* Background decoration */}
            <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-25" />
            <div className="pointer-events-none absolute top-0 right-0 w-[26rem] h-[26rem] bg-cyan-400/20 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3 animate-pulse-glow" />
            <div className="pointer-events-none absolute bottom-0 left-0 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl transform -translate-x-1/3 translate-y-1/3 animate-float-slow" />

            <CardContent className="relative z-10 p-6 sm:p-10 md:p-16 text-center text-white">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm mb-6">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span className="text-xs font-bold uppercase tracking-widest text-teal-100">
                  {cfg.badgeText}
                </span>
              </div>

              <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight mb-6">
                {cfg.headline}
              </h2>
              <p className="text-lg md:text-xl mb-10 max-w-3xl mx-auto text-teal-50/90 leading-relaxed">
                {cfg.description}
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center mb-14">
                <Button
                  asChild
                  size="lg"
                  className="group bg-white text-brand-950 hover:bg-teal-50 px-8 py-6 text-base sm:text-lg font-bold shadow-xl transition-all duration-300 hover:-translate-y-0.5"
                >
                  <a href={telHref} className="flex items-center">
                    <Phone className="mr-2.5 w-5 h-5 text-teal-600 shrink-0" />
                    {cfg.primaryButtonLabel}: {cfg.phone}
                  </a>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="group bg-white/10 border-white/25 text-white hover:bg-white/20 hover:text-white px-8 py-6 text-base sm:text-lg font-semibold backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5"
                >
                  <Link href={cfg.secondaryButtonHref || "/contact"} className="flex items-center">
                    {cfg.secondaryButtonLabel}
                    <ArrowRight className="ml-2 w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </Button>
              </div>

              {visibleCardCount > 0 && (
                <div className={cn("grid gap-4 sm:gap-6 text-center", cardsGridClass)}>
                  {cfg.showCallCard !== false && (
                    <Reveal variant="up" delay={80}>
                      <a
                        href={telHref}
                        className="group card-shine block h-full rounded-2xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/15 hover:border-cyan-400/40 p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1"
                      >
                        <div className="w-14 h-14 bg-gradient-to-br from-teal-500 to-cyan-400 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg transition-transform duration-300 group-hover:scale-110">
                          <Phone className="w-7 h-7 text-white" />
                        </div>
                        <h3 className="text-lg font-bold mb-1">{cfg.phoneTitle}</h3>
                        <p className="text-teal-100 font-medium">{cfg.phone}</p>
                        {cfg.phoneSubtitle && (
                          <p className="text-xs text-teal-200/75 mt-1">{cfg.phoneSubtitle}</p>
                        )}
                      </a>
                    </Reveal>
                  )}

                  {cfg.showEmailCard !== false && (
                    <Reveal variant="up" delay={160}>
                      <a
                        href={`mailto:${cleanEmail}`}
                        className="group card-shine block h-full rounded-2xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/15 hover:border-cyan-400/40 p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1"
                      >
                        <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg transition-transform duration-300 group-hover:scale-110">
                          <Mail className="w-7 h-7 text-white" />
                        </div>
                        <h3 className="text-lg font-bold mb-1">{cfg.emailTitle}</h3>
                        <p className="text-teal-100 font-medium break-all">{cleanEmail}</p>
                        {cfg.emailSubtitle && (
                          <p className="text-xs text-teal-200/75 mt-1">{cfg.emailSubtitle}</p>
                        )}
                      </a>
                    </Reveal>
                  )}

                  {cfg.showChatCard !== false && (
                    <Reveal variant="up" delay={240}>
                      <Link
                        href={cfg.chatHref || "/contact"}
                        className="group card-shine block h-full rounded-2xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/15 hover:border-cyan-400/40 p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1"
                      >
                        <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg transition-transform duration-300 group-hover:scale-110">
                          <MessageCircle className="w-7 h-7 text-white" />
                        </div>
                        <h3 className="text-lg font-bold mb-1">{cfg.chatTitle}</h3>
                        <p className="text-teal-100 font-medium">{cfg.chatValue}</p>
                        {cfg.chatSubtitle && (
                          <p className="text-xs text-teal-200/75 mt-1">{cfg.chatSubtitle}</p>
                        )}
                      </Link>
                    </Reveal>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </Reveal>
      </div>
    </section>
  )
}
