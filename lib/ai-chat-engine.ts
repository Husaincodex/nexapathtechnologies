import type { CmsData } from "@/lib/cms-types"
import { resolveJobStatus } from "@/lib/careers"
import { defaultCtaContactConfig, sanitizeEmailAddress } from "@/lib/cta-contact"
import { services } from "@/lib/services"

export type ChatHistoryItem = {
  role: "user" | "assistant"
  content: string
}

export type ChatLinkAction = {
  label: string
  href: string
}

export type GeneratedChatResponse = {
  reply: string
  actions?: ChatLinkAction[]
  suggestLeadCapture?: boolean
}

const BUILTIN_FAQS: Array<{ keywords: string[]; answer: string; actions?: ChatLinkAction[] }> = [
  {
    keywords: ["cost", "price", "pricing", "budget", "quote", "estimate", "charge", "fee", "how much"],
    answer:
      "Project pricing depends on scope, integrations, and timeline. We offer fixed-price quotes for well-defined builds as well as flexible monthly engineering retainers. You can request a free transparent estimate from our Contact page or leave your details right here in chat.",
    actions: [{ label: "Request a Quote", href: "/contact" }],
  },
  {
    keywords: ["timeline", "how long", "duration", "weeks", "deadline", "delivery", "fast"],
    answer:
      "A focused website or MVP typically ships in 4 to 8 weeks, while larger multi-platform or AI-integrated systems take longer based on scope. After a short discovery call, we share clear weekly milestones.",
    actions: [{ label: "Book Discovery Call", href: "/contact" }],
  },
  {
    keywords: ["own", "ownership", "source code", "nda", "intellectual property", "ip"],
    answer:
      "Yes — once paid, 100% of the source code and assets belong to you. We are also happy to sign an NDA before discussing your idea.",
    actions: [{ label: "Start Conversation", href: "/contact" }],
  },
  {
    keywords: ["support", "maintenance", "after launch", "sla", "bug"],
    answer:
      "We offer 24/7 support and ongoing maintenance plans covering bug fixes, security updates, cloud monitoring, and new feature iterations after launch.",
  },
  {
    keywords: ["tech", "technology", "stack", "framework", "react", "next", "flutter", "python", "aws"],
    answer:
      "Our core stack includes React, Next.js, TypeScript, Node.js, Python, Laravel, Flutter, and React Native — deployed across AWS, Google Cloud, and Azure. For AI systems we work with OpenAI, Claude, RAG pipelines, and LangGraph.",
    actions: [{ label: "Explore Services", href: "/services" }],
  },
]

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9\s+.#/-]/g, " ")
}

function scoreOverlap(query: string, corpus: string): number {
  const words = normalize(query)
    .split(/\s+/)
    .filter((w) => w.length >= 3)
  if (words.length === 0) return 0
  const haystack = normalize(corpus)
  let score = 0
  for (const w of words) {
    if (haystack.includes(w)) score += 1
  }
  return score
}

