import { z } from "zod"
import { services as baseServices } from "@/lib/services"

export const heroSlideThemeSchema = z.enum(["teal-cyan", "cyan-emerald", "emerald-teal"])
export type HeroSlideTheme = z.infer<typeof heroSlideThemeSchema>

export const heroMetricIconSchema = z.enum(["award", "users", "clock", "rocket", "shield", "sparkles"])
export type HeroMetricIcon = z.infer<typeof heroMetricIconSchema>

export const serviceIconSchema = z.enum([
  "brain",
  "code",
  "smartphone",
  "cloud",
  "globe",
  "cart",
  "sparkles",
  "layers",
])
export type ServiceIcon = z.infer<typeof serviceIconSchema>

export const techCategorySchema = z.enum(["frontend", "backend", "cloud", "database", "ai", "mobile"])
export type TechCategory = z.infer<typeof techCategorySchema>

export const processIconSchema = z.enum(["compass", "map", "code", "rocket", "trending"])
export type ProcessIcon = z.infer<typeof processIconSchema>

export const processColorSchema = z.enum(["teal", "brand", "emerald", "sky", "amber"])
export type ProcessColor = z.infer<typeof processColorSchema>

export const TECH_LOGO_OPTIONS = [
  { id: "react", label: "React" },
  { id: "nextjs", label: "Next.js" },
  { id: "typescript", label: "TypeScript" },
  { id: "tailwind", label: "Tailwind CSS" },
  { id: "vue", label: "Vue.js" },
  { id: "angular", label: "Angular" },
  { id: "nodejs", label: "Node.js" },
  { id: "python", label: "Python" },
  { id: "go", label: "Go" },
  { id: "laravel", label: "Laravel" },
  { id: "nestjs", label: "NestJS" },
  { id: "graphql", label: "GraphQL" },
  { id: "aws", label: "AWS" },
  { id: "gcp", label: "Google Cloud" },
  { id: "azure", label: "Microsoft Azure" },
  { id: "docker", label: "Docker" },
  { id: "kubernetes", label: "Kubernetes" },
  { id: "terraform", label: "Terraform" },
  { id: "postgresql", label: "PostgreSQL" },
  { id: "mongodb", label: "MongoDB" },
  { id: "mysql", label: "MySQL" },
  { id: "redis", label: "Redis" },
  { id: "supabase", label: "Supabase" },
  { id: "prisma", label: "Prisma ORM" },
  { id: "openai", label: "OpenAI / GPT" },
  { id: "anthropic", label: "Claude AI" },
  { id: "langchain", label: "LangGraph" },
  { id: "pytorch", label: "PyTorch" },
  { id: "reactnative", label: "React Native" },
  { id: "flutter", label: "Flutter" },
  { id: "swift", label: "Swift (iOS)" },
  { id: "kotlin", label: "Kotlin" },
  { id: "custom", label: "Custom Tech Badge" },
] as const

export const heroSlideSchema = z.object({
  id: z.string().trim().min(1).max(60),
  tag: z.string().trim().min(1).max(40),
  title: z.string().trim().min(1).max(80),
  subtitle: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(360),
  cta: z.string().trim().min(1).max(50).default("View Our Portfolio"),
  href: z.string().trim().min(1).max(200).default("/portfolio"),
  theme: heroSlideThemeSchema.default("teal-cyan"),
})
export type HeroSlideItem = z.infer<typeof heroSlideSchema>

export const heroMetricSchema = z.object({
  id: z.string().trim().min(1).max(40),
  value: z.string().trim().min(1).max(20),
  label: z.string().trim().min(1).max(40),
  icon: heroMetricIconSchema.default("award"),
})
export type HeroMetricItem = z.infer<typeof heroMetricSchema>

export const DEFAULT_HERO_SLIDES: HeroSlideItem[] = [
  {
    id: "ai-automation",
    tag: "AI & Automation",
    title: "AI & Automation",
    subtitle: "SaaS, Agents, and Process Automation",
    description:
      "AI-powered SaaS, agent development, LLM applications, prompt engineering, and business process automation — products that think, act, and save real hours.",
    cta: "View Our Portfolio",
    href: "/portfolio",
    theme: "teal-cyan",
  },
  {
    id: "cloud-apps",
    tag: "Cloud & Apps",
    title: "Cloud & App Development",
    subtitle: "Mobile Apps, APIs, and Cloud Scale",
    description:
      "Native iOS and Android apps backed by resilient AWS and GCP cloud architectures, CI/CD automation, and real-time performance.",
    cta: "View Our Portfolio",
    href: "/portfolio",
    theme: "cyan-emerald",
  },
  {
    id: "web-cloud",
    tag: "Web & Cloud",
    title: "Web Development",
    subtitle: "SaaS, CMS, and Ecommerce Platforms",
    description:
      "Multi-tenant SaaS, content platforms, and online stores — dashboards, APIs, billing, and cloud hosting that scale with your customers.",
    cta: "View Our Portfolio",
    href: "/portfolio",
    theme: "emerald-teal",
  },
]

