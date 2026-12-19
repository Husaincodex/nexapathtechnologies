"use client"

import { useEffect, useState, type FormEvent } from "react"
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  Cpu,
  ExternalLink,
  Eye,
  EyeOff,
  HelpCircle,
  LayoutGrid,
  ListChecks,
  Menu,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { TechLogo } from "@/components/tech-logos"
import {
  defaultSiteSectionsConfig,
  mergeSiteSectionsConfig,
  TECH_LOGO_OPTIONS,
  type HeroMetricIcon,
  type HeroMetricItem,
  type HeroSlideItem,
  type HeroSlideTheme,
  type ManagedFaqItem,
  type ManagedProcessStep,
  type ManagedServiceItem,
  type ManagedTechItem,
  type ProcessColor,
  type ProcessIcon,
  type ServiceIcon,
  type SiteSectionsConfig,
  type TechCategory,
} from "@/lib/site-sections"
import { cn } from "@/lib/utils"

export type SiteSectionSubTab = "header" | "hero" | "services" | "techStack" | "process" | "faq" | "footer"

type AdminSiteSectionsPanelProps = {
  config: SiteSectionsConfig
  saving: boolean
  canManage: boolean
  activeSubTab?: SiteSectionSubTab
  onSubTabChange?: (tab: SiteSectionSubTab) => void
  onSave: (nextConfig: SiteSectionsConfig) => Promise<void>
}

const SERVICE_IMAGE_PRESETS = [
  { label: "AI Services", value: "/assets/services/service-ai.png" },
  { label: "Mobile Apps", value: "/assets/services/service-mobile.png" },
  { label: "Web Platforms", value: "/assets/services/service-web.png" },
  { label: "E-commerce", value: "/assets/services/service-ecommerce.png" },
  { label: "SaaS Platform", value: "/assets/portfolio/saas_platform.png" },
  { label: "Cloud & Automation", value: "/assets/portfolio/process_automation.png" },
]

function moveArrayItem<T>(list: T[], index: number, delta: -1 | 1): T[] {
  const nextIndex = index + delta
  if (nextIndex < 0 || nextIndex >= list.length) return list
  const copy = [...list]
  const [item] = copy.splice(index, 1)
  copy.splice(nextIndex, 0, item)
  return copy
}

