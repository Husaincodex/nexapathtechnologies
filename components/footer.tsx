"use client"

import Link from "next/link"
import { Phone, Mail, MapPin, Clock, ArrowUp, ChevronRight } from "lucide-react"
import { Reveal } from "@/components/reveal"
import { SocialLinksBar } from "@/components/social-links-bar"
import { SystemStatusPill } from "@/components/system-status-pill"
import { FooterWorldWatches } from "@/components/footer-world-watches"
import {
  defaultCtaContactConfig,
  formatTelHref,
  mergeCtaContactConfig,
  sanitizeEmailAddress,
  sanitizeMapUrl,
} from "@/lib/cta-contact"
import { mergeSiteSectionsConfig } from "@/lib/site-sections"
import { useCmsData } from "@/lib/use-cms"

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/careers", label: "Careers" },
  { href: "/contact", label: "Contact" },
]

export function Footer() {
  const { data } = useCmsData()
  const cfg = mergeCtaContactConfig(data.ctaContact)
  const sections = mergeSiteSectionsConfig(data.siteSections)
  const footerCfg = sections.footer
  const serviceLinks = sections.services.items.slice(0, 6).map((s) => ({
    href: `/services#${s.slug}`,
    label: s.title,
  }))
  const cleanEmail = sanitizeEmailAddress(cfg.email)
  const telHref = formatTelHref(cfg.phone)
  const mapHref = sanitizeMapUrl(cfg.addressMapUrl)

  return (
    <footer className="relative overflow-hidden bg-gradient-to-b from-slate-100 via-teal-50/75 to-white text-slate-800 dark:from-brand-950 dark:via-[#061820] dark:to-[#040E14] dark:text-white border-t border-teal-200/70 dark:border-teal-400/15">
      {/* Top gradient hairline */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-teal-500/60 dark:via-cyan-400/60 to-transparent" />

      {/* Subtle backdrop texture & ambient glows */}
      <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-30 dark:opacity-20" />
      <div className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-teal-400/15 dark:bg-teal-600/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-1/4 w-80 h-80 rounded-full bg-cyan-400/15 dark:bg-cyan-500/10 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Company Info */}
          <Reveal className="lg:col-span-4" delay={0}>
            <Link href="/" className="inline-flex items-center space-x-3 mb-6 group">
              <div className="w-11 h-11 rounded-xl overflow-hidden shadow-[0_0_18px_rgba(6,182,212,0.28)] ring-1 ring-cyan-400/35 dark:ring-cyan-400/30 group-hover:scale-105 group-hover:ring-cyan-300 transition-all duration-300">
                <img
                  src="/logo.png"
                  alt="Nexapath Technologies Logo"
                  width={44}
                  height={44}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="flex flex-col leading-tight">
                <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-brand-950 via-teal-700 to-cyan-600 dark:from-white dark:via-teal-200 dark:to-cyan-400 bg-clip-text text-transparent">
                  Nexapath
                </span>
                <span className="text-xs font-semibold uppercase tracking-[0.22em] text-teal-700 dark:text-teal-300/80">
                  Technologies
                </span>
              </span>
            </Link>

            <p className="text-xs font-bold uppercase tracking-widest text-teal-700 dark:text-cyan-400 mb-3">
              {footerCfg.eyebrow}
            </p>
            <p className="text-slate-600 dark:text-slate-300/90 text-sm leading-relaxed mb-6 max-w-sm">
              {footerCfg.tagline}
            </p>

            <SocialLinksBar variant="icon" />
          </Reveal>

          {/* Quick Links */}
          <Reveal className="lg:col-span-2" delay={80}>
            <h3 className="text-sm font-bold uppercase tracking-widest text-teal-700 dark:text-teal-300 mb-5 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-500 dark:bg-cyan-400" />
              Quick Links
            </h3>
            <ul className="space-y-3">
              {quickLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group inline-flex items-center text-sm text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-cyan-300 transition-all duration-200 hover:translate-x-1"
                  >
                    <ChevronRight className="w-3.5 h-3.5 mr-1.5 text-teal-500/60 dark:text-teal-500/60 group-hover:text-teal-600 dark:group-hover:text-cyan-400 transition-colors" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>

          {/* Services */}
          <Reveal className="lg:col-span-2" delay={160}>
            <h3 className="text-sm font-bold uppercase tracking-widest text-teal-700 dark:text-teal-300 mb-5 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-teal-600 dark:bg-teal-400" />
              Services
            </h3>
            <ul className="space-y-3">
              {serviceLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group inline-flex items-center text-sm text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-cyan-300 transition-all duration-200 hover:translate-x-1"
                  >
                    <ChevronRight className="w-3.5 h-3.5 mr-1.5 text-teal-500/60 dark:text-teal-500/60 group-hover:text-teal-600 dark:group-hover:text-cyan-400 transition-colors" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>

          {/* Contact Info */}
          <Reveal className="lg:col-span-4" delay={240}>
            <h3 className="text-sm font-bold uppercase tracking-widest text-teal-700 dark:text-teal-300 mb-5 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500 dark:bg-amber-400" />
              Contact Info
            </h3>
            <div className="space-y-3">
              {mapHref ? (
                <a
                  href={mapHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start space-x-3 rounded-xl bg-white/80 hover:bg-white dark:bg-white/[0.04] dark:hover:bg-white/[0.08] border border-slate-200/80 hover:border-teal-400/60 dark:border-white/10 dark:hover:border-cyan-400/35 p-3 shadow-sm transition-all duration-200"
                >
                  <div className="w-8 h-8 rounded-lg bg-teal-100 dark:bg-teal-500/20 border border-teal-200/80 dark:border-teal-400/20 flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4 text-teal-700 dark:text-cyan-300" />
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {cfg.address || defaultCtaContactConfig.address}
                  </p>
                </a>
              ) : (
                <div className="flex items-start space-x-3 rounded-xl bg-white/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 p-3 shadow-sm">
                  <div className="w-8 h-8 rounded-lg bg-teal-100 dark:bg-teal-500/20 border border-teal-200/80 dark:border-teal-400/20 flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4 text-teal-700 dark:text-cyan-300" />
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {cfg.address || defaultCtaContactConfig.address}
                  </p>
                </div>
              )}

              <a
                href={telHref}
                className="flex items-center space-x-3 rounded-xl bg-white/80 hover:bg-white dark:bg-white/[0.04] dark:hover:bg-white/[0.08] border border-slate-200/80 hover:border-teal-400/60 dark:border-white/10 dark:hover:border-cyan-400/35 p-3 shadow-sm transition-all duration-200"
              >
                <div className="w-8 h-8 rounded-lg bg-teal-100 dark:bg-teal-500/20 border border-teal-200/80 dark:border-teal-400/20 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4 text-teal-700 dark:text-cyan-300" />
                </div>
                <p className="text-sm text-slate-800 dark:text-slate-200 font-medium">{cfg.phone}</p>
              </a>

              <a
                href={`mailto:${cleanEmail}`}
                className="flex items-center space-x-3 rounded-xl bg-white/80 hover:bg-white dark:bg-white/[0.04] dark:hover:bg-white/[0.08] border border-slate-200/80 hover:border-teal-400/60 dark:border-white/10 dark:hover:border-cyan-400/35 p-3 shadow-sm transition-all duration-200"
              >
                <div className="w-8 h-8 rounded-lg bg-teal-100 dark:bg-teal-500/20 border border-teal-200/80 dark:border-teal-400/20 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-teal-700 dark:text-cyan-300" />
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 break-all">{cleanEmail}</p>
              </a>

              <div className="flex items-center space-x-3 rounded-xl bg-white/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 p-3 shadow-sm">
                <div className="w-8 h-8 rounded-lg bg-teal-100 dark:bg-teal-500/20 border border-teal-200/80 dark:border-teal-400/20 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-teal-700 dark:text-cyan-300" />
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {cfg.phoneSubtitle || "24/7 Support"}
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Live Kuwait & India Dual World Watches */}
        <FooterWorldWatches />

        {/* Bottom bar */}
        <div className="border-t border-slate-200/90 dark:border-white/10 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              {footerCfg.copyrightText}
            </p>
            <SystemStatusPill />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6">
            <Link
              href="/privacy"
              className="text-slate-500 dark:text-slate-400 hover:text-teal-700 dark:hover:text-cyan-300 text-sm transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="text-slate-500 dark:text-slate-400 hover:text-teal-700 dark:hover:text-cyan-300 text-sm transition-colors"
            >
              Terms of Service
            </Link>
            <Link
              href="/sitemap"
              className="text-slate-500 dark:text-slate-400 hover:text-teal-700 dark:hover:text-cyan-300 text-sm transition-colors"
            >
              Sitemap
            </Link>
            <a
              href="#"
              aria-label="Back to top"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 dark:bg-white/[0.06] hover:bg-teal-600 dark:hover:bg-white/[0.12] border border-teal-200 dark:border-white/15 hover:border-teal-600 dark:hover:border-cyan-400/40 text-xs font-semibold text-teal-700 dark:text-teal-200 hover:text-white transition-all duration-200 shadow-sm"
            >
              Top
              <ArrowUp className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
