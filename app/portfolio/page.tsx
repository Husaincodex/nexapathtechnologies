"use client"

import { useEffect, useMemo, useState } from "react"
import { ArrowUpRight, Clock, ExternalLink, Layers, Sparkles, Star, X } from "lucide-react"
import { ExpandableText } from "@/components/expandable-text"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  normalizeExternalUrl,
  PROJECT_BADGE_META,
  resolveProjectBadge,
  type Project,
} from "@/lib/projects"
import { useCmsData } from "@/lib/use-cms"
import { cn } from "@/lib/utils"

type PortfolioFilterTab = "all" | "featured" | "coming-soon" | "AI & Automation" | "Web"

export default function PortfolioPage() {
  const { data } = useCmsData()
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [activeFilter, setActiveFilter] = useState<PortfolioFilterTab>("all")

  const projects = data.projects
  const hasExplicitBadges = useMemo(
    () =>
      projects.some(
        (project) =>
          project.badge === "featured" || project.badge === "coming-soon" || project.badge === "none",
      ),
    [projects],
  )

  const filterCounts = useMemo(() => {
    let featuredCount = 0
    let comingSoonCount = 0
    let aiCount = 0
    let webCount = 0
    projects.forEach((project, idx) => {
      const b = resolveProjectBadge(project, { index: idx, hasExplicitBadges })
      if (b === "featured") featuredCount++
      if (b === "coming-soon") comingSoonCount++
      if (project.category === "AI & Automation") aiCount++
      if (project.category === "Web" || !project.category) webCount++
    })
    return {
      all: projects.length,
      featured: featuredCount,
      "coming-soon": comingSoonCount,
      "AI & Automation": aiCount,
      Web: webCount,
    }
  }, [projects, hasExplicitBadges])

  const filteredProjects = useMemo(() => {
    return projects.filter((project, idx) => {
      if (activeFilter === "all") return true
      const badge = resolveProjectBadge(project, { index: idx, hasExplicitBadges })
      if (activeFilter === "featured") return badge === "featured"
      if (activeFilter === "coming-soon") return badge === "coming-soon"
      if (activeFilter === "AI & Automation") return project.category === "AI & Automation"
      if (activeFilter === "Web") return project.category === "Web" || !project.category
      return true
    })
  }, [projects, activeFilter, hasExplicitBadges])

  useEffect(() => {
    if (!selectedProject) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProject(null)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [selectedProject])

  const gridLayoutClass =
    filteredProjects.length === 1
      ? "grid-cols-1 max-w-2xl mx-auto"
      : filteredProjects.length === 2 || filteredProjects.length === 4
        ? "grid-cols-1 md:grid-cols-2 max-w-5xl mx-auto"
        : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"

  const filterTabs: Array<{ id: PortfolioFilterTab; label: string; count: number }> = [
    { id: "all", label: "All Projects", count: filterCounts.all },
    ...(filterCounts.featured > 0
      ? [{ id: "featured" as const, label: "Featured", count: filterCounts.featured }]
      : []),
    ...(filterCounts["coming-soon"] > 0
      ? [{ id: "coming-soon" as const, label: "Coming Soon", count: filterCounts["coming-soon"] }]
      : []),
    { id: "AI & Automation", label: "AI & Automation", count: filterCounts["AI & Automation"] },
    { id: "Web", label: "Web Platforms", count: filterCounts.Web },
  ]

  return (
    <div className="min-h-screen pt-16 overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative py-16 sm:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden bg-gradient-to-br from-white via-teal-100/65 to-cyan-100/45 dark:from-[#040E14] dark:via-[#071D26] dark:to-[#0A2935]">
        <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-55 dark:opacity-45" />
        <div className="pointer-events-none absolute -top-24 left-1/4 w-80 h-80 rounded-full bg-teal-400/20 blur-3xl animate-float-slow" />
        <div className="pointer-events-none absolute -bottom-24 right-1/4 w-96 h-96 rounded-full bg-cyan-400/20 blur-3xl animate-pulse-glow" />

        <div className="relative max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/85 dark:bg-brand-900/75 border border-teal-200/80 dark:border-teal-400/25 shadow-sm mb-5">
            <Sparkles className="w-3.5 h-3.5 text-teal-600 dark:text-cyan-400" />
            <span className="text-xs font-bold uppercase tracking-widest text-teal-700 dark:text-teal-200">
              Client Case Studies
            </span>
          </div>

          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-5">
            <span className="bg-gradient-to-r from-brand-950 via-teal-700 to-cyan-600 dark:from-white dark:via-teal-200 dark:to-cyan-300 bg-clip-text text-transparent">
              Our Portfolio
            </span>
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Explore AI, automation, and web products engineered and shipped for ambitious teams worldwide.
          </p>
        </div>
      </section>

      {/* Projects Grid */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 border-t border-teal-100/80 dark:border-white/10 bg-gradient-to-b from-white via-slate-50/70 to-teal-50/35 dark:from-[#040E14] dark:via-brand-950 dark:to-[#071D26]">
        <div className="max-w-7xl mx-auto">
          {/* Clean Filter Pills (No search box) */}
          {projects.length > 0 && (
            <div className="mb-10 flex flex-wrap items-center justify-center gap-2">
              {filterTabs.map((tab) => {
                const active = activeFilter === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveFilter(tab.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold border transition-all",
                      active
                        ? tab.id === "featured"
                          ? "border-amber-500 bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/20"
                          : tab.id === "coming-soon"
                            ? "border-sky-600 bg-gradient-to-r from-sky-600 to-cyan-500 text-white shadow-md shadow-cyan-500/20"
                            : "border-teal-600 bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 text-white shadow-md shadow-teal-600/20"
                        : "border-slate-200/80 dark:border-white/10 bg-white/90 dark:bg-brand-900/50 text-slate-700 dark:text-slate-300 hover:border-teal-400 hover:text-teal-700 dark:hover:text-cyan-300",
                    )}
                  >
                    {tab.id === "featured" && <Star className="w-3.5 h-3.5 fill-current" />}
                    {tab.id === "coming-soon" && <Clock className="w-3.5 h-3.5" />}
                    <span>{tab.label}</span>
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                        active
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300",
                      )}
                    >
                      {tab.count}
                    </span>
                  </button>
                )
              })}
            </div>
          )}

          <div className={cn("grid gap-7 lg:gap-8", gridLayoutClass)}>
            {filteredProjects.map((project) => {
              const originalIndex = projects.findIndex((p) => p.id === project.id)
              const visitUrl = normalizeExternalUrl(project.url)
              const hasAdminUrl = Boolean(visitUrl && /^https?:\/\//i.test(visitUrl))
              const badge = resolveProjectBadge(project, {
                index: originalIndex >= 0 ? originalIndex : undefined,
                hasExplicitBadges,
              })
              const badgeMeta = badge !== "none" ? PROJECT_BADGE_META[badge] : null
              const visibleTags = project.tags.slice(0, 4)
              const extraTagsCount = Math.max(0, project.tags.length - visibleTags.length)

              const cardBorderClass =
                badge === "featured"
                  ? "border-amber-200/85 hover:border-amber-400/75 dark:border-amber-400/25 dark:hover:border-amber-400/55"
                  : badge === "coming-soon"
                    ? "border-sky-200/85 hover:border-cyan-400/75 dark:border-cyan-400/25 dark:hover:border-cyan-400/55"
                    : "border-slate-200/85 hover:border-teal-400/65 dark:border-white/10 dark:hover:border-cyan-400/50"

              const topBarGradient =
                badge === "featured"
                  ? "from-amber-500 via-orange-500 to-amber-400"
                  : badge === "coming-soon"
                    ? "from-sky-500 via-cyan-500 to-teal-400"
                    : "from-brand-900 via-teal-600 to-cyan-500"

              return (
                <Card
                  key={project.id}
                  className={cn(
                    "group flex h-full flex-col overflow-hidden rounded-2xl border bg-white/95 dark:bg-brand-900/60 shadow-[0_8px_30px_rgba(6,33,41,0.06)] hover:shadow-[0_20px_48px_rgba(13,148,136,0.14)] hover:-translate-y-1.5 transition-all duration-300",
                    cardBorderClass,
                  )}
                >
                  {/* Top color accent hairline */}
                  <div className={cn("h-1 w-full bg-gradient-to-r", topBarGradient)} />

                  {/* Inset Unobstructed Preview Container */}
                  <div className="p-3 pb-0">
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedProject(project)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault()
                          setSelectedProject(project)
                        }
                      }}
                      className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-950/5 dark:bg-brand-950 cursor-pointer shadow-xs"
                    >
                      <img
                        src={project.image || "/placeholder.svg"}
                        alt={project.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <div className="pointer-events-none absolute bottom-3 right-3 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-950/85 backdrop-blur-md border border-white/25 px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg">
                          <Layers className="w-3.5 h-3.5" />
                          View Details
                        </span>
                      </div>
                    </div>
                  </div>

                  <CardContent className="flex flex-1 flex-col p-5 sm:p-6">
                    {/* Clean Header Row (Badge + Category + External Visit Link) */}
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {badgeMeta && (
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-xs",
                              badgeMeta.chipClassName,
                            )}
                          >
                            {badge === "featured" ? (
                              <Star className="w-3 h-3 fill-current" />
                            ) : (
                              <Clock className="w-3 h-3" />
                            )}
                            {badgeMeta.label}
                          </span>
                        )}
                        {project.category && (
                          <span className="inline-flex items-center rounded-full border border-slate-200/80 dark:border-white/10 bg-slate-50 dark:bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                            {project.category}
                          </span>
                        )}
                      </div>

                      {hasAdminUrl && (
                        <a
                          href={visitUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Visit ${project.title}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-200/80 dark:border-white/10 bg-slate-50 dark:bg-white/[0.05] text-slate-500 hover:border-teal-400 hover:bg-teal-50 hover:text-teal-700 dark:text-slate-300 dark:hover:text-cyan-300 transition-colors"
                        >
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="text-left group/title mb-2"
                    >
                      <h3 className="text-lg sm:text-xl font-bold tracking-tight text-brand-950 dark:text-white group-hover/title:text-teal-700 dark:group-hover/title:text-cyan-300 transition-colors">
                        {project.title}
                      </h3>
                    </button>

                    <div className="mb-4 flex-1">
                      <ExpandableText
                        text={project.description}
                        className="text-slate-600 dark:text-slate-300/90 text-sm leading-relaxed"
                      />
                    </div>

                    <div className="mt-auto space-y-4">
                      {visibleTags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {visibleTags.map((tag, index) => (
                            <Badge
                              key={index}
                              variant="secondary"
                              className="rounded-full px-2.5 py-0.5 text-[11px] font-medium bg-teal-50/90 dark:bg-teal-500/10 text-teal-800 dark:text-cyan-300 border border-teal-200/75 dark:border-teal-400/20"
                            >
                              {tag}
                            </Badge>
                          ))}
                          {extraTagsCount > 0 && (
                            <Badge
                              variant="secondary"
                              className="rounded-full px-2.5 py-0.5 text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                            >
                              +{extraTagsCount} more
                            </Badge>
                          )}
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-white/10">
                        <button
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-teal-800 dark:text-cyan-300 dark:hover:text-cyan-200 transition-colors"
                        >
                          <Layers className="w-3.5 h-3.5" />
                          <span>View Details</span>
                        </button>

                        {hasAdminUrl ? (
                          <a
                            href={visitUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-teal-700 dark:text-slate-300 dark:hover:text-cyan-300 transition-colors"
                          >
                            <span>Visit Site</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          project.location && (
                            <span className="text-[11px] text-slate-400 dark:text-slate-500 truncate max-w-[140px]">
                              {project.location}
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {filteredProjects.length === 0 && (
            <div className="text-center py-16">
              <p className="text-lg text-slate-600 dark:text-slate-400">
                {projects.length === 0 ? "No projects available yet." : "No projects match this filter."}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Project Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="portfolio-modal-title"
          onClick={() => setSelectedProject(null)}
          className="fixed inset-0 bg-brand-950/75 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-5"
        >
          <Card
            onClick={(e) => e.stopPropagation()}
            className="max-w-3xl w-full max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-brand-950 border border-teal-200/80 dark:border-teal-400/25 shadow-2xl"
          >
            <div className="h-1.5 w-full bg-gradient-to-r from-brand-900 via-teal-500 to-cyan-400" />
            <CardContent className="p-0">
              <div className="relative bg-slate-950">
                <img
                  src={selectedProject.image || "/placeholder.svg"}
                  alt={selectedProject.title}
                  className="w-full aspect-[16/10] max-h-[380px] object-cover"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 to-transparent" />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Close project details"
                  className="absolute top-3.5 right-3.5 bg-brand-950/70 backdrop-blur-md border border-white/20 text-white hover:bg-brand-950/90 rounded-full w-9 h-9"
                  onClick={() => setSelectedProject(null)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                <div>
                  {(() => {
                    const selectedIdx = projects.findIndex((p) => p.id === selectedProject.id)
                    const modalBadge = resolveProjectBadge(selectedProject, {
                      index: selectedIdx >= 0 ? selectedIdx : undefined,
                      hasExplicitBadges,
                    })
                    const badgeMeta = modalBadge !== "none" ? PROJECT_BADGE_META[modalBadge] : null
                    return (
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        {badgeMeta && (
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold",
                              badgeMeta.chipClassName,
                            )}
                          >
                            {modalBadge === "featured" ? (
                              <Star className="w-3.5 h-3.5 fill-current" />
                            ) : (
                              <Clock className="w-3.5 h-3.5" />
                            )}
                            {badgeMeta.label}
                          </span>
                        )}
                        {selectedProject.category && (
                          <Badge variant="outline" className="rounded-full text-xs">
                            {selectedProject.category}
                          </Badge>
                        )}
                      </div>
                    )
                  })()}
                  <h2
                    id="portfolio-modal-title"
                    className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-brand-950 dark:text-white mb-3"
                  >
                    {selectedProject.title}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                    {selectedProject.description}
                  </p>
                </div>

                {selectedProject.tags.length > 0 && (
                  <div className="rounded-2xl border border-teal-100 dark:border-white/10 bg-teal-50/50 dark:bg-brand-900/50 p-4 sm:p-5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-teal-800 dark:text-cyan-300 mb-3">
                      Technologies Used
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedProject.tags.map((tag, index) => (
                        <Badge
                          key={index}
                          variant="secondary"
                          className="rounded-full px-3 py-1 text-xs font-medium bg-white dark:bg-brand-950 text-teal-800 dark:text-cyan-200 border border-teal-200/80 dark:border-teal-400/20 shadow-xs"
                        >
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/80 dark:border-white/10">
                  {(() => {
                    const visitUrl = normalizeExternalUrl(selectedProject.url)
                    if (!visitUrl || !/^https?:\/\//i.test(visitUrl)) {
                      const selectedIdx = projects.findIndex((p) => p.id === selectedProject.id)
                      const modalBadge = resolveProjectBadge(selectedProject, {
                        index: selectedIdx >= 0 ? selectedIdx : undefined,
                        hasExplicitBadges,
                      })
                      return (
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {modalBadge === "coming-soon"
                            ? "Upcoming Release · Coming Soon"
                            : "Portfolio Case Study"}
                        </span>
                      )
                    }
                    return (
                      <Button
                        asChild
                        size="lg"
                        className="card-shine rounded-full bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 hover:from-brand-950 hover:via-teal-800 hover:to-cyan-700 text-white font-semibold px-7 shadow-md shadow-teal-600/20"
                      >
                        <a href={visitUrl} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Visit Site
                        </a>
                      </Button>
                    )
                  })()}

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSelectedProject(null)}
                    className="rounded-full border-slate-200 dark:border-white/15 ml-auto"
                  >
                    Close
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
