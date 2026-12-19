"use client"

import Link from "next/link"
import { ArrowRight, ArrowUpRight, Clock, ExternalLink, Sparkles, Star } from "lucide-react"
import { ExpandableText } from "@/components/expandable-text"
import { Reveal } from "@/components/reveal"
import { Button } from "@/components/ui/button"
import { normalizeExternalUrl, PROJECT_BADGE_META, resolveProjectBadge } from "@/lib/projects"
import { useCmsData } from "@/lib/use-cms"
import { cn } from "@/lib/utils"

const HOME_PORTFOLIO_LIMIT = 6

export function PortfolioSection() {
  const { data } = useCmsData()

  const hasExplicitBadges = data.projects.some(
    (project) =>
      project.badge === "featured" || project.badge === "coming-soon" || project.badge === "none",
  )
  const homeProjects = data.projects.filter(
    (project) => project.featured !== false || project.badge === "coming-soon",
  )
  const previewProjects = homeProjects.slice(0, HOME_PORTFOLIO_LIMIT)

  const gridLayoutClass =
    previewProjects.length === 1
      ? "grid-cols-1 max-w-2xl mx-auto"
      : previewProjects.length === 2 || previewProjects.length === 4
        ? "grid-cols-1 md:grid-cols-2 max-w-5xl mx-auto"
        : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"

  return (
    <section className="relative py-24 px-4 sm:px-6 lg:px-8 overflow-hidden bg-gradient-to-b from-white via-slate-50/90 to-teal-50/45 dark:from-[#06161E] dark:via-brand-950 dark:to-[#071D26]">
      {/* Subtle grid background */}
      <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-40 dark:opacity-30" />
      {/* Soft accent glows */}
      <div className="pointer-events-none absolute top-24 right-0 h-96 w-96 rounded-full bg-cyan-400/10 blur-3xl dark:bg-cyan-500/10" />
      <div className="pointer-events-none absolute bottom-10 left-0 h-96 w-96 rounded-full bg-teal-500/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">
        {/* Header */}
        <Reveal className="mb-14 text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-4 py-1.5 dark:border-teal-400/25 dark:bg-brand-900">
            <Sparkles className="h-4 w-4 text-teal-600 dark:text-cyan-400" />
            <span className="text-sm font-semibold text-teal-700 dark:text-teal-300">
              Selected Projects
            </span>
          </div>

          <h2 className="mb-4 text-4xl font-extrabold tracking-tight md:text-5xl lg:text-6xl">
            <span className="text-brand-950 dark:text-white">Our </span>
            <span className="bg-gradient-to-r from-teal-700 via-teal-600 to-cyan-500 bg-clip-text text-transparent dark:from-teal-400 dark:via-cyan-400 dark:to-emerald-400">
              Masterpieces
            </span>
          </h2>

          <p className="mx-auto mb-2 max-w-3xl text-lg text-slate-600 dark:text-slate-400 md:text-xl">
            Explore AI, automation, and web products we have delivered, built to perform and
            designed to be loved by users.
          </p>
        </Reveal>

        {/* Balanced Adaptive Project Grid */}
        <Reveal variant="fade">
          <div className={cn("grid gap-7 lg:gap-8", gridLayoutClass)}>
            {previewProjects.map((project, idx) => {
              const rawAdminUrl = project.url || (project as { link?: string }).link
              const visitUrl = normalizeExternalUrl(rawAdminUrl)
              const hasAdminUrl = Boolean(visitUrl && /^https?:\/\//i.test(visitUrl))
              const badge = resolveProjectBadge(project, { index: idx, hasExplicitBadges })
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

              const mediaInner = (
                <div className="p-3 pb-0">
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-slate-200/80 bg-slate-950/5 shadow-xs dark:border-white/10 dark:bg-brand-950">
                    <img
                      src={project.image || "/placeholder.svg"}
                      alt={project.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/55 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    <div className="pointer-events-none absolute bottom-3 right-3 opacity-0 transition-all duration-300 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-950/85 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md border border-white/20 shadow-lg">
                        {hasAdminUrl ? "Visit Site" : "View Details"}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              )

              return (
                <div
                  key={project.id}
                  style={{ animationDelay: `${idx * 65}ms` }}
                  className="animate-hero-enter opacity-0 h-full"
                >
                  <article
                    className={cn(
                      "group flex h-full flex-col overflow-hidden rounded-2xl border bg-white/95 shadow-[0_8px_30px_rgba(6,33,41,0.06)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_48px_rgba(13,148,136,0.14)] dark:bg-brand-900/60",
                      cardBorderClass,
                    )}
                  >
                    {/* Top status accent hairline */}
                    <div className={cn("h-1 w-full bg-gradient-to-r", topBarGradient)} />

                    {/* Unobstructed preview thumbnail */}
                    {hasAdminUrl ? (
                      <a
                        href={visitUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block focus:outline-none"
                      >
                        {mediaInner}
                      </a>
                    ) : (
                      <Link href="/portfolio" className="block focus:outline-none">
                        {mediaInner}
                      </Link>
                    )}

                    {/* Card Content */}
                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      {/* Clean Status & Category Header Row (Zero overlap with cover image) */}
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
                                <Star className="h-3 w-3 fill-current" />
                              ) : (
                                <Clock className="h-3 w-3" />
                              )}
                              {badgeMeta.label}
                            </span>
                          )}
                          {project.category && (
                            <span className="inline-flex items-center rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300">
                              {project.category}
                            </span>
                          )}
                        </div>

                        {hasAdminUrl ? (
                          <a
                            href={visitUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Visit ${project.title}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-200/80 bg-slate-50 text-slate-500 transition-colors hover:border-teal-400 hover:bg-teal-50 hover:text-teal-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:text-cyan-300"
                          >
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        ) : (
                          <Link
                            href="/portfolio"
                            aria-label={`View ${project.title}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-200/80 bg-slate-50 text-slate-500 transition-colors hover:border-teal-400 hover:bg-teal-50 hover:text-teal-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:text-cyan-300"
                          >
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        )}
                      </div>

                      {/* Title */}
                      {hasAdminUrl ? (
                        <a
                          href={visitUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mb-2 block"
                        >
                          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-brand-950 transition-colors group-hover:text-teal-700 dark:text-white dark:group-hover:text-cyan-300">
                            {project.title}
                          </h3>
                        </a>
                      ) : (
                        <Link href="/portfolio" className="mb-2 block">
                          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-brand-950 transition-colors group-hover:text-teal-700 dark:text-white dark:group-hover:text-cyan-300">
                            {project.title}
                          </h3>
                        </Link>
                      )}

                      {/* Description */}
                      <div className="mb-4 flex-1">
                        <ExpandableText
                          text={project.description}
                          className="text-sm leading-relaxed text-slate-600 dark:text-slate-300/90"
                        />
                      </div>

                      {/* Compact Tags + Footer Row */}
                      <div className="mt-auto space-y-4">
                        {visibleTags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {visibleTags.map((tag, index) => (
                              <span
                                key={index}
                                className="rounded-full border border-teal-200/75 bg-teal-50/90 px-2.5 py-0.5 text-[11px] font-medium text-teal-800 dark:border-teal-400/20 dark:bg-teal-500/10 dark:text-cyan-300"
                              >
                                {tag}
                              </span>
                            ))}
                            {extraTagsCount > 0 && (
                              <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-slate-800 dark:text-slate-300">
                                +{extraTagsCount} more
                              </span>
                            )}
                          </div>
                        )}

                        <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-white/10">
                          {hasAdminUrl ? (
                            <a
                              href={visitUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-teal-800 dark:text-cyan-300 dark:hover:text-cyan-200 transition-colors"
                            >
                              <span>Visit Live Site</span>
                              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                            </a>
                          ) : (
                            <Link
                              href="/portfolio"
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-teal-800 dark:text-cyan-300 dark:hover:text-cyan-200 transition-colors"
                            >
                              <span>
                                {badge === "coming-soon" ? "Preview Release" : "View Case Study"}
                              </span>
                              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                            </Link>
                          )}

                          {project.location && (
                            <span className="text-[11px] text-slate-400 dark:text-slate-500 truncate max-w-[140px]">
                              {project.location}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                </div>
              )
            })}
          </div>
        </Reveal>

        {/* View all */}
        <Reveal delay={150} className="mt-14 text-center">
          <Button
            asChild
            size="lg"
            className="group rounded-full bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 px-8 py-6 font-semibold text-white shadow-lg shadow-teal-600/20 transition-all duration-300 hover:-translate-y-0.5 hover:from-brand-950 hover:via-teal-800 hover:to-cyan-700 hover:shadow-xl hover:shadow-cyan-500/25"
          >
            <Link href="/portfolio">
              View All Projects
              <ArrowRight className="ml-2 h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </Button>
        </Reveal>
      </div>
    </section>
  )
}