export const DEFAULT_HERO_METRICS: HeroMetricItem[] = [
  { id: "experience", value: "9+", label: "Years Experience", icon: "award" },
  { id: "clients", value: "100+", label: "Happy Clients", icon: "users" },
  { id: "support", value: "24/7", label: "Support", icon: "clock" },
]

export const heroSectionConfigSchema = z.object({
  showSection: z.boolean().default(true),
  badgeText: z.string().trim().min(1).max(100).default("Transforming Ideas into Digital Excellence"),
  slides: z.array(heroSlideSchema).min(1).default(DEFAULT_HERO_SLIDES),
  secondaryCtaLabel: z.string().trim().min(1).max(50).default("Start a Project"),
  secondaryCtaHref: z.string().trim().min(1).max(200).default("/contact"),
  showProductsPill: z.boolean().default(true),
  productsPillLabel: z.string().trim().min(1).max(60).default("Explore Our Products"),
  productsPillBadge: z.string().trim().max(30).default("NexaPOS"),
  metrics: z.array(heroMetricSchema).default(DEFAULT_HERO_METRICS),
})

export const managedServiceSchema = z.object({
  slug: z.string().trim().min(1).max(60),
  title: z.string().trim().min(1).max(80),
  description: z.string().trim().min(1).max(320),
  features: z.array(z.string().trim().min(1).max(120)).default([]),
  image: z.string().trim().min(1).max(400).default("/assets/services/service-web.png"),
  popular: z.boolean().default(false),
  icon: serviceIconSchema.default("code"),
})
export type ManagedServiceItem = z.infer<typeof managedServiceSchema>

const serviceIconMap: Record<string, ServiceIcon> = {
  ai: "brain",
  "software-development": "code",
  "app-development": "smartphone",
  "cloud-services": "cloud",
  web: "globe",
  ecommerce: "cart",
}

export const DEFAULT_MANAGED_SERVICES: ManagedServiceItem[] = baseServices.map((s) => ({
  slug: s.slug,
  title: s.title,
  description: s.description,
  features: s.features,
  image: s.image,
  popular: Boolean(s.popular),
  icon: serviceIconMap[s.slug] || "code",
}))

export const servicesSectionConfigSchema = z.object({
  showSection: z.boolean().default(true),
  heroBadge: z.string().trim().min(1).max(60).default("Full-Stack Engineering"),
  heroTitle: z.string().trim().min(1).max(80).default("Our Services"),
  heroSubtitle: z
    .string()
    .trim()
    .min(1)
    .max(300)
    .default(
      "Software development, app development, cloud services, AI services, web, and e-commerce platforms — from idea to production.",
    ),
  heroCtaLabel: z.string().trim().min(1).max(50).default("Get Free Consultation"),
  heroCtaHref: z.string().trim().min(1).max(200).default("/contact?tab=quote"),
  homeSectionBadge: z.string().trim().min(1).max(60).default("What We Build"),
  homeSectionTitle: z.string().trim().min(1).max(80).default("Our Services"),
  homeSectionSubtitle: z
    .string()
    .trim()
    .min(1)
    .max(240)
    .default("Software development, app development, cloud services, AI, web, and e-commerce solutions"),
  items: z.array(managedServiceSchema).default(DEFAULT_MANAGED_SERVICES),
})

export const managedTechItemSchema = z.object({
  id: z.string().trim().min(1).max(60),
  logoId: z.string().trim().min(1).max(40).default("custom"),
  name: z.string().trim().min(1).max(60),
  category: techCategorySchema,
  tag: z.string().trim().min(1).max(40),
  detail: z.string().trim().min(1).max(160),
})
export type ManagedTechItem = z.infer<typeof managedTechItemSchema>

