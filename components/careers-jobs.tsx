"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, ArrowRight, Lock } from "lucide-react"
import { JOB_STATUS_META, resolveJobStatus } from "@/lib/careers"
import { defaultCtaContactConfig, sanitizeEmailAddress } from "@/lib/cta-contact"
import { useCmsData } from "@/lib/use-cms"

export function CareersJobs() {
  const { data } = useCmsData()
  const jobs = data.jobs
  const openCount = jobs.filter((job) => resolveJobStatus(job) === "open").length
  const closedCount = jobs.length - openCount

  return (
    <section id="open-roles" className="py-20 px-4 sm:px-6 lg:px-8 scroll-mt-24">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-3">
              <span className="bg-gradient-to-r from-brand-950 via-brand-800 to-brand-700 dark:from-white dark:via-brand-100 dark:to-brand-200 bg-clip-text text-transparent">
                Open roles
              </span>
            </h2>
            <p className="text-slate-600 dark:text-slate-300 max-w-2xl">
              {openCount} open {openCount === 1 ? "role" : "roles"}
              {closedCount > 0 ? ` · ${closedCount} closed` : ""} across the studio. Apply with a CV, GitHub, and a
              short note.
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
          {jobs.map((job) => {
            const jobStatus = resolveJobStatus(job)
            const statusMeta = JOB_STATUS_META[jobStatus]
            const isClosed = jobStatus === "closed"
            return (
              <Card
                key={job.id}
                id={job.id}
                className={`h-full flex flex-col bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm border transition-all duration-300 scroll-mt-24 ${
                  isClosed
                    ? "border-rose-200/80 dark:border-rose-500/25 opacity-90"
                    : "border-white/30 hover:shadow-xl"
                }`}
              >
                <CardContent className="p-6 flex flex-1 flex-col">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className="bg-brand-800 hover:bg-brand-800 text-white">{job.team}</Badge>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold ${statusMeta.pillClassName}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClassName}`} />
                        {statusMeta.label}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">{job.type}</span>
                  </div>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">{job.title}</h3>
                <p className="flex items-center text-sm text-slate-500 dark:text-slate-400 mb-4">
                  <MapPin className="w-4 h-4 mr-1.5 shrink-0" />
                  {job.location}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300 mb-5">{job.summary}</p>
                <div className="mb-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">
                    You will
                  </p>
                  <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
                    {job.responsibilities.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-brand-800 shrink-0 dark:bg-brand-300" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mb-6 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">
                    You bring
                  </p>
                  <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
                    {job.requirements.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-brand-800 shrink-0 dark:bg-brand-300" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-auto flex gap-2">
                  {isClosed ? (
                    <Button
                      type="button"
                      disabled
                      className="flex-1 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30 opacity-90 cursor-not-allowed"
                    >
                      <Lock className="w-4 h-4 mr-2" />
                      Closed
                    </Button>
                  ) : (
                    <Button asChild className="flex-1 bg-brand-800 hover:bg-brand-700 text-white">
                      <Link href={`/careers/apply/${job.id}`}>
                        Apply
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Link>
                    </Button>
                  )}
                  <Button asChild variant="outline" className="flex-1">
                    <Link href="/contact" className="bg-slate-600 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white hover:text-white">
                      Ask us
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
            )
          })}
        </div>

        {jobs.length === 0 && (
          <p className="text-center text-slate-500 dark:text-slate-400 py-12">No open roles in this team right now.</p>
        )}

        <p className="mt-10 text-center text-sm text-slate-500 dark:text-slate-400">
          Don&apos;t see a fit?{" "}
          <a
            href={`mailto:${sanitizeEmailAddress((data.ctaContact || defaultCtaContactConfig).email)}?subject=General%20application`}
            className="text-brand-700 dark:text-brand-300 hover:underline"
          >
            Send a general application
          </a>{" "}
          or write to us on the{" "}
          <Link href="/contact" className="text-brand-700 dark:text-brand-300 hover:underline">
            contact page
          </Link>
          .
        </p>
      </div>
    </section>
  )
}
