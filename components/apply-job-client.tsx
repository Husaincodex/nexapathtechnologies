"use client"

import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Toaster } from "@/components/ui/toaster"
import { ApplyForm } from "@/components/apply-form"
import { JOB_STATUS_META, resolveJobStatus, type Job } from "@/lib/careers"
import { useCmsData } from "@/lib/use-cms"
import { ArrowLeft, MapPin, Briefcase, Lock } from "lucide-react"

export function ApplyJobClient({ jobId, initialJob }: { jobId: string; initialJob?: Job }) {
  const { data, loading } = useCmsData()
  const job = data.jobs.find((item) => item.id === jobId) || initialJob

  if (!job && !loading) {
    return (
      <div className="min-h-screen pt-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center py-16">
          <h1 className="text-3xl font-bold text-brand-950 dark:text-white mb-3">Role not found</h1>
          <p className="text-slate-600 dark:text-slate-300 mb-6">
            This position may have been filled or removed. View our current open roles on the Careers page.
          </p>
          <Link
            href="/careers#open-roles"
            className="inline-flex items-center text-sm font-semibold text-teal-700 dark:text-cyan-300 hover:underline"
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" />
            Back to open roles
          </Link>
        </div>
      </div>
    )
  }

  if (!job) {
    return (
      <div className="min-h-screen pt-28 px-4 flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-teal-600 border-t-transparent animate-spin" />
      </div>
    )
  }

  const jobStatus = resolveJobStatus(job)
  const statusMeta = JOB_STATUS_META[jobStatus]
  const isClosed = jobStatus === "closed"

  return (
    <div className="min-h-screen pt-16 overflow-x-hidden">
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <Link
            href="/careers#open-roles"
            className="inline-flex items-center text-sm text-brand-700 dark:text-brand-300 hover:underline mb-8"
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" />
            Back to open roles
          </Link>

          <div className="mb-8">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${statusMeta.pillClassName}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClassName}`} />
                {statusMeta.label}
              </span>
              <Badge className="bg-brand-800 hover:bg-brand-800 text-white">{job.team}</Badge>
              <span className="inline-flex items-center text-sm text-slate-500 dark:text-slate-400">
                <Briefcase className="w-4 h-4 mr-1.5" />
                {job.type}
              </span>
              <span className="inline-flex items-center text-sm text-slate-500 dark:text-slate-400">
                <MapPin className="w-4 h-4 mr-1.5" />
                {job.location}
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-3">
              <span className="bg-gradient-to-r from-brand-950 via-brand-800 to-brand-700 dark:from-white dark:via-brand-100 dark:to-brand-200 bg-clip-text text-transparent">
                {isClosed ? job.title : `Apply for ${job.title}`}
              </span>
            </h1>
            <p className="text-slate-600 dark:text-slate-300">{job.summary}</p>
          </div>

          <Card className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm border border-white/30 shadow-xl">
            <CardContent className="p-6 md:p-8">
              {isClosed ? (
                <div className="text-center py-8 space-y-4">
                  <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-300/70 dark:border-rose-400/30">
                    <Lock className="w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-bold text-brand-950 dark:text-white">
                    Applications Closed for This Role
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                    Hiring for {job.title} is currently closed. Explore other open positions on our Careers page or share a general inquiry.
                  </p>
                  <div className="pt-2">
                    <Link
                      href="/careers#open-roles"
                      className="inline-flex items-center justify-center rounded-full bg-brand-800 hover:bg-brand-700 text-white text-sm font-semibold px-6 py-2.5 transition-colors"
                    >
                      Browse Other Roles
                    </Link>
                  </div>
                </div>
              ) : (
                <ApplyForm jobId={job.id} jobTitle={job.title} />
              )}
            </CardContent>
          </Card>
        </div>
      </section>
      <Toaster />
    </div>
  )
}
