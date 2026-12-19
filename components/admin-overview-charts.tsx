"use client"

import { useEffect, useState, type FormEvent } from "react"
import { Activity, ArrowRight, Bot, Briefcase, Cpu, HelpCircle, Layers, Mail, Menu, MessageSquareQuote, Phone, Save, Server, Share2, Shield, Sparkles, TrendingUp, Users } from "lucide-react"
import type { CmsData } from "@/lib/cms-types"
import type { AdminAccessLog, AdminChangeLog } from "@/lib/admin-users-types"
import type { SystemStatusConfig } from "@/lib/system-status"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

type OverviewTabTarget =
  | "siteSections"
  | "projects"
  | "jobs"
  | "team"
  | "testimonials"
  | "aiChat"
  | "socialLinks"
  | "ctaContact"
  | "smtp"
  | "inquiries"
  | "productInquiries"
  | "users"

type AdminOverviewPanelProps = {
  cms: CmsData
  accessLogs: AdminAccessLog[]
  changeLogs: AdminChangeLog[]
  inquiriesCount?: number
  unreadInquiriesCount?: number
  productInquiriesCount?: number
  newProductInquiriesCount?: number
  smtpActiveSource?: "admin" | "env" | "none"
  onNavigateTab: (tab: OverviewTabTarget, subSection?: "header" | "hero" | "services" | "techStack" | "process" | "faq" | "footer") => void
  canManageStatus: boolean
  savingStatus: boolean
  onSaveSystemStatus: (nextStatus: SystemStatusConfig) => Promise<void>
}

