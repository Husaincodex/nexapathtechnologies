export type JobStatus = "open" | "closed"

export type Job = {
  id: string
  title: string
  team: "AI" | "Cloud" | "Web" | "Design" | "General"
  type: "Full-time" | "Internship" | "Part-time" | "Contract"
  location: string
  summary: string
  responsibilities: string[]
  requirements: string[]
  status?: JobStatus
}

export const JOB_STATUS_META: Record<
  JobStatus,
  {
    value: JobStatus
    label: string
    pillClassName: string
    dotClassName: string
    description: string
  }
> = {
  open: {
    value: "open",
    label: "Open",
    pillClassName:
      "bg-emerald-500/15 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200 border border-emerald-300/80 dark:border-emerald-400/35",
    dotClassName: "bg-emerald-500",
    description: "Accepting candidate applications on Careers",
  },
  closed: {
    value: "closed",
    label: "Closed",
    pillClassName:
      "bg-rose-500/15 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200 border border-rose-300/80 dark:border-rose-400/35",
    dotClassName: "bg-rose-500",
    description: "Shown as Closed and pauses new applications",
  },
}

export function resolveJobStatus(job: Pick<Job, "status">): JobStatus {
  return job.status === "closed" ? "closed" : "open"
}

export const jobs: Job[] = [
  {
    id: "full-stack-developer",
    title: "Full-Stack Developer",
    team: "Web",
    type: "Contract",
    location: "Remote",
    status: "open",
    summary:
      "Join our team as a Full-Stack Developer and build web/ai-powered applications across the frontend and backend, with mentorship and room to grow.",
    responsibilities: [
      "Build and maintain features across the frontend and backend of web/ai-powered applications",
      "Collaborate with the team on technical decisions, reviews, and planning",
      "Communicate with the team and clients to understand the requirements and deliver the best solution",
      "Daily stand-ups and progress updates, weekly reviews, and monthly check-ins",
      "Use AI tools to speed up development while keeping quality high",
    ],
    requirements: [
      "Basic full-stack development knowledge and the ability to learn quickly",
      "Good English communication skills",
      "Familiarity with AI tools such as ChatGPT and Claude",
      "Willingness to learn and improve, and strong collaboration skills",
    ],
  },
]

export const careerValues = [
  {
    title: "Ship real products",
    text: "You work on live AI, cloud, web, and e-commerce systems — not throwaway demos.",
  },
  {
    title: "Remote, high trust",
    text: "Work from anywhere with overlap for UK hours. We care about output, reviews, and reliability.",
  },
  {
    title: "Craft over theatre",
    text: "Clean architecture, honest estimates, and code you would put your name on.",
  },
  {
    title: "Grow with the studio",
    text: "Small team, direct access to clients, and room to own a stack end to end.",
  },
]

export const availabilityOptions = [
  "Immediately",
  "Within 2 weeks",
  "Within 1 month",
  "More than 1 month",
] as const

export const disabilityOptions = ["Prefer not to say", "No", "Yes"] as const

// Vercel rejects request bodies over ~4.5 MB, so keep resumes below that.
export const RESUME_MAX_BYTES = 4 * 1024 * 1024

export const RESUME_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
}