export const DEFAULT_TECH_STACK_ITEMS: ManagedTechItem[] = [
  { id: "react", logoId: "react", name: "React", category: "frontend", tag: "Frontend UI", detail: "Component-driven interfaces & SPAs" },
  { id: "nextjs", logoId: "nextjs", name: "Next.js", category: "frontend", tag: "SSR & App Router", detail: "SEO-ready full-stack web apps" },
  { id: "typescript", logoId: "typescript", name: "TypeScript", category: "frontend", tag: "Type Safety", detail: "Reliable, scalable codebases" },
  { id: "tailwind", logoId: "tailwind", name: "Tailwind CSS", category: "frontend", tag: "Design System", detail: "Responsive dark & light themes" },
  { id: "vue", logoId: "vue", name: "Vue.js", category: "frontend", tag: "Frontend UI", detail: "Reactive dashboards & portals" },
  { id: "angular", logoId: "angular", name: "Angular", category: "frontend", tag: "Enterprise UI", detail: "Structured enterprise frontends" },
  { id: "nodejs", logoId: "nodejs", name: "Node.js", category: "backend", tag: "API Runtime", detail: "High-concurrency microservices" },
  { id: "python", logoId: "python", name: "Python", category: "backend", tag: "Backend & AI", detail: "FastAPI, Django & automation" },
  { id: "go", logoId: "go", name: "Go", category: "backend", tag: "Systems", detail: "Ultra-fast distributed services" },
  { id: "laravel", logoId: "laravel", name: "Laravel", category: "backend", tag: "PHP Framework", detail: "SaaS, CMS & e-commerce backends" },
  { id: "nestjs", logoId: "nestjs", name: "NestJS", category: "backend", tag: "Enterprise API", detail: "Modular TypeScript backends" },
  { id: "graphql", logoId: "graphql", name: "GraphQL", category: "backend", tag: "API Layer", detail: "Flexible typed data querying" },
  { id: "aws", logoId: "aws", name: "AWS", category: "cloud", tag: "Cloud Platform", detail: "EC2, ECS, Lambda, S3 & RDS" },
  { id: "gcp", logoId: "gcp", name: "Google Cloud", category: "cloud", tag: "Cloud Platform", detail: "Cloud Run, GKE & Vertex AI" },
  { id: "azure", logoId: "azure", name: "Microsoft Azure", category: "cloud", tag: "Enterprise Cloud", detail: "AKS, App Service & AD" },
  { id: "docker", logoId: "docker", name: "Docker", category: "cloud", tag: "Containers", detail: "Portable container workloads" },
  { id: "kubernetes", logoId: "kubernetes", name: "Kubernetes", category: "cloud", tag: "Orchestration", detail: "Auto-scaling production clusters" },
  { id: "terraform", logoId: "terraform", name: "Terraform", category: "cloud", tag: "IaC", detail: "Automated infrastructure as code" },
  { id: "postgresql", logoId: "postgresql", name: "PostgreSQL", category: "database", tag: "Relational DB", detail: "ACID-compliant core data" },
  { id: "mongodb", logoId: "mongodb", name: "MongoDB", category: "database", tag: "NoSQL", detail: "Flexible document storage" },
  { id: "mysql", logoId: "mysql", name: "MySQL", category: "database", tag: "Relational DB", detail: "High-throughput web storage" },
  { id: "redis", logoId: "redis", name: "Redis", category: "database", tag: "In-Memory Cache", detail: "Sub-ms caching & queues" },
  { id: "supabase", logoId: "supabase", name: "Supabase", category: "database", tag: "BaaS / Postgres", detail: "Realtime DB, Auth & Storage" },
  { id: "prisma", logoId: "prisma", name: "Prisma ORM", category: "database", tag: "Data Layer", detail: "Type-safe schema migrations" },
  { id: "openai", logoId: "openai", name: "OpenAI / GPT", category: "ai", tag: "LLM APIs", detail: "Copilots, vision & structured AI" },
  { id: "anthropic", logoId: "anthropic", name: "Claude AI", category: "ai", tag: "Reasoning", detail: "Long-context workflows & agents" },
  { id: "langchain", logoId: "langchain", name: "LangGraph", category: "ai", tag: "Orchestration", detail: "Multi-step tool-calling agents" },
  { id: "pytorch", logoId: "pytorch", name: "PyTorch", category: "ai", tag: "Deep Learning", detail: "Custom ML models & fine-tuning" },
  { id: "reactnative", logoId: "reactnative", name: "React Native", category: "mobile", tag: "Cross-Platform", detail: "Shared iOS & Android builds" },
  { id: "flutter", logoId: "flutter", name: "Flutter", category: "mobile", tag: "Cross-Platform", detail: "60fps native-compiled apps" },
  { id: "swift", logoId: "swift", name: "Swift (iOS)", category: "mobile", tag: "Native iOS", detail: "Polished Apple ecosystem apps" },
  { id: "kotlin", logoId: "kotlin", name: "Kotlin", category: "mobile", tag: "Native Android", detail: "Modern Android engineering" },
]

