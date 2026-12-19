export type ProjectBadge = "featured" | "coming-soon" | "none"

export type Project = {
  id: number
  title: string
  category?: "AI & Automation" | "Web"
  location?: string
  date?: string
  image: string
  description: string
  tags: string[]
  url?: string
  featured?: boolean
  badge?: ProjectBadge
}

export const PROJECT_BADGE_META: Record<
  ProjectBadge,
  {
    value: ProjectBadge
    label: string
    overlayClassName: string
    chipClassName: string
    dotClassName: string
    description: string
  }
> = {
  featured: {
    value: "featured",
    label: "Featured",
    overlayClassName:
      "bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white border border-amber-300/60 shadow-lg shadow-amber-500/25",
    chipClassName:
      "bg-amber-500/15 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200 border border-amber-300/80 dark:border-amber-400/35",
    dotClassName: "bg-amber-500",
    description: "Amber highlight badge on Home & Portfolio",
  },
  "coming-soon": {
    value: "coming-soon",
    label: "Coming Soon",
    overlayClassName:
      "bg-gradient-to-r from-sky-600 via-cyan-500 to-teal-500 text-white border border-cyan-300/60 shadow-lg shadow-cyan-500/25",
    chipClassName:
      "bg-sky-500/15 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200 border border-sky-300/80 dark:border-sky-400/35",
    dotClassName: "bg-sky-500",
    description: "Cyan/Sky upcoming release badge on Home & Portfolio",
  },
  none: {
    value: "none",
    label: "Standard",
    overlayClassName: "",
    chipClassName:
      "bg-slate-100 text-slate-700 dark:bg-slate-800/80 dark:text-slate-300 border border-slate-200 dark:border-white/10",
    dotClassName: "bg-slate-400",
    description: "Clean project card without a status badge",
  },
}

/**
 * Resolves the explicit project badge. If any project in the list already uses explicit badges,
 * legacy items without `badge` stay "none"; otherwise slot #0 preserves the legacy "featured" highlight.
 */
export function resolveProjectBadge(
  project: Pick<Project, "badge" | "featured">,
  options?: { index?: number; hasExplicitBadges?: boolean },
): ProjectBadge {
  if (project.badge === "featured" || project.badge === "coming-soon" || project.badge === "none") {
    return project.badge
  }
  if (!options?.hasExplicitBadges && options?.index === 0 && project.featured !== false) {
    return "featured"
  }
  return "none"
}

const UNSAFE_URL_SCHEME_RE = /^(?:javascript|data|vbscript):/i
const OWN_SITE_PREFIX_RE =
  /^https?:\/\/(?:www\.)?(?:nexapathtechnologies\.netlify\.app|nexapathtechnologies\.co\.uk|nexapathtechnologies\.com)\/(?:portfolio\/)?((?:https?:\/\/|\/\/|[a-z0-9-]+(?:\.[a-z0-9-]+)+).*)$/i

export function normalizeExternalUrl(raw?: string | null): string {
  if (!raw) return ""
  let cleaned = raw.trim()
  if (!cleaned) return ""

  // Unwrap accidental relative own-site prefix placed before an external domain or URL
  const wrappedMatch = OWN_SITE_PREFIX_RE.exec(cleaned)
  if (wrappedMatch?.[1]) {
    cleaned = wrappedMatch[1].trim()
  }

  if (UNSAFE_URL_SCHEME_RE.test(cleaned)) return ""
  if (/^https?:\/\//i.test(cleaned)) return cleaned
  if (cleaned.startsWith("//")) return `https:${cleaned}`

  const withoutLeadingSlashes = cleaned.replace(/^\/+/, "")
  if (cleaned.startsWith("/") && !/^[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:[/:?#].*)?$/i.test(withoutLeadingSlashes)) {
    return cleaned
  }

  return `https://${withoutLeadingSlashes}`
}

const image = (slug: string) => `/assets/portfolio/${slug}.png`

export const projects: Project[] = [
  {
    id: 1,
    title: "AI-Powered SaaS",
    category: "AI & Automation",
    location: "Cloud · LLM",
    image: image("ai_powered_saas"),
    description:
      "SaaS products with AI at the core — copilots, recommendations, document intelligence, and usage-based billing on a multi-tenant stack.",
    tags: ["SaaS", "OpenAI", "RAG", "Next.js", "Python"],
    featured: true,
  },
  {
    id: 2,
    title: "AI Agent Development",
    category: "AI & Automation",
    location: "Tools · Workflows",
    image: image("ai_agent"),
    description:
      "Autonomous and assisted agents — tool use, memory, orchestration, and human-in-the-loop flows that actually ship in production.",
    tags: ["Agents", "LangGraph", "Tools", "APIs"],
    featured: true,
  },
  {
    id: 3,
    title: "LLM applications and prompt engineering",
    category: "AI & Automation",
    location: "GPT · Claude · Local",
    image: image("llm_apps"),
    description:
      "LLM apps from chat to retrieval — prompt design, evals, guardrails, and fine-tuning so models behave the way your product needs.",
    tags: ["LLMs", "Prompts", "Evals", "RAG"],
    featured: true,
  },
  {
    id: 4,
    title: "Business process automation",
    category: "AI & Automation",
    location: "Ops · Back office",
    image: image("process_automation"),
    description:
      "Automate the work between teams — intake, document review, routing, and RPA-style workflows with AI where it saves real hours.",
    tags: ["Automation", "RPA", "Workflows", "Integrations"],
    featured: true,
  },
  {
    id: 8,
    title: "SaaS platform",
    category: "Web",
    location: "AWS · GCP",
    image: image("saas_platform"),
    description:
      "Multi-tenant SaaS products — dashboards, APIs, billing, roles, and cloud hosting that scale with your customers.",
    tags: ["Next.js", "Laravel", "APIs", "AWS", "GCP"],
    featured: true,
  },
  {
    id: 9,
    title: "CMS platform",
    category: "Web",
    location: "WordPress · Custom",
    image: image("cms_platform"),
    description:
      "Content platforms and custom CMS — editorial workflows, landing pages, media, and sites your team can publish without a developer.",
    tags: ["WordPress", "PHP", "CMS", "Vue"],
    featured: true,
  },
  {
    id: 10,
    title: "Ecommerce platform",
    category: "Web",
    location: "Web",
    image: image("ecommerce_platform"),
    description:
      "Online stores and seller tools — catalog, checkout, inventory, payments, and admin dashboards built to convert.",
    tags: ["WooCommerce", "Laravel", "Checkout", "Inventory"],
    featured: true,
  },
]

export const projectCategories = ["All", "AI & Automation", "Web"] as const

export const featuredProjects = projects.filter((project) => project.featured)
