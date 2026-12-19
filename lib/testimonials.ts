export type Testimonial = {
  id: number
  name: string
  role: string
  location: string
  avatar: string
  rating: number
  service: string
  text: string
  project: string
}

export const testimonials: Testimonial[] = [
  {
    id: 1,
    name: "Priya Nair",
    role: "Head of Product",
    location: "Singapore",
    avatar: "/assets/testimonials/priya-nair.jpg?v=2",
    rating: 5,
    service: "AI",
    text: "Nexapath Technologies built an AI layer that automated document review and surfaced decisions our team used to make by hand. The models were production-ready, well documented, and easy for our staff to trust.",
    project: "Intelligent automation platform",
  },
  {
    id: 2,
    name: "Daniel Okonkwo",
    role: "CTO",
    location: "London",
    avatar: "/assets/testimonials/daniel-okonkwo.jpg?v=2",
    rating: 5,
    service: "Cloud & DevOps",
    text: "From zero-downtime cloud migration to automated CI/CD pipelines, Nexapath Technologies rebuilt our AWS infrastructure for speed and reliability. Our deployment cycles are 3x faster and monthly cloud costs dropped noticeably.",
    project: "Cloud migration & DevOps automation",
  },
  {
    id: 3,
    name: "Yuki Tanaka",
    role: "Engineering Manager",
    location: "Tokyo",
    avatar: "/assets/testimonials/yuki-tanaka.jpg?v=2",
    rating: 5,
    service: "Web",
    text: "We needed a custom web platform with APIs, dashboards, and cloud hosting that would scale. Nexapath Technologies delivered a clean Laravel and Vue system on AWS, with clear code and a launch that stayed stable under real traffic.",
    project: "Cloud web platform",
  },
  {
    id: 4,
    name: "Sofia Alvarez",
    role: "Founder",
    location: "Miami",
    avatar: "/assets/testimonials/sofia-alvarez.jpg?v=2",
    rating: 5,
    service: "E-commerce",
    text: "Our store, checkout, and seller tools finally work as one product. Nexapath Technologies rebuilt the catalog, inventory, and admin dashboard so we convert more orders without fighting the backend every week.",
    project: "E-commerce store & seller tools",
  },
  {
    id: 5,
    name: "Marisol Vega",
    role: "Head of Operations",
    location: "Mexico City",
    avatar: "/assets/testimonials/marisol-vega.jpg",
    rating: 5,
    service: "Automation",
    text: "Intake, document routing, and handoffs used to eat half the week. Nexapath Technologies automated those workflows so the team only touches exceptions. We recovered hours every day without ripping out the systems we already had.",
    project: "Business process automation",
  },
]