export function AdminSiteSectionsPanel({
  config,
  saving,
  canManage,
  activeSubTab,
  onSubTabChange,
  onSave,
}: AdminSiteSectionsPanelProps) {
  const [form, setForm] = useState<SiteSectionsConfig>(() => mergeSiteSectionsConfig(config))
  const [internalTab, setInternalTab] = useState<SiteSectionSubTab>(activeSubTab || "hero")
  const [techCategoryFilter, setTechCategoryFilter] = useState<TechCategory | "all">("all")
  const [confirmResetAll, setConfirmResetAll] = useState(false)

  useEffect(() => {
    setForm(mergeSiteSectionsConfig(config))
  }, [config])

  useEffect(() => {
    if (activeSubTab) {
      setInternalTab(activeSubTab)
    }
  }, [activeSubTab])

  const currentTab = activeSubTab || internalTab
  const setSubTab = (tab: SiteSectionSubTab) => {
    setInternalTab(tab)
    onSubTabChange?.(tab)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!canManage) return
    setConfirmResetAll(false)

    const cleanSlides: HeroSlideItem[] = form.hero.slides
      .filter((s) => s.title.trim())
      .map((s, idx) => ({
        ...s,
        id: s.id.trim() || `slide-${idx + 1}`,
        tag: s.tag.trim() || s.title.trim(),
        title: s.title.trim(),
        subtitle: s.subtitle.trim() || "Digital Solutions",
        description: s.description.trim() || s.subtitle.trim() || "Custom engineering solutions.",
        cta: s.cta.trim() || "View Our Portfolio",
        href: s.href.trim() || "/portfolio",
      }))

    const cleanMetrics: HeroMetricItem[] = form.hero.metrics
      .filter((m) => m.value.trim() && m.label.trim())
      .map((m, idx) => ({
        ...m,
        id: m.id.trim() || `metric-${idx + 1}`,
        value: m.value.trim(),
        label: m.label.trim(),
      }))

    const cleanServices: ManagedServiceItem[] = form.services.items
      .filter((s) => s.title.trim())
      .map((s, idx) => ({
        ...s,
        slug:
          s.slug
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9-]+/g, "-")
            .replace(/^-|-$/g, "") || `service-${idx + 1}`,
        title: s.title.trim(),
        description: s.description.trim() || "Custom software service.",
        features: s.features.map((f) => f.trim()).filter(Boolean),
        image: s.image.trim() || "/assets/services/service-web.png",
      }))

    const cleanTechs: ManagedTechItem[] = form.techStack.items
      .filter((t) => t.name.trim())
      .map((t, idx) => ({
        ...t,
        id: t.id.trim() || `tech-${idx + 1}`,
        logoId: t.logoId.trim() || "custom",
        name: t.name.trim(),
        tag: t.tag.trim() || "Technology",
        detail: t.detail.trim() || t.name.trim(),
      }))

    const cleanSteps: ManagedProcessStep[] = form.process.steps
      .filter((st) => st.title.trim())
      .map((st, idx) => ({
        ...st,
        id: st.id.trim() || `step-${idx + 1}`,
        number: st.number.trim() || String(idx + 1).padStart(2, "0"),
        title: st.title.trim(),
        description: st.description.trim() || st.title.trim(),
      }))

    const cleanFaqs: ManagedFaqItem[] = form.faq.items
      .filter((f) => f.q.trim() && f.a.trim())
      .map((f, idx) => ({
        ...f,
        id: f.id.trim() || `faq-${idx + 1}`,
        q: f.q.trim(),
        a: f.a.trim(),
      }))

    await onSave({
      header: {
        ...form.header,
        homeLabel: form.header.homeLabel.trim() || defaultSiteSectionsConfig.header.homeLabel,
        aboutLabel: form.header.aboutLabel.trim() || defaultSiteSectionsConfig.header.aboutLabel,
        servicesLabel:
          form.header.servicesLabel.trim() || defaultSiteSectionsConfig.header.servicesLabel,
        productsLabel:
          form.header.productsLabel.trim() || defaultSiteSectionsConfig.header.productsLabel,
        portfolioLabel:
          form.header.portfolioLabel.trim() || defaultSiteSectionsConfig.header.portfolioLabel,
        careersLabel:
          form.header.careersLabel.trim() || defaultSiteSectionsConfig.header.careersLabel,
        contactLabel:
          form.header.contactLabel.trim() || defaultSiteSectionsConfig.header.contactLabel,
      },
      hero: {
        ...form.hero,
        badgeText: form.hero.badgeText.trim() || defaultSiteSectionsConfig.hero.badgeText,
        slides: cleanSlides.length > 0 ? cleanSlides : defaultSiteSectionsConfig.hero.slides,
        secondaryCtaLabel:
          form.hero.secondaryCtaLabel.trim() || defaultSiteSectionsConfig.hero.secondaryCtaLabel,
        secondaryCtaHref: form.hero.secondaryCtaHref.trim() || "/contact",
        productsPillLabel:
          form.hero.productsPillLabel.trim() || defaultSiteSectionsConfig.hero.productsPillLabel,
        productsPillBadge: form.hero.productsPillBadge.trim(),
        metrics: cleanMetrics,
      },
      services: {
        ...form.services,
        heroBadge: form.services.heroBadge.trim() || defaultSiteSectionsConfig.services.heroBadge,
        heroTitle: form.services.heroTitle.trim() || defaultSiteSectionsConfig.services.heroTitle,
        heroSubtitle:
          form.services.heroSubtitle.trim() || defaultSiteSectionsConfig.services.heroSubtitle,
        heroCtaLabel:
          form.services.heroCtaLabel.trim() || defaultSiteSectionsConfig.services.heroCtaLabel,
        heroCtaHref: form.services.heroCtaHref.trim() || "/contact?tab=quote",
        homeSectionBadge:
          form.services.homeSectionBadge.trim() ||
          defaultSiteSectionsConfig.services.homeSectionBadge,
        homeSectionTitle:
          form.services.homeSectionTitle.trim() ||
          defaultSiteSectionsConfig.services.homeSectionTitle,
        homeSectionSubtitle:
          form.services.homeSectionSubtitle.trim() ||
          defaultSiteSectionsConfig.services.homeSectionSubtitle,
        items: cleanServices,
      },
      techStack: {
        ...form.techStack,
        badgeText: form.techStack.badgeText.trim() || defaultSiteSectionsConfig.techStack.badgeText,
        title: form.techStack.title.trim() || defaultSiteSectionsConfig.techStack.title,
        subtitle: form.techStack.subtitle.trim(),
        items: cleanTechs,
      },
      process: {
        ...form.process,
        badgeText: form.process.badgeText.trim() || defaultSiteSectionsConfig.process.badgeText,
        title: form.process.title.trim() || defaultSiteSectionsConfig.process.title,
        steps: cleanSteps,
      },
      faq: {
        ...form.faq,
        badgeText: form.faq.badgeText.trim() || defaultSiteSectionsConfig.faq.badgeText,
        title: form.faq.title.trim() || defaultSiteSectionsConfig.faq.title,
        subtitle: form.faq.subtitle.trim(),
        items: cleanFaqs,
      },
      footer: {
        eyebrow: form.footer.eyebrow.trim() || defaultSiteSectionsConfig.footer.eyebrow,
        tagline: form.footer.tagline.trim() || defaultSiteSectionsConfig.footer.tagline,
        copyrightText:
          form.footer.copyrightText.trim() || defaultSiteSectionsConfig.footer.copyrightText,
      },
    })
  }

  const visibleHeaderCount = [
    form.header.showHome,
    form.header.showAbout,
    form.header.showServices,
    form.header.showProducts,
    form.header.showPortfolio,
    form.header.showCareers,
    form.header.showContactButton,
  ].filter(Boolean).length

  const subTabs: Array<{
    id: SiteSectionSubTab
    label: string
    count?: number
    icon: typeof Sparkles
  }> = [
    { id: "header", label: "Header Menu", count: visibleHeaderCount, icon: Menu },
    { id: "hero", label: "Hero Banner", count: form.hero.slides.length, icon: Sparkles },
    { id: "services", label: "Services", count: form.services.items.length, icon: Briefcase },
    { id: "techStack", label: "Tech Stack", count: form.techStack.items.length, icon: Cpu },
    { id: "process", label: "Process Steps", count: form.process.steps.length, icon: ListChecks },
    { id: "faq", label: "FAQ Accordion", count: form.faq.items.length, icon: HelpCircle },
    { id: "footer", label: "Footer Copy", icon: LayoutGrid },
  ]

  const filteredTechEntries = form.techStack.items
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => techCategoryFilter === "all" || item.category === techCategoryFilter)

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card className="bg-white/95 dark:bg-brand-900/60 border border-teal-200/80 dark:border-white/10 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-xl font-bold text-brand-950 dark:text-white flex items-center gap-2">
                <LayoutGrid className="w-5 h-5 text-teal-600 dark:text-cyan-400" />
                Dynamic Website Sections Manager
              </CardTitle>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Manage your Hero Slides &amp; Metrics, Services Catalog, Technology Stack, Development Process, FAQs, and Footer Copy live.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild type="button" size="sm" variant="outline" className="rounded-full text-xs h-8">
                <a href="/" target="_blank" rel="noopener noreferrer">
                  View Homepage
                  <ExternalLink className="w-3 h-3 ml-1.5" />
                </a>
              </Button>
              <Button asChild type="button" size="sm" variant="outline" className="rounded-full text-xs h-8">
                <a href="/services" target="_blank" rel="noopener noreferrer">
                  View /services
                  <ExternalLink className="w-3 h-3 ml-1.5" />
                </a>
              </Button>
            </div>
          </div>

          {/* Sub-tab Strip */}
          <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100 dark:border-white/10">
            {subTabs.map((tab) => {
              const Icon = tab.icon
              const active = currentTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSubTab(tab.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all",
                    active
                      ? "bg-gradient-to-r from-[#14b8a6] to-[#0284c7] text-white border-transparent shadow-sm"
                      : "bg-slate-50 dark:bg-brand-950/60 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-teal-400",
                  )}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                  {typeof tab.count === "number" && (
                    <span
                      className={cn(
                        "px-1.5 py-0.5 rounded-full text-[10px]",
                        active ? "bg-white/20 text-white" : "bg-teal-100 dark:bg-white/10 text-teal-700 dark:text-cyan-300",
                      )}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </CardHeader>
      </Card>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* ==================== 0. HEADER NAVBAR MENU ==================== */}
        {currentTab === "header" && (
          <div className="space-y-5">
            <Card className="bg-white/95 dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
              <CardHeader className="pb-3 flex flex-wrap flex-row items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base font-bold text-brand-950 dark:text-white flex items-center gap-2">
                    <Menu className="w-4 h-4 text-teal-600 dark:text-cyan-400" />
                    Header Navigation Tabs (Hide / Show)
                  </CardTitle>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Show, hide, or rename links in the public desktop header navbar and mobile menu drawer.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={!canManage || saving}
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        header: {
                          ...f.header,
                          showHome: true,
                          showAbout: true,
                          showServices: true,
                          showProducts: true,
                          showPortfolio: true,
                          showCareers: true,
                          showContactButton: true,
                          showNexaPos: true,
                          showNexaHrms: true,
                          showExploreProductsPopup: true,
                        },
                      }))
                    }
                    className="rounded-full text-xs h-8"
                  >
                    Show All Tabs
                  </Button>
                  {canManage && (
                    <Button
                      type="submit"
                      size="sm"
                      disabled={saving}
                      className="rounded-full bg-gradient-to-r from-[#14b8a6] to-[#0284c7] text-white font-semibold h-8 px-4 text-xs"
                    >
                      <Save className="w-3.5 h-3.5 mr-1.5" />
                      {saving ? "Saving..." : "Save Header Menu"}
                    </Button>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-5">
                {/* Live Header Preview Bar */}
                <div className="rounded-xl border border-teal-200/70 dark:border-white/10 bg-slate-50/90 dark:bg-brand-950/60 p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                    Live Header Preview
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-full border border-slate-200 dark:border-white/15 bg-white dark:bg-brand-900/70 px-4 py-2 shadow-sm">
                    <span className="text-xs font-extrabold text-teal-700 dark:text-cyan-300">
                      Nexapath
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(
                        [
                          { label: form.header.homeLabel || "Home", visible: form.header.showHome },
                          { label: form.header.aboutLabel || "About", visible: form.header.showAbout },
                          { label: form.header.servicesLabel || "Services", visible: form.header.showServices },
                          { label: form.header.productsLabel || "Products", visible: form.header.showProducts },
                          { label: form.header.portfolioLabel || "Portfolio", visible: form.header.showPortfolio },
                          { label: form.header.careersLabel || "Careers", visible: form.header.showCareers },
                        ] as const
                      ).map((tab, i) => (
                        <span
                          key={i}
                          className={cn(
                            "px-2.5 py-1 rounded-full text-xs font-semibold transition-all",
                            tab.visible
                              ? "bg-teal-50 text-teal-800 dark:bg-teal-500/15 dark:text-teal-200"
                              : "bg-slate-100 text-slate-400 line-through opacity-60 dark:bg-white/5 dark:text-slate-500",
                          )}
                        >
                          {tab.label}
                        </span>
                      ))}
                    </div>
                    <span
                      className={cn(
                        "px-3 py-1 rounded-full text-xs font-semibold",
                        form.header.showContactButton
                          ? "bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 text-white"
                          : "bg-slate-100 text-slate-400 line-through opacity-60 dark:bg-white/5 dark:text-slate-500",
                      )}
                    >
                      {form.header.contactLabel || "Contact"}
                    </span>
                  </div>
                </div>

                {/* Top-level Navbar Tabs */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {(
                    [
                      { key: "showHome", labelKey: "homeLabel", title: "Home", route: "/" },
                      { key: "showAbout", labelKey: "aboutLabel", title: "About", route: "/about" },
                      { key: "showServices", labelKey: "servicesLabel", title: "Services", route: "/services" },
                      { key: "showProducts", labelKey: "productsLabel", title: "Products", route: "/products" },
                      { key: "showPortfolio", labelKey: "portfolioLabel", title: "Portfolio", route: "/portfolio" },
                      { key: "showCareers", labelKey: "careersLabel", title: "Careers", route: "/careers" },
                      { key: "showContactButton", labelKey: "contactLabel", title: "Contact Button", route: "/contact" },
                    ] as const
                  ).map((item) => {
                    const isVisible = form.header[item.key] !== false
                    const labelValue = form.header[item.labelKey]
                    return (
                      <div
                        key={item.key}
                        className={cn(
                          "rounded-xl border p-4 space-y-3 transition-all",
                          isVisible
                            ? "border-teal-200/80 dark:border-teal-500/25 bg-white dark:bg-brand-950/40"
                            : "border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-brand-950/20 opacity-85",
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                              {item.title}
                            </p>
                            <p className="text-[11px] font-mono text-slate-400">{item.route}</p>
                          </div>

                          <button
                            type="button"
                            disabled={!canManage || saving}
                            onClick={() =>
                              setForm((f) => ({
                                ...f,
                                header: {
                                  ...f.header,
                                  [item.key]: !isVisible,
                                },
                              }))
                            }
                            aria-pressed={isVisible}
                            className={cn(
                              "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition-colors shrink-0",
                              isVisible
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-500/30"
                                : "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-500/30",
                            )}
                          >
                            {isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                            {isVisible ? "Shown" : "Hidden"}
                          </button>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                            Tab Label
                          </label>
                          <Input
                            required
                            maxLength={30}
                            disabled={!canManage || saving}
                            value={labelValue}
                            onChange={(e) =>
                              setForm((f) => ({
                                ...f,
                                header: {
                                  ...f.header,
                                  [item.labelKey]: e.target.value,
                                },
                              }))
                            }
                            placeholder={item.title}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Products Dropdown Sub-items */}
                <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-brand-950/35 p-4 space-y-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-cyan-300">
                      Products Dropdown &amp; Quick Demo Items
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Control individual links inside the Products dropdown and mobile drawer when the Products tab is shown.
                    </p>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-3">
                    {(
                      [
                        { key: "showNexaPos", title: "NexaPOS", detail: "/products link in dropdown" },
                        { key: "showNexaHrms", title: "NexaHRMS", detail: "/products/nexahrms link" },
                        { key: "showExploreProductsPopup", title: "Explore Our Products", detail: "Quick Demo popup button" },
                      ] as const
                    ).map((sub) => {
                      const active = form.header[sub.key] !== false
                      return (
                        <div
                          key={sub.key}
                          className="rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-brand-900/50 p-3 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-800 dark:text-white truncate">
                              {sub.title}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate">{sub.detail}</p>
                          </div>
                          <button
                            type="button"
                            disabled={!canManage || saving}
                            onClick={() =>
                              setForm((f) => ({
                                ...f,
                                header: {
                                  ...f.header,
                                  [sub.key]: !active,
                                },
                              }))
                            }
                            aria-pressed={active}
                            className={cn(
                              "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border shrink-0 transition-colors",
                              active
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-500/30"
                                : "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-500/30",
                            )}
                          >
                            {active ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                            {active ? "Shown" : "Hidden"}
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* ==================== 1. HERO BANNER ==================== */}
        {currentTab === "hero" && (
          <div className="space-y-5">
            <Card className="bg-white/95 dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-base font-bold text-brand-950 dark:text-white">
                  Hero Banner Settings &amp; Buttons
                </CardTitle>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.hero.showSection}
                    disabled={!canManage || saving}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, hero: { ...f.hero, showSection: e.target.checked } }))
                    }
                    className="rounded accent-teal-600"
                  />
                  Show Hero on Homepage
                </label>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      Top Pill Tagline *
                    </label>
                    <Input
                      required
                      disabled={!canManage || saving}
                      value={form.hero.badgeText}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, hero: { ...f.hero, badgeText: e.target.value } }))
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      2nd Button Text *
                    </label>
                    <Input
                      required
                      disabled={!canManage || saving}
                      value={form.hero.secondaryCtaLabel}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          hero: { ...f.hero, secondaryCtaLabel: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      2nd Button Link *
                    </label>
                    <Input
                      required
                      disabled={!canManage || saving}
                      value={form.hero.secondaryCtaHref}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          hero: { ...f.hero, secondaryCtaHref: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/75 dark:bg-brand-950/40 p-3.5 grid sm:grid-cols-3 gap-3 items-end">
                  <div className="flex items-center gap-2 pb-2">
                    <input
                      id="hero-products-pill"
                      type="checkbox"
                      disabled={!canManage || saving}
                      checked={form.hero.showProductsPill}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          hero: { ...f.hero, showProductsPill: e.target.checked },
                        }))
                      }
                      className="rounded accent-teal-600"
                    />
                    <label htmlFor="hero-products-pill" className="text-xs font-semibold cursor-pointer">
                      Show Product Popup Pill
                    </label>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      Popup Pill Label
                    </label>
                    <Input
                      disabled={!canManage || saving}
                      value={form.hero.productsPillLabel}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          hero: { ...f.hero, productsPillLabel: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      Popup Pill Badge
                    </label>
                    <Input
                      disabled={!canManage || saving}
                      value={form.hero.productsPillBadge}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          hero: { ...f.hero, productsPillBadge: e.target.value },
                        }))
                      }
                      placeholder="NexaPOS"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Rotating Hero Slides */}
            <Card className="bg-white/95 dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-base font-bold text-brand-950 dark:text-white">
                  Hero Rotating Slides ({form.hero.slides.length})
                </CardTitle>
                {canManage && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        hero: {
                          ...f.hero,
                          slides: [
                            ...f.hero.slides,
                            {
                              id: `slide-${Date.now()}`,
                              tag: "New Solution",
                              title: "New Capability",
                              subtitle: "Scalable Engineering & Cloud",
                              description:
                                "Describe how this capability helps modern businesses ship faster.",
                              cta: "View Our Portfolio",
                              href: "/portfolio",
                              theme: "teal-cyan",
                            },
                          ],
                        },
                      }))
                    }
                    className="rounded-full text-xs gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Slide
                  </Button>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                {form.hero.slides.map((slide, idx) => (
                  <div
                    key={slide.id}
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/75 dark:bg-brand-950/40 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="outline" className="font-mono text-[11px]">
                        Slide #{idx + 1} · {slide.tag}
                      </Badge>
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={idx === 0 || !canManage}
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              hero: {
                                ...f.hero,
                                slides: moveArrayItem(f.hero.slides, idx, -1),
                              },
                            }))
                          }
                          className="h-7 w-7"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={idx === form.hero.slides.length - 1 || !canManage}
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              hero: {
                                ...f.hero,
                                slides: moveArrayItem(f.hero.slides, idx, 1),
                              },
                            }))
                          }
                          className="h-7 w-7"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={form.hero.slides.length <= 1 || !canManage}
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              hero: {
                                ...f.hero,
                                slides: f.hero.slides.filter((_, i) => i !== idx),
                              },
                            }))
                          }
                          className="h-7 w-7 text-rose-600 hover:text-rose-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                          Pill Tag *
                        </label>
                        <Input
                          required
                          disabled={!canManage || saving}
                          value={slide.tag}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              hero: {
                                ...f.hero,
                                slides: f.hero.slides.map((s, i) =>
                                  i === idx ? { ...s, tag: e.target.value } : s,
                                ),
                              },
                            }))
                          }
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                          Headline Title *
                        </label>
                        <Input
                          required
                          disabled={!canManage || saving}
                          value={slide.title}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              hero: {
                                ...f.hero,
                                slides: f.hero.slides.map((s, i) =>
                                  i === idx ? { ...s, title: e.target.value } : s,
                                ),
                              },
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                          Gradient Theme
                        </label>
                        <select
                          disabled={!canManage || saving}
                          value={slide.theme}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              hero: {
                                ...f.hero,
                                slides: f.hero.slides.map((s, i) =>
                                  i === idx
                                    ? { ...s, theme: e.target.value as HeroSlideTheme }
                                    : s,
                                ),
                              },
                            }))
                          }
                          className="w-full h-10 rounded-md border border-input bg-background px-3 text-xs"
                        >
                          <option value="teal-cyan">Teal &amp; Cyan</option>
                          <option value="cyan-emerald">Cyan &amp; Emerald</option>
                          <option value="emerald-teal">Emerald &amp; Teal</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-3">
                      <Input
                        required
                        disabled={!canManage || saving}
                        value={slide.subtitle}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            hero: {
                              ...f.hero,
                              slides: f.hero.slides.map((s, i) =>
                                i === idx ? { ...s, subtitle: e.target.value } : s,
                              ),
                            },
                          }))
                        }
                        placeholder="Subtitle"
                      />
                      <Input
                        required
                        disabled={!canManage || saving}
                        value={slide.cta}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            hero: {
                              ...f.hero,
                              slides: f.hero.slides.map((s, i) =>
                                i === idx ? { ...s, cta: e.target.value } : s,
                              ),
                            },
                          }))
                        }
                        placeholder="Primary Button Label"
                      />
                      <Input
                        required
                        disabled={!canManage || saving}
                        value={slide.href}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            hero: {
                              ...f.hero,
                              slides: f.hero.slides.map((s, i) =>
                                i === idx ? { ...s, href: e.target.value } : s,
                              ),
                            },
                          }))
                        }
                        placeholder="/portfolio"
                      />
                    </div>

                    <Textarea
                      required
                      rows={2}
                      disabled={!canManage || saving}
                      value={slide.description}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          hero: {
                            ...f.hero,
                            slides: f.hero.slides.map((s, i) =>
                              i === idx ? { ...s, description: e.target.value } : s,
                            ),
                          },
                        }))
                      }
                      placeholder="Slide description..."
                    />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Hero Metrics Bar */}
            <Card className="bg-white/95 dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-base font-bold text-brand-950 dark:text-white">
                  Hero Metrics Strip ({form.hero.metrics.length})
                </CardTitle>
                {canManage && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        hero: {
                          ...f.hero,
                          metrics: [
                            ...f.hero.metrics,
                            {
                              id: `metric-${Date.now()}`,
                              value: "99.9%",
                              label: "Uptime SLA",
                              icon: "shield",
                            },
                          ],
                        },
                      }))
                    }
                    className="rounded-full text-xs gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Stat
                  </Button>
                )}
              </CardHeader>
              <CardContent className="space-y-2.5">
                {form.hero.metrics.map((m, idx) => (
                  <div
                    key={m.id}
                    className="grid sm:grid-cols-12 gap-2.5 items-center rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/75 dark:bg-brand-950/40 p-3"
                  >
                    <Input
                      required
                      disabled={!canManage || saving}
                      value={m.value}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          hero: {
                            ...f.hero,
                            metrics: f.hero.metrics.map((x, i) =>
                              i === idx ? { ...x, value: e.target.value } : x,
                            ),
                          },
                        }))
                      }
                      placeholder="9+"
                      className="sm:col-span-3"
                    />
                    <Input
                      required
                      disabled={!canManage || saving}
                      value={m.label}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          hero: {
                            ...f.hero,
                            metrics: f.hero.metrics.map((x, i) =>
                              i === idx ? { ...x, label: e.target.value } : x,
                            ),
                          },
                        }))
                      }
                      placeholder="Years Experience"
                      className="sm:col-span-5"
                    />
                    <select
                      disabled={!canManage || saving}
                      value={m.icon}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          hero: {
                            ...f.hero,
                            metrics: f.hero.metrics.map((x, i) =>
                              i === idx ? { ...x, icon: e.target.value as HeroMetricIcon } : x,
                            ),
                          },
                        }))
                      }
                      className="sm:col-span-3 h-10 rounded-md border border-input bg-background px-2.5 text-xs"
                    >
                      <option value="award">Award</option>
                      <option value="users">Users</option>
                      <option value="clock">Clock</option>
                      <option value="rocket">Rocket</option>
                      <option value="shield">Shield</option>
                      <option value="sparkles">Sparkles</option>
                    </select>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      disabled={!canManage}
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          hero: {
                            ...f.hero,
                            metrics: f.hero.metrics.filter((_, i) => i !== idx),
                          },
                        }))
                      }
                      className="sm:col-span-1 text-rose-600 hover:text-rose-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}

        {/* ==================== 2. SERVICES CATALOG ==================== */}
        {currentTab === "services" && (
          <div className="space-y-5">
            <Card className="bg-white/95 dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-base font-bold text-brand-950 dark:text-white">
                  Services Headings (/services &amp; Homepage)
                </CardTitle>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.services.showSection}
                    disabled={!canManage || saving}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        services: { ...f.services, showSection: e.target.checked },
                      }))
                    }
                    className="rounded accent-teal-600"
                  />
                  Show Services Block
                </label>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid sm:grid-cols-2 gap-3">
                  <Input
                    required
                    disabled={!canManage || saving}
                    value={form.services.heroBadge}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        services: { ...f.services, heroBadge: e.target.value },
                      }))
                    }
                    placeholder="/services Badge"
                  />
                  <Input
                    required
                    disabled={!canManage || saving}
                    value={form.services.heroTitle}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        services: { ...f.services, heroTitle: e.target.value },
                      }))
                    }
                    placeholder="/services Heading"
                  />
                </div>
                <Textarea
                  required
                  rows={2}
                  disabled={!canManage || saving}
                  value={form.services.heroSubtitle}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      services: { ...f.services, heroSubtitle: e.target.value },
                    }))
                  }
                  placeholder="/services Hero Subtitle"
                />
                <div className="grid sm:grid-cols-2 gap-3">
                  <Input
                    required
                    disabled={!canManage || saving}
                    value={form.services.heroCtaLabel}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        services: { ...f.services, heroCtaLabel: e.target.value },
                      }))
                    }
                    placeholder="CTA Label"
                  />
                  <Input
                    required
                    disabled={!canManage || saving}
                    value={form.services.heroCtaHref}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        services: { ...f.services, heroCtaHref: e.target.value },
                      }))
                    }
                    placeholder="/contact?tab=quote"
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/95 dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-base font-bold text-brand-950 dark:text-white">
                  Managed Services ({form.services.items.length})
                </CardTitle>
                {canManage && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        services: {
                          ...f.services,
                          items: [
                            ...f.services.items,
                            {
                              slug: `service-${Date.now()}`,
                              title: "New Engineering Service",
                              description: "Tailored engineering delivered cleanly from concept to cloud.",
                              features: ["Architecture & design", "Scalable APIs", "24/7 support"],
                              image: "/assets/services/service-web.png",
                              popular: false,
                              icon: "sparkles",
                            },
                          ],
                        },
                      }))
                    }
                    className="rounded-full text-xs gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Service
                  </Button>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                {form.services.items.map((svc, idx) => (
                  <div
                    key={`${svc.slug}-${idx}`}
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/75 dark:bg-brand-950/40 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="font-mono text-[11px]">
                          #{idx + 1} · {svc.slug}
                        </Badge>
                        <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            disabled={!canManage || saving}
                            checked={svc.popular}
                            onChange={(e) =>
                              setForm((f) => ({
                                ...f,
                                services: {
                                  ...f.services,
                                  items: f.services.items.map((x, i) =>
                                    i === idx ? { ...x, popular: e.target.checked } : x,
                                  ),
                                },
                              }))
                            }
                            className="rounded accent-teal-600"
                          />
                          Most Popular
                        </label>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={idx === 0 || !canManage}
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              services: {
                                ...f.services,
                                items: moveArrayItem(f.services.items, idx, -1),
                              },
                            }))
                          }
                          className="h-7 w-7"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={idx === form.services.items.length - 1 || !canManage}
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              services: {
                                ...f.services,
                                items: moveArrayItem(f.services.items, idx, 1),
                              },
                            }))
                          }
                          className="h-7 w-7"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={!canManage}
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              services: {
                                ...f.services,
                                items: f.services.items.filter((_, i) => i !== idx),
                              },
                            }))
                          }
                          className="h-7 w-7 text-rose-600 hover:text-rose-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-3">
                      <Input
                        required
                        disabled={!canManage || saving}
                        value={svc.title}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            services: {
                              ...f.services,
                              items: f.services.items.map((x, i) =>
                                i === idx ? { ...x, title: e.target.value } : x,
                              ),
                            },
                          }))
                        }
                        placeholder="Service Title"
                      />
                      <Input
                        required
                        disabled={!canManage || saving}
                        value={svc.slug}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            services: {
                              ...f.services,
                              items: f.services.items.map((x, i) =>
                                i === idx ? { ...x, slug: e.target.value } : x,
                              ),
                            },
                          }))
                        }
                        placeholder="slug-id"
                        className="font-mono text-xs"
                      />
                      <select
                        disabled={!canManage || saving}
                        value={svc.icon}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            services: {
                              ...f.services,
                              items: f.services.items.map((x, i) =>
                                i === idx ? { ...x, icon: e.target.value as ServiceIcon } : x,
                              ),
                            },
                          }))
                        }
                        className="h-10 rounded-md border border-input bg-background px-3 text-xs"
                      >
                        <option value="brain">AI / Brain</option>
                        <option value="code">Code / Software</option>
                        <option value="smartphone">Mobile App</option>
                        <option value="cloud">Cloud / DevOps</option>
                        <option value="globe">Web / Globe</option>
                        <option value="cart">E-commerce</option>
                        <option value="sparkles">Sparkles</option>
                        <option value="layers">Layers</option>
                      </select>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <Input
                        required
                        disabled={!canManage || saving}
                        value={svc.image}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            services: {
                              ...f.services,
                              items: f.services.items.map((x, i) =>
                                i === idx ? { ...x, image: e.target.value } : x,
                              ),
                            },
                          }))
                        }
                        placeholder="/assets/services/service-ai.png"
                      />
                      <select
                        disabled={!canManage || saving}
                        value=""
                        onChange={(e) => {
                          if (!e.target.value) return
                          setForm((f) => ({
                            ...f,
                            services: {
                              ...f.services,
                              items: f.services.items.map((x, i) =>
                                i === idx ? { ...x, image: e.target.value } : x,
                              ),
                            },
                          }))
                        }}
                        className="h-10 rounded-md border border-input bg-background px-3 text-xs"
                      >
                        <option value="">Choose built-in service image...</option>
                        {SERVICE_IMAGE_PRESETS.map((p) => (
                          <option key={p.value} value={p.value}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <Textarea
                      required
                      rows={2}
                      disabled={!canManage || saving}
                      value={svc.description}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          services: {
                            ...f.services,
                            items: f.services.items.map((x, i) =>
                              i === idx ? { ...x, description: e.target.value } : x,
                            ),
                          },
                        }))
                      }
                      placeholder="Service summary..."
                    />

                    <div>
                      <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                        Features Checklist (One Per Line)
                      </label>
                      <Textarea
                        rows={3}
                        disabled={!canManage || saving}
                        value={svc.features.join("\n")}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            services: {
                              ...f.services,
                              items: f.services.items.map((x, i) =>
                                i === idx
                                  ? { ...x, features: e.target.value.split(/\r?\n/) }
                                  : x,
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}

        {/* ==================== 3. TECH STACK ==================== */}
        {currentTab === "techStack" && (
          <div className="space-y-5">
            <Card className="bg-white/95 dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
              <CardHeader className="pb-3 flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-base font-bold text-brand-950 dark:text-white">
                  Tech Stack Section Controls
                </CardTitle>
                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.techStack.showSection}
                      disabled={!canManage || saving}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          techStack: { ...f.techStack, showSection: e.target.checked },
                        }))
                      }
                      className="rounded accent-teal-600"
                    />
                    Visible on Site
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.techStack.showSlider}
                      disabled={!canManage || saving}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          techStack: { ...f.techStack, showSlider: e.target.checked },
                        }))
                      }
                      className="rounded accent-teal-600"
                    />
                    Interactive Slider
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.techStack.showMarquee}
                      disabled={!canManage || saving}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          techStack: { ...f.techStack, showMarquee: e.target.checked },
                        }))
                      }
                      className="rounded accent-teal-600"
                    />
                    Logo Marquee
                  </label>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid sm:grid-cols-2 gap-3">
                  <Input
                    required
                    disabled={!canManage || saving}
                    value={form.techStack.badgeText}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        techStack: { ...f.techStack, badgeText: e.target.value },
                      }))
                    }
                    placeholder="Section Badge"
                  />
                  <Input
                    required
                    disabled={!canManage || saving}
                    value={form.techStack.title}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        techStack: { ...f.techStack, title: e.target.value },
                      }))
                    }
                    placeholder="Section Title"
                  />
                </div>
                <Input
                  disabled={!canManage || saving}
                  value={form.techStack.subtitle}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      techStack: { ...f.techStack, subtitle: e.target.value },
                    }))
                  }
                  placeholder="Section Subtitle"
                />
              </CardContent>
            </Card>

            <Card className="bg-white/95 dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
              <CardHeader className="pb-3 flex flex-wrap items-center justify-between gap-3">
                <CardTitle className="text-base font-bold text-brand-950 dark:text-white">
                  Technology Cards ({filteredTechEntries.length})
                </CardTitle>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={techCategoryFilter}
                    onChange={(e) => setTechCategoryFilter(e.target.value as TechCategory | "all")}
                    className="h-8 rounded-full border border-input bg-background px-3 text-xs font-medium"
                  >
                    <option value="all">All Categories</option>
                    <option value="frontend">Frontend</option>
                    <option value="backend">Backend</option>
                    <option value="cloud">Cloud &amp; DevOps</option>
                    <option value="database">Database</option>
                    <option value="ai">AI &amp; ML</option>
                    <option value="mobile">Mobile Apps</option>
                  </select>
                  {canManage && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          techStack: {
                            ...f.techStack,
                            items: [
                              {
                                id: `tech-${Date.now()}`,
                                logoId: "custom",
                                name: "New Technology",
                                category:
                                  techCategoryFilter === "all" ? "backend" : techCategoryFilter,
                                tag: "Production",
                                detail: "Fast, scalable engineering tool.",
                              },
                              ...f.techStack.items,
                            ],
                          },
                        }))
                      }
                      className="rounded-full text-xs gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Tech
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
                {filteredTechEntries.map(({ item, idx }) => (
                  <div
                    key={item.id}
                    className="grid sm:grid-cols-12 gap-2.5 items-center rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/75 dark:bg-brand-950/40 p-3"
                  >
                    <div className="sm:col-span-3 flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-white dark:bg-brand-950 border border-slate-200 dark:border-white/10 flex items-center justify-center shrink-0">
                        <TechLogo id={item.logoId || item.id} className="w-5 h-5" />
                      </div>
                      <Input
                        required
                        disabled={!canManage || saving}
                        value={item.name}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            techStack: {
                              ...f.techStack,
                              items: f.techStack.items.map((t, i) =>
                                i === idx ? { ...t, name: e.target.value } : t,
                              ),
                            },
                          }))
                        }
                        placeholder="Name"
                        className="h-9 text-xs"
                      />
                    </div>
                    <select
                      disabled={!canManage || saving}
                      value={item.category}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          techStack: {
                            ...f.techStack,
                            items: f.techStack.items.map((t, i) =>
                              i === idx ? { ...t, category: e.target.value as TechCategory } : t,
                            ),
                          },
                        }))
                      }
                      className="sm:col-span-2 h-9 rounded-md border border-input bg-background px-2 text-xs"
                    >
                      <option value="frontend">Frontend</option>
                      <option value="backend">Backend</option>
                      <option value="cloud">Cloud</option>
                      <option value="database">Database</option>
                      <option value="ai">AI &amp; ML</option>
                      <option value="mobile">Mobile</option>
                    </select>
                    <select
                      disabled={!canManage || saving}
                      value={item.logoId}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          techStack: {
                            ...f.techStack,
                            items: f.techStack.items.map((t, i) =>
                              i === idx ? { ...t, logoId: e.target.value } : t,
                            ),
                          },
                        }))
                      }
                      className="sm:col-span-2 h-9 rounded-md border border-input bg-background px-2 text-xs"
                    >
                      {TECH_LOGO_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <Input
                      required
                      disabled={!canManage || saving}
                      value={item.tag}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          techStack: {
                            ...f.techStack,
                            items: f.techStack.items.map((t, i) =>
                              i === idx ? { ...t, tag: e.target.value } : t,
                            ),
                          },
                        }))
                      }
                      placeholder="Tag"
                      className="sm:col-span-2 h-9 text-xs"
                    />
                    <Input
                      required
                      disabled={!canManage || saving}
                      value={item.detail}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          techStack: {
                            ...f.techStack,
                            items: f.techStack.items.map((t, i) =>
                              i === idx ? { ...t, detail: e.target.value } : t,
                            ),
                          },
                        }))
                      }
                      placeholder="Short detail"
                      className="sm:col-span-2 h-9 text-xs"
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      disabled={!canManage}
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          techStack: {
                            ...f.techStack,
                            items: f.techStack.items.filter((_, i) => i !== idx),
                          },
                        }))
                      }
                      className="sm:col-span-1 h-9 text-rose-600 hover:text-rose-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}

        {/* ==================== 4. PROCESS STEPS ==================== */}
        {currentTab === "process" && (
          <Card className="bg-white/95 dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
            <CardHeader className="pb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base font-bold text-brand-950 dark:text-white">
                  Development Process Section
                </CardTitle>
              </div>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.process.showSection}
                    disabled={!canManage || saving}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        process: { ...f.process, showSection: e.target.checked },
                      }))
                    }
                    className="rounded accent-teal-600"
                  />
                  Show Section
                </label>
                {canManage && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        process: {
                          ...f.process,
                          steps: [
                            ...f.process.steps,
                            {
                              id: `step-${Date.now()}`,
                              number: String(f.process.steps.length + 1).padStart(2, "0"),
                              title: "New Phase",
                              description: "Key deliverable for this stage.",
                              icon: "rocket",
                              color: "teal",
                            },
                          ],
                        },
                      }))
                    }
                    className="rounded-full text-xs gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Step
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <Input
                  required
                  disabled={!canManage || saving}
                  value={form.process.badgeText}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      process: { ...f.process, badgeText: e.target.value },
                    }))
                  }
                  placeholder="How We Work"
                />
                <Input
                  required
                  disabled={!canManage || saving}
                  value={form.process.title}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      process: { ...f.process, title: e.target.value },
                    }))
                  }
                  placeholder="Our Development Process"
                />
              </div>

              <div className="space-y-3">
                {form.process.steps.map((step, idx) => (
                  <div
                    key={step.id}
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/75 dark:bg-brand-950/40 p-3.5 space-y-2.5"
                  >
                    <div className="grid sm:grid-cols-12 gap-2.5 items-center">
                      <Input
                        required
                        disabled={!canManage || saving}
                        value={step.number}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            process: {
                              ...f.process,
                              steps: f.process.steps.map((s, i) =>
                                i === idx ? { ...s, number: e.target.value } : s,
                              ),
                            },
                          }))
                        }
                        placeholder="01"
                        className="sm:col-span-2 font-mono text-xs"
                      />
                      <Input
                        required
                        disabled={!canManage || saving}
                        value={step.title}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            process: {
                              ...f.process,
                              steps: f.process.steps.map((s, i) =>
                                i === idx ? { ...s, title: e.target.value } : s,
                              ),
                            },
                          }))
                        }
                        placeholder="Step Title"
                        className="sm:col-span-4"
                      />
                      <select
                        disabled={!canManage || saving}
                        value={step.icon}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            process: {
                              ...f.process,
                              steps: f.process.steps.map((s, i) =>
                                i === idx ? { ...s, icon: e.target.value as ProcessIcon } : s,
                              ),
                            },
                          }))
                        }
                        className="sm:col-span-2 h-10 rounded-md border border-input bg-background px-2 text-xs"
                      >
                        <option value="compass">Compass</option>
                        <option value="map">Plan Map</option>
                        <option value="code">Code</option>
                        <option value="rocket">Rocket</option>
                        <option value="trending">Scale</option>
                      </select>
                      <select
                        disabled={!canManage || saving}
                        value={step.color}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            process: {
                              ...f.process,
                              steps: f.process.steps.map((s, i) =>
                                i === idx ? { ...s, color: e.target.value as ProcessColor } : s,
                              ),
                            },
                          }))
                        }
                        className="sm:col-span-2 h-10 rounded-md border border-input bg-background px-2 text-xs"
                      >
                        <option value="teal">Teal</option>
                        <option value="brand">Marine</option>
                        <option value="emerald">Emerald</option>
                        <option value="sky">Sky</option>
                        <option value="amber">Amber</option>
                      </select>
                      <div className="sm:col-span-2 flex justify-end gap-1">
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={idx === 0 || !canManage}
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              process: {
                                ...f.process,
                                steps: moveArrayItem(f.process.steps, idx, -1),
                              },
                            }))
                          }
                          className="h-8 w-8"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={idx === form.process.steps.length - 1 || !canManage}
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              process: {
                                ...f.process,
                                steps: moveArrayItem(f.process.steps, idx, 1),
                              },
                            }))
                          }
                          className="h-8 w-8"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={!canManage}
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              process: {
                                ...f.process,
                                steps: f.process.steps.filter((_, i) => i !== idx),
                              },
                            }))
                          }
                          className="h-8 w-8 text-rose-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                    <Input
                      required
                      disabled={!canManage || saving}
                      value={step.description}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          process: {
                            ...f.process,
                            steps: f.process.steps.map((s, i) =>
                              i === idx ? { ...s, description: e.target.value } : s,
                            ),
                          },
                        }))
                      }
                      placeholder="Step description"
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* ==================== 5. FAQ ACCORDION ==================== */}
        {currentTab === "faq" && (
          <Card className="bg-white/95 dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
            <CardHeader className="pb-3 flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-base font-bold text-brand-950 dark:text-white">
                FAQ Accordion &amp; SEO Schema ({form.faq.items.length})
              </CardTitle>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.faq.showSection}
                    disabled={!canManage || saving}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        faq: { ...f.faq, showSection: e.target.checked },
                      }))
                    }
                    className="rounded accent-teal-600"
                  />
                  Show FAQ Section
                </label>
                {canManage && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        faq: {
                          ...f.faq,
                          items: [
                            ...f.faq.items,
                            {
                              id: `faq-${Date.now()}`,
                              q: "New frequently asked question?",
                              a: "Clear, helpful answer displayed on the homepage and schema.org JSON-LD.",
                            },
                          ],
                        },
                      }))
                    }
                    className="rounded-full text-xs gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Question
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-3 gap-3">
                <Input
                  required
                  disabled={!canManage || saving}
                  value={form.faq.badgeText}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, faq: { ...f.faq, badgeText: e.target.value } }))
                  }
                  placeholder="FAQ"
                />
                <Input
                  required
                  disabled={!canManage || saving}
                  value={form.faq.title}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, faq: { ...f.faq, title: e.target.value } }))
                  }
                  placeholder="Frequently Asked Questions"
                />
                <Input
                  disabled={!canManage || saving}
                  value={form.faq.subtitle}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, faq: { ...f.faq, subtitle: e.target.value } }))
                  }
                  placeholder="Quick answers before you get in touch."
                />
              </div>

              <div className="space-y-3">
                {form.faq.items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/75 dark:bg-brand-950/40 p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="outline" className="text-[11px] font-mono">
                        Q#{idx + 1}
                      </Badge>
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={idx === 0 || !canManage}
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              faq: { ...f.faq, items: moveArrayItem(f.faq.items, idx, -1) },
                            }))
                          }
                          className="h-7 w-7"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={idx === form.faq.items.length - 1 || !canManage}
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              faq: { ...f.faq, items: moveArrayItem(f.faq.items, idx, 1) },
                            }))
                          }
                          className="h-7 w-7"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={!canManage}
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              faq: {
                                ...f.faq,
                                items: f.faq.items.filter((_, i) => i !== idx),
                              },
                            }))
                          }
                          className="h-7 w-7 text-rose-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                    <Input
                      required
                      disabled={!canManage || saving}
                      value={item.q}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          faq: {
                            ...f.faq,
                            items: f.faq.items.map((x, i) =>
                              i === idx ? { ...x, q: e.target.value } : x,
                            ),
                          },
                        }))
                      }
                      placeholder="Question"
                    />
                    <Textarea
                      required
                      rows={2}
                      disabled={!canManage || saving}
                      value={item.a}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          faq: {
                            ...f.faq,
                            items: f.faq.items.map((x, i) =>
                              i === idx ? { ...x, a: e.target.value } : x,
                            ),
                          },
                        }))
                      }
                      placeholder="Answer"
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* ==================== 6. FOOTER COPY ==================== */}
        {currentTab === "footer" && (
          <Card className="bg-white/95 dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold text-brand-950 dark:text-white">
                Footer Brand Tagline &amp; Copyright
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                  Eyebrow Tagline *
                </label>
                <Input
                  required
                  disabled={!canManage || saving}
                  value={form.footer.eyebrow}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      footer: { ...f.footer, eyebrow: e.target.value },
                    }))
                  }
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                  Footer About Summary *
                </label>
                <Textarea
                  required
                  rows={3}
                  disabled={!canManage || saving}
                  value={form.footer.tagline}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      footer: { ...f.footer, tagline: e.target.value },
                    }))
                  }
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                  Copyright Notice *
                </label>
                <Input
                  required
                  disabled={!canManage || saving}
                  value={form.footer.copyrightText}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      footer: { ...f.footer, copyrightText: e.target.value },
                    }))
                  }
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Global Save / Reset Toolbar */}
        {canManage && (
          <Card className="bg-white/95 dark:bg-brand-900/60 border border-teal-200/80 dark:border-white/10 shadow-sm">
            <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-gradient-to-r from-[#14b8a6] to-[#0284c7] text-white font-semibold px-6"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {saving ? "Saving Sections..." : "Save All Site Sections"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={saving}
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      [currentTab]: defaultSiteSectionsConfig[currentTab],
                    }))
                  }
                  className="rounded-full text-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                  Reset Current Tab
                </Button>
              </div>

              {!confirmResetAll ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={saving}
                  onClick={() => setConfirmResetAll(true)}
                  className="rounded-full text-xs text-slate-600 dark:text-slate-300"
                >
                  Reset All to Defaults
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-rose-600 dark:text-rose-400 font-semibold">
                    Reset all sections?
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    disabled={saving}
                    onClick={() => {
                      setConfirmResetAll(false)
                      setForm(defaultSiteSectionsConfig)
                      void onSave(defaultSiteSectionsConfig)
                    }}
                  >
                    Confirm Reset
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setConfirmResetAll(false)}
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </form>
    </div>
  )
}