export const techStackSectionConfigSchema = z.object({
  showSection: z.boolean().default(true),
  badgeText: z.string().trim().min(1).max(80).default("Software Services & Tech Stack"),
  title: z.string().trim().min(1).max(100).default("Every Stack We Engineer With"),
  subtitle: z
    .string()
    .trim()
    .max(240)
    .default(
      "Explore our Frontend, Backend, Cloud, Database, AI, and Mobile technologies powering production products.",
    ),
  showSlider: z.boolean().default(true),
  showMarquee: z.boolean().default(true),
  items: z.array(managedTechItemSchema).default(DEFAULT_TECH_STACK_ITEMS),
})

export const managedProcessStepSchema = z.object({
  id: z.string().trim().min(1).max(40),
  number: z.string().trim().min(1).max(10),
  title: z.string().trim().min(1).max(60),
  description: z.string().trim().min(1).max(240),
  icon: processIconSchema.default("compass"),
  color: processColorSchema.default("teal"),
})
export type ManagedProcessStep = z.infer<typeof managedProcessStepSchema>

export const DEFAULT_PROCESS_STEPS: ManagedProcessStep[] = [
  { id: "discover", number: "01", title: "Discover", description: "Understand your business, goals, and requirements.", icon: "compass", color: "teal" },
  { id: "plan", number: "02", title: "Plan", description: "Define the architecture, technology, roadmap, and project scope.", icon: "map", color: "brand" },
  { id: "build", number: "03", title: "Build", description: "Design, develop, integrate, and test your solution.", icon: "code", color: "emerald" },
  { id: "launch", number: "04", title: "Launch", description: "Deploy your product and ensure everything runs smoothly.", icon: "rocket", color: "sky" },
  { id: "scale", number: "05", title: "Scale", description: "Provide ongoing improvements, maintenance, and technical support.", icon: "trending", color: "amber" },
]

export const processSectionConfigSchema = z.object({
  showSection: z.boolean().default(true),
  badgeText: z.string().trim().min(1).max(60).default("How We Work"),
  title: z.string().trim().min(1).max(100).default("Our Development Process"),
  steps: z.array(managedProcessStepSchema).default(DEFAULT_PROCESS_STEPS),
})

export const managedFaqItemSchema = z.object({
  id: z.string().trim().min(1).max(60),
  q: z.string().trim().min(1).max(200),
  a: z.string().trim().min(1).max(800),
})
export type ManagedFaqItem = z.infer<typeof managedFaqItemSchema>

export const DEFAULT_FAQ_ITEMS: ManagedFaqItem[] = [
  {
    id: "faq-timeline",
    q: "How long does a typical project take?",
    a: "A focused MVP or website usually takes 4 to 8 weeks. Larger platforms with AI, integrations, or mobile apps take longer. After a short discovery call we give you a clear timeline with milestones.",
  },
  {
    id: "faq-cost",
    q: "How much does a project cost?",
    a: "Cost depends on scope, complexity, and timeline. We offer fixed-price quotes for well-defined work and monthly rates for ongoing development. Book a free consultation and we will send a transparent estimate.",
  },
  {
    id: "faq-tech",
    q: "Which technologies do you work with?",
    a: "React, Next.js, Node.js, Python, Laravel, Flutter, and React Native, deployed on AWS, Google Cloud, or Azure. For AI work we use OpenAI, Claude, and LangGraph.",
  },
  {
    id: "faq-ownership",
    q: "Will I own the code and the product?",
    a: "Yes. Once the project is paid for, the source code and all assets belong to you. We can also sign an NDA before we discuss your idea.",
  },
  {
    id: "faq-support",
    q: "Do you offer support after launch?",
    a: "Yes. We offer maintenance and support plans covering bug fixes, updates, monitoring, and new features as your product grows.",
  },
]

