export type Service = {
  slug:
    | "ai"
    | "software-development"
    | "app-development"
    | "cloud-services"
    | "web"
    | "ecommerce"
  title: string
  description: string
  features: string[]
  image: string
  popular?: boolean
}

export const services: Service[] = [
  {
    slug: "ai",
    title: "AI Services",
    image: "/assets/services/service-ai.png",
    description: "Intelligent products, agents, and LLM workflows that automate work, surface insights, and scale decisions.",
    features: [
      "AI agents & LLM applications",
      "Machine learning models",
      "NLP and computer vision",
      "Intelligent process automation",
    ],
    popular: true,
  },
  {
    slug: "software-development",
    title: "Software Development",
    image: "/assets/portfolio/saas_platform.png",
    description: "Custom enterprise and SaaS software engineered from the ground up for reliability, security, and growth.",
    features: [
      "Custom enterprise software",
      "Multi-tenant SaaS architecture",
      "System integration & APIs",
      "Legacy software modernization",
    ],
  },
  {
    slug: "app-development",
    title: "App Development",
    image: "/assets/services/service-mobile.png",
    description: "High-performing iOS, Android, and cross-platform mobile applications with intuitive UX and real-time sync.",
    features: [
      "iOS & Android native apps",
      "React Native & Flutter apps",
      "App Store & Play Store launch",
      "Offline sync & push notifications",
    ],
  },
  {
    slug: "cloud-services",
    title: "Cloud Services",
    image: "/assets/portfolio/process_automation.png",
    description: "Resilient cloud architecture, migration, DevOps automation, and 24/7 managed infrastructure on AWS and GCP.",
    features: [
      "AWS, GCP & Azure architecture",
      "CI/CD & DevOps automation",
      "Cloud migration & scaling",
      "Monitoring, security & cost tuning",
    ],
  },
  {
    slug: "web",
    title: "Web",
    image: "/assets/services/service-web.png",
    description: "Custom websites and platforms that scale — APIs, dashboards, and cloud-hosted web applications.",
    features: [
      "Custom web applications",
      "REST and GraphQL APIs",
      "Next.js, Laravel & Vue stacks",
      "CMS and WordPress",
    ],
  },
  {
    slug: "ecommerce",
    title: "E-commerce",
    image: "/assets/services/service-ecommerce.png",
    description: "Online stores and seller tools with checkout, inventory, and admin dashboards built to convert.",
    features: [
      "WooCommerce and Laravel stores",
      "Checkout and inventory",
      "Seller and pricing tools",
      "Admin dashboards",
    ],
  },
]