export function generateSmartChatReply(message: string, cms: CmsData): GeneratedChatResponse {
  const q = normalize(message).trim()
  const { aiChat } = cms

  if (/^(hi|hello|hey|good morning|good afternoon|good evening|salaam|namaste)\b/.test(q)) {
    return {
      reply: `${aiChat.welcomeMessage}`,
      actions: [
        { label: "Our Services", href: "/services" },
        { label: "Portfolio", href: "/portfolio" },
      ],
    }
  }

  // Check custom admin knowledge notes first for exact policy/announcement matches
  if (aiChat.knowledgeNotes.trim()) {
    const lines = aiChat.knowledgeNotes
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 6)
    const rankedLines = lines
      .map((line) => ({ line, score: scoreOverlap(q, line) }))
      .filter((item) => item.score >= 2)
      .sort((a, b) => b.score - a.score)

    if (rankedLines.length > 0 && /location|address|phone|email|hours|office|where|policy|company/.test(q)) {
      return {
        reply: rankedLines
          .slice(0, 2)
          .map((item) => item.line)
          .join("\n"),
        actions: [{ label: "Contact Us", href: "/contact" }],
      }
    }
  }

  // Contact / callback / quote lead intent
  if (/\b(contact|call|phone|email|whatsapp|talk|hire|consultation|meeting|schedule|reach|callback|quote)\b/.test(q)) {
    const contactCfg = cms.ctaContact || defaultCtaContactConfig
    const cleanEmail = sanitizeEmailAddress(contactCfg.email)
    return {
      reply: `You can reach Nexapath Technologies directly by phone at ${contactCfg.phone}, email ${cleanEmail}, or send a quick message below and our team will respond promptly.`,
      actions: [{ label: "Go to Contact Page", href: "/contact" }],
      suggestLeadCapture: aiChat.enableLeadCapture,
    }
  }

  // Jobs / careers query against live CMS jobs
  if (/\b(job|jobs|career|careers|hiring|opening|openings|vacancy|intern|internship|apply|position|role)\b/.test(q)) {
    const openJobs = cms.jobs.filter((job) => resolveJobStatus(job) === "open")
    if (openJobs.length === 0) {
      return {
        reply:
          "We don't have open roles accepting applications right now, but we always welcome strong engineers and designers to reach out via our Contact page.",
        actions: [{ label: "Contact Team", href: "/contact" }],
      }
    }
    const list = openJobs
      .slice(0, 5)
      .map((job) => `• ${job.title} (${job.team} · ${job.type} · ${job.location})`)
      .join("\n")
    return {
      reply: `We currently have ${openJobs.length} open role${openJobs.length === 1 ? "" : "s"} at Nexapath Technologies:\n${list}\n\nClick below to view full descriptions and apply online.`,
      actions: [{ label: "View Careers", href: "/careers" }],
    }
  }

  // Team / leadership / about query against live CMS teamMembers
  if (/\b(team|founder|leadership|ceo|cto|staff|members|who are you|about nexapath|company)\b/.test(q)) {
    const members = cms.teamMembers
      .slice(0, 5)
      .map((m) => `• ${m.name} — ${m.designation}`)
      .join("\n")
    return {
      reply: `Nexapath Technologies ("Transforming Ideas into Digital Excellence") builds custom AI, cloud, software, web, and mobile platforms from Southwold, UK.\n${members ? `\nLeadership & Team:\n${members}` : ""}`,
      actions: [{ label: "About Us", href: "/about" }],
    }
  }

  // Testimonials / reviews query
  if (/\b(review|reviews|testimonial|testimonials|client|feedback|rating|trust)\b/.test(q)) {
    const sample = cms.testimonials
      .slice(0, 3)
      .map((t) => `• ${t.name} (${t.role}): "${t.text}"`)
      .join("\n")
    return {
      reply: sample
        ? `Here is what our clients say about working with Nexapath:\n${sample}`
        : "Our clients trust Nexapath for reliable delivery across AI, SaaS, cloud, and mobile engineering.",
      actions: [{ label: "See Portfolio", href: "/portfolio" }],
    }
  }

  // Portfolio / projects query against live CMS projects
  if (/\b(project|projects|portfolio|work|case study|built|examples|demo|saas|agent|llm|ecommerce)\b/.test(q)) {
    const matched = cms.projects
      .map((p) => ({
        project: p,
        score: scoreOverlap(q, `${p.title} ${p.category} ${p.location} ${p.description} ${p.tags.join(" ")}`),
      }))
      .sort((a, b) => b.score - a.score)

    const top =
      matched[0]?.score > 0
        ? matched.filter((m) => m.score > 0).slice(0, 4).map((m) => m.project)
        : cms.projects.filter((p) => p.featured).slice(0, 4)

    const fallbackList = top.length > 0 ? top : cms.projects.slice(0, 4)
    const formatted = fallbackList
      .map((p) => `• ${p.title} (${p.category}) — ${p.description}`)
      .join("\n")

    return {
      reply: `Here are featured projects from our live portfolio (${cms.projects.length} total):\n${formatted}`,
      actions: [{ label: "Browse Full Portfolio", href: "/portfolio" }],
    }
  }

  // Specific service match
  const liveServices =
    cms.siteSections?.services?.items && cms.siteSections.services.items.length > 0
      ? cms.siteSections.services.items
      : services
  const matchedServices = liveServices
    .map((svc) => ({
      svc,
      score: scoreOverlap(q, `${svc.title} ${svc.description} ${svc.features.join(" ")}`),
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)

  if (/\b(service|services|offer|provide|do you do|capabilities|build|develop)\b/.test(q) || matchedServices.length > 0) {
    if (matchedServices.length > 0 && !/\b(all services|what services|services do you)\b/.test(q)) {
      const best = matchedServices[0].svc
      return {
        reply: `${best.title}: ${best.description}\n\nKey capabilities:\n${best.features.map((f) => `• ${f}`).join("\n")}`,
        actions: [
          { label: `Explore ${best.title}`, href: `/services#${best.slug}` },
          { label: "Request a Quote", href: "/contact" },
        ],
        suggestLeadCapture: aiChat.enableLeadCapture,
      }
    }

    const overview = liveServices.map((s) => `• ${s.title} — ${s.description}`).join("\n")
    return {
      reply: `Nexapath Technologies provides end-to-end engineering across:\n${overview}`,
      actions: [
        { label: "All Services", href: "/services" },
        { label: "Request a Quote", href: "/contact" },
      ],
    }
  }

  // Built-in FAQs
  for (const faq of BUILTIN_FAQS) {
    if (faq.keywords.some((kw) => q.includes(kw))) {
      return {
        reply: faq.answer,
        actions: faq.actions,
        suggestLeadCapture: faq.keywords.includes("quote") && aiChat.enableLeadCapture,
      }
    }
  }

  // Custom knowledge notes fallback check
  if (aiChat.knowledgeNotes.trim()) {
    const noteMatch = aiChat.knowledgeNotes
      .split(/\r?\n/)
      .map((line) => ({ line: line.trim(), score: scoreOverlap(q, line) }))
      .filter((item) => item.score >= 1)
      .sort((a, b) => b.score - a.score)
    if (noteMatch.length > 0) {
      return {
        reply: noteMatch
          .slice(0, 2)
          .map((item) => item.line)
          .join("\n"),
        actions: [{ label: "Contact Us", href: "/contact" }],
      }
    }
  }

  return {
    reply:
      "I can help with Nexapath Technologies' services (AI, Custom Software, Mobile Apps, Cloud, Web, E-commerce), live portfolio projects, open job roles, timelines & pricing, or connect you directly with our team. What would you like to explore?",
    actions: [
      { label: "View Services", href: "/services" },
      { label: "Contact & Quote", href: "/contact" },
    ],
    suggestLeadCapture: aiChat.enableLeadCapture,
  }
}

export function buildSystemContextPrompt(cms: CmsData): string {
  const svcText = services.map((s) => `- ${s.title}: ${s.description} (${s.features.join(", ")})`).join("\n")
  const projText = cms.projects
    .slice(0, 12)
    .map((p) => `- ${p.title} [${p.category}]: ${p.description} (Tags: ${p.tags.join(", ")})`)
    .join("\n")
  const jobText = cms.jobs
    .slice(0, 10)
    .map((j) => `- ${j.title} [${resolveJobStatus(j).toUpperCase()}] (${j.team}, ${j.type}, ${j.location}): ${j.summary}`)
    .join("\n")
  const teamText = cms.teamMembers.map((t) => `- ${t.name}: ${t.designation}`).join("\n")

  return [
    cms.aiChat.systemPrompt,
    "",
    "Admin Knowledge Notes:",
    cms.aiChat.knowledgeNotes,
    "",
    "Services:",
    svcText,
    "",
    "Portfolio Projects:",
    projText || "None listed",
    "",
    "Open Careers:",
    jobText || "No open jobs currently",
    "",
    "Team:",
    teamText || "Leadership roster",
  ].join("\n")
}