export const faqSectionConfigSchema = z.object({
  showSection: z.boolean().default(true),
  badgeText: z.string().trim().min(1).max(60).default("FAQ"),
  title: z.string().trim().min(1).max(100).default("Frequently Asked Questions"),
  subtitle: z.string().trim().max(200).default("Quick answers before you get in touch."),
  items: z.array(managedFaqItemSchema).default(DEFAULT_FAQ_ITEMS),
})

export const footerBrandingConfigSchema = z.object({
  eyebrow: z.string().trim().min(1).max(80).default("Transforming Ideas into Digital Excellence"),
  tagline: z
    .string()
    .trim()
    .min(1)
    .max(280)
    .default(
      "Nexapath Technologies is a software development company that provides custom software solutions for businesses. Expert craftsmanship across AI, cloud, mobile apps, and web engineering.",
    ),
  copyrightText: z.string().trim().min(1).max(120).default("© 2026 Nexapath Technologies. All rights reserved."),
})

export const headerMenuConfigSchema = z.object({
  showHome: z.boolean().default(true),
  showAbout: z.boolean().default(true),
  showServices: z.boolean().default(true),
  showProducts: z.boolean().default(true),
  showPortfolio: z.boolean().default(true),
  showCareers: z.boolean().default(true),
  showContactButton: z.boolean().default(true),
  showNexaPos: z.boolean().default(true),
  showNexaHrms: z.boolean().default(true),
  showExploreProductsPopup: z.boolean().default(true),
  homeLabel: z.string().trim().min(1).max(30).default("Home"),
  aboutLabel: z.string().trim().min(1).max(30).default("About"),
  servicesLabel: z.string().trim().min(1).max(30).default("Services"),
  productsLabel: z.string().trim().min(1).max(30).default("Products"),
  portfolioLabel: z.string().trim().min(1).max(30).default("Portfolio"),
  careersLabel: z.string().trim().min(1).max(30).default("Careers"),
  contactLabel: z.string().trim().min(1).max(30).default("Contact"),
})
export type HeaderMenuConfig = z.infer<typeof headerMenuConfigSchema>

export const siteSectionsSchema = z.object({
  header: headerMenuConfigSchema.default({}),
  hero: heroSectionConfigSchema.default({}),
  services: servicesSectionConfigSchema.default({}),
  techStack: techStackSectionConfigSchema.default({}),
  process: processSectionConfigSchema.default({}),
  faq: faqSectionConfigSchema.default({}),
  footer: footerBrandingConfigSchema.default({}),
})

export type SiteSectionsConfig = z.infer<typeof siteSectionsSchema>

export const defaultSiteSectionsConfig: SiteSectionsConfig = siteSectionsSchema.parse({})

export function mergeSiteSectionsConfig(
  partial?: Partial<SiteSectionsConfig> | null,
): SiteSectionsConfig {
  const src = partial || {}
  return {
    header: {
      ...defaultSiteSectionsConfig.header,
      ...(src.header || {}),
    },
    hero: {
      ...defaultSiteSectionsConfig.hero,
      ...(src.hero || {}),
      slides:
        Array.isArray(src.hero?.slides) && src.hero.slides.length > 0
          ? src.hero.slides
          : defaultSiteSectionsConfig.hero.slides,
      metrics: Array.isArray(src.hero?.metrics)
        ? src.hero.metrics
        : defaultSiteSectionsConfig.hero.metrics,
    },
    services: {
      ...defaultSiteSectionsConfig.services,
      ...(src.services || {}),
      items: Array.isArray(src.services?.items)
        ? src.services.items
        : defaultSiteSectionsConfig.services.items,
    },
    techStack: {
      ...defaultSiteSectionsConfig.techStack,
      ...(src.techStack || {}),
      items: Array.isArray(src.techStack?.items)
        ? src.techStack.items
        : defaultSiteSectionsConfig.techStack.items,
    },
    process: {
      ...defaultSiteSectionsConfig.process,
      ...(src.process || {}),
      steps: Array.isArray(src.process?.steps)
        ? src.process.steps
        : defaultSiteSectionsConfig.process.steps,
    },
    faq: {
      ...defaultSiteSectionsConfig.faq,
      ...(src.faq || {}),
      items: Array.isArray(src.faq?.items)
        ? src.faq.items
        : defaultSiteSectionsConfig.faq.items,
    },
    footer: {
      ...defaultSiteSectionsConfig.footer,
      ...(src.footer || {}),
    },
  }
}
