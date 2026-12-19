import type { Metadata } from "next"
import { getCmsData } from "@/lib/cms-server"
import { ApplyJobClient } from "@/components/apply-job-client"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: { jobId: string } }): Promise<Metadata> {
  const { jobs } = await getCmsData()
  const job = jobs.find((item) => item.id === params.jobId)
  return {
    title: job ? `Apply: ${job.title} | Nexapath Technologies Careers` : "Apply | Nexapath Technologies Careers",
    description: job?.summary,
    alternates: { canonical: `/careers/apply/${params.jobId}` },
  }
}

export default async function ApplyPage({ params }: { params: { jobId: string } }) {
  const { jobs } = await getCmsData()
  const job = jobs.find((item) => item.id === params.jobId)

  return <ApplyJobClient jobId={params.jobId} initialJob={job} />
}