export function AdminOverviewPanel({
  cms,
  accessLogs,
  changeLogs,
  inquiriesCount = 0,
  unreadInquiriesCount = 0,
  productInquiriesCount = 0,
  newProductInquiriesCount = 0,
  smtpActiveSource,
  onNavigateTab,
  canManageStatus,
  savingStatus,
  onSaveSystemStatus,
}: AdminOverviewPanelProps) {
  const aiProjects = cms.projects.filter((p) => p.category === "AI & Automation").length
  const webProjects = cms.projects.filter((p) => p.category === "Web").length
  const featuredProjects = cms.projects.filter((p) => p.featured).length
  const totalCmsItems = cms.projects.length + cms.jobs.length + cms.teamMembers.length + cms.testimonials.length
  const aiEnabled = cms.aiChat?.enabled ?? true
  const currentStatus = cms.systemStatus || { mode: "operational" as const, label: "99.98% SLA Uptime", showOnSite: true }

  const [statusMode, setStatusMode] = useState<SystemStatusConfig["mode"]>(currentStatus.mode)
  const [statusLabel, setStatusLabel] = useState(currentStatus.label)
  const [showStatusOnSite, setShowStatusOnSite] = useState(currentStatus.showOnSite)

  useEffect(() => {
    setStatusMode(currentStatus.mode)
    setStatusLabel(currentStatus.label)
    setShowStatusOnSite(currentStatus.showOnSite)
  }, [currentStatus.mode, currentStatus.label, currentStatus.showOnSite])

  const applyPresetStatus = async (mode: SystemStatusConfig["mode"], label: string) => {
    setStatusMode(mode)
    setStatusLabel(label)
    await onSaveSystemStatus({ mode, label, showOnSite: showStatusOnSite })
  }

  const handleStatusFormSubmit = async (e: FormEvent) => {
    e.preventDefault()
    await onSaveSystemStatus({
      mode: statusMode,
      label: statusLabel.trim() || "99.98% SLA Uptime",
      showOnSite: showStatusOnSite,
    })
  }

  // Donut distribution across the 3 primary content pillars
  const safeTotal = Math.max(1, totalCmsItems)
  const portfolioPct = Math.round((cms.projects.length / safeTotal) * 100)
  const teamJobsPct = Math.round(((cms.jobs.length + cms.teamMembers.length) / safeTotal) * 100)
  const reviewsPct = Math.max(0, 100 - portfolioPct - teamJobsPct)

  const circumference = 2 * Math.PI * 52
  const seg1Len = (portfolioPct / 100) * circumference
  const seg2Len = (teamJobsPct / 100) * circumference
  const seg3Len = Math.max(0, circumference - seg1Len - seg2Len)

  // Grouped bars built from real CMS & team metrics
  const groups = [
    {
      label: "AI",
      bars: [
        { v: aiProjects, color: "from-[#2dd4bf] to-[#0d9488]" },
        { v: cms.aiChat?.quickPrompts.length || 5, color: "from-[#fcd34d] to-[#f97316]" },
        { v: featuredProjects, color: "from-[#7dd3fc] to-[#0284c7]" },
      ],
    },
    {
      label: "WEB",
      bars: [
        { v: webProjects, color: "from-[#2dd4bf] to-[#0d9488]" },
        { v: cms.projects.length, color: "from-[#fcd34d] to-[#f97316]" },
        { v: cms.testimonials.length, color: "from-[#7dd3fc] to-[#0284c7]" },
      ],
    },
    {
      label: "JOBS",
      bars: [
        { v: cms.jobs.length, color: "from-[#2dd4bf] to-[#0d9488]" },
        { v: cms.jobs.filter((j) => j.type === "Full-time").length, color: "from-[#fcd34d] to-[#f97316]" },
        { v: cms.jobs.filter((j) => j.type === "Internship").length, color: "from-[#7dd3fc] to-[#0284c7]" },
      ],
    },
    {
      label: "TEAM",
      bars: [
        { v: cms.teamMembers.length, color: "from-[#2dd4bf] to-[#0d9488]" },
        { v: (cms.worldClocks || []).filter((c) => c.enabled).length, color: "from-[#fcd34d] to-[#f97316]" },
        { v: (cms.socialLinks || []).filter((s) => s.enabled).length, color: "from-[#7dd3fc] to-[#0284c7]" },
      ],
    },
    {
      label: "REVIEWS",
      bars: [
        { v: cms.testimonials.length, color: "from-[#2dd4bf] to-[#0d9488]" },
        { v: cms.testimonials.filter((t) => t.rating === 5).length, color: "from-[#fcd34d] to-[#f97316]" },
        { v: totalCmsItems, color: "from-[#7dd3fc] to-[#0284c7]" },
      ],
    },
    {
      label: "AUDIT",
      bars: [
        { v: Math.min(15, accessLogs.length), color: "from-[#2dd4bf] to-[#0d9488]" },
        { v: Math.min(15, changeLogs.length), color: "from-[#fcd34d] to-[#f97316]" },
        { v: Math.min(15, totalCmsItems), color: "from-[#7dd3fc] to-[#0284c7]" },
      ],
    },
  ]
  const maxBar = Math.max(1, ...groups.flatMap((g) => g.bars.map((b) => b.v)))

  return (
    <div className="space-y-6">
      {/* Row 1: 3 Gradient KPI Cards (Ocean Teal / Sky / Amber Style) */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
        <button
          type="button"
          onClick={() => onNavigateTab("projects")}
          className="group relative overflow-hidden rounded-xl p-5 sm:p-6 text-left text-white bg-gradient-to-r from-[#fbbf24] to-[#f97316] shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 min-w-0"
        >
          <span className="pointer-events-none absolute -top-8 -right-8 w-32 h-32 rounded-full bg-white/20" />
          <span className="pointer-events-none absolute -bottom-12 right-6 w-36 h-36 rounded-full bg-white/15" />
          <div className="relative flex items-start justify-between gap-3">
            <span className="text-sm font-medium text-white/95">Portfolio Projects</span>
            <TrendingUp className="w-5 h-5 text-white/90 shrink-0" />
          </div>
          <div className="relative mt-3 text-2xl sm:text-[26px] xl:text-3xl font-bold tracking-tight">
            {cms.projects.length} Live
          </div>
          <p className="relative mt-4 sm:mt-5 text-xs font-medium text-white/95 flex items-center gap-1">
            {featuredProjects} featured · {aiProjects} AI &amp; {webProjects} Web
            <ArrowRight className="w-3.5 h-3.5 opacity-80 group-hover:translate-x-0.5 transition-transform shrink-0" />
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab("jobs")}
          className="group relative overflow-hidden rounded-xl p-5 sm:p-6 text-left text-white bg-gradient-to-r from-[#90caf9] via-[#4ea9f5] to-[#047edf] shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 min-w-0"
        >
          <span className="pointer-events-none absolute -top-8 -right-8 w-32 h-32 rounded-full bg-white/20" />
          <span className="pointer-events-none absolute -bottom-12 right-6 w-36 h-36 rounded-full bg-white/15" />
          <div className="relative flex items-start justify-between gap-3">
            <span className="text-sm font-medium text-white/95">Careers &amp; Team</span>
            <Briefcase className="w-5 h-5 text-white/90 shrink-0" />
          </div>
          <div className="relative mt-3 text-2xl sm:text-[26px] xl:text-3xl font-bold tracking-tight">
            {cms.jobs.length} Roles · {cms.teamMembers.length} Team
          </div>
          <p className="relative mt-4 sm:mt-5 text-xs font-medium text-white/95 flex items-center gap-1">
            Click to manage open positions &amp; leadership
            <ArrowRight className="w-3.5 h-3.5 opacity-80 group-hover:translate-x-0.5 transition-transform shrink-0" />
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab("aiChat")}
          className="group relative overflow-hidden rounded-xl p-5 sm:p-6 text-left text-white bg-gradient-to-r from-[#84d9d2] to-[#07cdae] shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 sm:col-span-2 xl:col-span-1 min-w-0"
        >
          <span className="pointer-events-none absolute -top-8 -right-8 w-32 h-32 rounded-full bg-white/20" />
          <span className="pointer-events-none absolute -bottom-12 right-6 w-36 h-36 rounded-full bg-white/15" />
          <div className="relative flex items-start justify-between gap-3">
            <span className="text-sm font-medium text-white/95">AI Chat &amp; Reviews</span>
            <Bot className="w-5 h-5 text-white/90 shrink-0" />
          </div>
          <div className="relative mt-3 text-2xl sm:text-[26px] xl:text-3xl font-bold tracking-tight">
            {aiEnabled ? "AI Online" : "AI Offline"}
          </div>
          <p className="relative mt-4 sm:mt-5 text-xs font-medium text-white/95 flex items-center gap-1">
            {cms.testimonials.length} client reviews · {currentStatus.label}
            <ArrowRight className="w-3.5 h-3.5 opacity-80 group-hover:translate-x-0.5 transition-transform shrink-0" />
          </p>
        </button>
      </div>

      {/* Row 2: Grouped Statistics Chart + Content Distribution Donut Chart */}
      <div className="grid lg:grid-cols-12 gap-4 sm:gap-6">
        {/* Left: Content & Platform Statistics */}
        <div className="lg:col-span-7 min-w-0 rounded-xl bg-white dark:bg-brand-900/60 border border-slate-200/70 dark:border-white/10 p-4 sm:p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5 sm:mb-6">
            <h3 className="text-base font-bold text-slate-800 dark:text-white">
              Site Content &amp; Operations Statistics
            </h3>
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs text-slate-500 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0d9488]" />
                Primary
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]" />
                Active
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0284c7]" />
                Total
              </span>
            </div>
          </div>

          <div className="h-48 sm:h-56 flex items-end justify-between gap-1.5 sm:gap-3 pt-4 border-b border-slate-200/80 dark:border-white/10 px-1 sm:px-2">
            {groups.map((group) => (
              <div key={group.label} className="flex-1 min-w-0 flex flex-col items-center gap-2 h-full justify-end">
                <div className="flex items-end justify-center gap-0.5 sm:gap-1.5 w-full h-36 sm:h-44">
                  {group.bars.map((bar, idx) => {
                    const heightPct = Math.max(10, Math.round((bar.v / maxBar) * 100))
                    return (
                      <div
                        key={idx}
                        title={`${group.label}: ${bar.v}`}
                        style={{ height: `${heightPct}%` }}
                        className={cn(
                          "w-2 sm:w-3 rounded-t-md bg-gradient-to-t transition-all duration-500",
                          bar.color,
                        )}
                      />
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between gap-1.5 sm:gap-3 pt-2.5 px-1 sm:px-2 text-[10px] sm:text-[11px] font-semibold text-slate-400 dark:text-slate-400">
            {groups.map((g) => (
              <span key={g.label} className="flex-1 text-center truncate">
                {g.label}
              </span>
            ))}
          </div>
        </div>

        {/* Right: CMS Distribution Donut */}
        <div className="lg:col-span-5 min-w-0 rounded-xl bg-white dark:bg-brand-900/60 border border-slate-200/70 dark:border-white/10 p-4 sm:p-6 shadow-sm flex flex-col justify-between">
          <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4">CMS Content Sources</h3>

          <div className="flex items-center justify-center py-2">
            <svg viewBox="0 0 140 140" className="w-36 h-36 sm:w-40 sm:h-40 -rotate-90" aria-label="Content mix chart">
              <circle
                cx="70"
                cy="70"
                r="52"
                fill="none"
                stroke="#0284c7"
                strokeWidth="22"
                strokeDasharray={`${seg1Len} ${circumference}`}
                strokeDashoffset="0"
              />
              <circle
                cx="70"
                cy="70"
                r="52"
                fill="none"
                stroke="#14b8a6"
                strokeWidth="22"
                strokeDasharray={`${seg2Len} ${circumference}`}
                strokeDashoffset={-seg1Len}
              />
              <circle
                cx="70"
                cy="70"
                r="52"
                fill="none"
                stroke="#f59e0b"
                strokeWidth="22"
                strokeDasharray={`${seg3Len} ${circumference}`}
                strokeDashoffset={-(seg1Len + seg2Len)}
              />
            </svg>
          </div>

          <div className="space-y-2.5 pt-3 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0284c7] shrink-0" />
                <span className="truncate">Portfolio Projects ({cms.projects.length})</span>
              </span>
              <span className="font-semibold text-slate-800 dark:text-white shrink-0">{portfolioPct}%</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-[#14b8a6] shrink-0" />
                <span className="truncate">Careers &amp; Team ({cms.jobs.length + cms.teamMembers.length})</span>
              </span>
              <span className="font-semibold text-slate-800 dark:text-white shrink-0">{teamJobsPct}%</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b] shrink-0" />
                <span className="truncate">Client Testimonials ({cms.testimonials.length})</span>
              </span>
              <span className="font-semibold text-slate-800 dark:text-white shrink-0">{reviewsPct}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Quick Management Shortcuts */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {[
          { key: "header-sec", tab: "siteSections" as const, sub: "header" as const, label: "Header Menu", icon: Menu, color: "text-teal-600" },
          { key: "hero-sec", tab: "siteSections" as const, sub: "hero" as const, label: "Hero & Metrics", icon: Sparkles, color: "text-teal-600" },
          { key: "services-sec", tab: "siteSections" as const, sub: "services" as const, label: "Services Catalog", icon: Briefcase, color: "text-sky-600" },
          { key: "tech-sec", tab: "siteSections" as const, sub: "techStack" as const, label: "Tech Stack", icon: Cpu, color: "text-cyan-600" },
          { key: "faq-sec", tab: "siteSections" as const, sub: "faq" as const, label: "Process & FAQs", icon: HelpCircle, color: "text-emerald-600" },
          { key: "projects", tab: "projects" as const, label: "Manage Projects", icon: Layers, color: "text-teal-600" },
          { key: "jobs", tab: "jobs" as const, label: "Manage Careers", icon: Briefcase, color: "text-blue-600" },
          { key: "team", tab: "team" as const, label: "Manage Team", icon: Users, color: "text-emerald-600" },
          { key: "testimonials", tab: "testimonials" as const, label: "Testimonials", icon: MessageSquareQuote, color: "text-amber-600" },
          { key: "aiChat", tab: "aiChat" as const, label: "AI Chat Controls", icon: Bot, color: "text-cyan-600" },
          {
            key: "socialLinks",
            tab: "socialLinks" as const,
            label: `Social Media (${(cms.socialLinks || []).filter((s) => s.enabled).length})`,
            icon: Share2,
            color: "text-teal-600",
          },
          {
            key: "productInquiries",
            tab: "productInquiries" as const,
            label:
              newProductInquiriesCount > 0
                ? `Product Inquiry (${newProductInquiriesCount} new)`
                : productInquiriesCount > 0
                  ? `Product Inquiry (${productInquiriesCount})`
                  : "Product Inquiry",
            icon: Sparkles,
            color: "text-teal-600",
          },
          {
            key: "inquiries",
            tab: "inquiries" as const,
            label:
              unreadInquiriesCount > 0
                ? `Messages (${unreadInquiriesCount} new)`
                : inquiriesCount > 0
                  ? `Messages (${inquiriesCount})`
                  : "Contact Messages",
            icon: Mail,
            color: "text-sky-600",
          },
          {
            key: "ctaContact",
            tab: "ctaContact" as const,
            label: "Contact Us & CTA",
            icon: Phone,
            color: "text-emerald-600",
          },
          {
            key: "smtp",
            tab: "smtp" as const,
            label:
              smtpActiveSource === "admin"
                ? "SMTP & Email (Admin)"
                : smtpActiveSource === "env"
                  ? "SMTP & Email (Env)"
                  : "SMTP & Email",
            icon: Server,
            color: "text-cyan-600",
          },
          { key: "users", tab: "users" as const, label: "Login History & Audit", icon: Shield, color: "text-orange-600" },
        ].map((shortcut) => {
          const Icon = shortcut.icon
          return (
            <button
              key={shortcut.key}
              type="button"
              onClick={() => onNavigateTab(shortcut.tab, "sub" in shortcut ? shortcut.sub : undefined)}
              className="rounded-xl bg-white dark:bg-brand-900/60 border border-slate-200/80 dark:border-white/10 p-3.5 text-left hover:border-teal-400 hover:shadow-sm transition-all flex items-center gap-2.5"
            >
              <Icon className={cn("w-4 h-4 shrink-0", shortcut.color)} />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                {shortcut.label}
              </span>
            </button>
          )
        })}
      </div>

      {/* Row 4: Live Site System Status Controller */}
      <form
        onSubmit={handleStatusFormSubmit}
        className="rounded-xl bg-white dark:bg-brand-900/60 border border-slate-200/80 dark:border-white/10 p-4 sm:p-5 shadow-sm space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">Live Website System Status Pill</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Updates the public Hero, Footer &amp; <code className="font-mono">/api/health</code> status live.
              </p>
            </div>
          </div>

          {canManageStatus && (
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={savingStatus}
                onClick={() => void applyPresetStatus("operational", "99.98% SLA Uptime")}
                className="h-8 rounded-full text-xs border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500/30 dark:text-emerald-300"
              >
                Operational
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={savingStatus}
                onClick={() => void applyPresetStatus("maintenance", "Scheduled Maintenance")}
                className="h-8 rounded-full text-xs border-amber-200 text-amber-700 hover:bg-amber-50 dark:border-amber-500/30 dark:text-amber-300"
              >
                Maintenance
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={savingStatus}
                onClick={() => void applyPresetStatus("degraded", "Partial Service Notice")}
                className="h-8 rounded-full text-xs border-red-200 text-red-700 hover:bg-red-50 dark:border-red-500/30 dark:text-red-300"
              >
                Degraded
              </Button>
            </div>
          )}
        </div>

        <div className="grid sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-3">
            <label
              htmlFor="live-status-mode"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300 mb-1"
            >
              Status Level
            </label>
            <select
              id="live-status-mode"
              disabled={!canManageStatus || savingStatus}
              value={statusMode}
              onChange={(e) => setStatusMode(e.target.value as SystemStatusConfig["mode"])}
              className="w-full h-9 rounded-lg border border-input bg-background px-2.5 text-xs sm:text-sm"
            >
              <option value="operational">Operational (Green)</option>
              <option value="maintenance">Maintenance (Amber)</option>
              <option value="degraded">Degraded (Red)</option>
            </select>
          </div>

          <div className="sm:col-span-5">
            <label
              htmlFor="live-status-label"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300 mb-1"
            >
              Live Status Text
            </label>
            <Input
              id="live-status-label"
              disabled={!canManageStatus || savingStatus}
              value={statusLabel}
              onChange={(e) => setStatusLabel(e.target.value)}
              placeholder="99.98% SLA Uptime"
              className="h-9 text-xs sm:text-sm"
            />
          </div>

          <div className="sm:col-span-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                disabled={!canManageStatus || savingStatus}
                checked={showStatusOnSite}
                onChange={(e) => setShowStatusOnSite(e.target.checked)}
                className="rounded border-slate-300 text-teal-600"
              />
              <span>Show on site</span>
            </label>

            {canManageStatus && (
              <Button
                type="submit"
                size="sm"
                disabled={savingStatus}
                className="h-9 rounded-full bg-gradient-to-r from-[#14b8a6] to-[#0284c7] text-white text-xs font-semibold px-4 shrink-0"
              >
                <Save className="w-3.5 h-3.5 mr-1.5" />
                {savingStatus ? "Saving..." : "Apply Live"}
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  )
}
