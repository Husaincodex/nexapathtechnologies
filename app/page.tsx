import type { Metadata } from "next"
import dynamic from "next/dynamic"
import { HeroSection } from "@/components/hero-section"

const TechStackSection = dynamic(() =>
  import("@/components/tech-stack-section").then((m) => m.TechStackSection),
)
const PortfolioSection = dynamic(() =>
  import("@/components/portfolio-section").then((m) => m.PortfolioSection),
)
const ProcessSection = dynamic(() =>
  import("@/components/process-section").then((m) => m.ProcessSection),
)
const FaqSection = dynamic(() => import("@/components/faq-section").then((m) => m.FaqSection))
const TestimonialsSection = dynamic(() =>
  import("@/components/testimonials-section").then((m) => m.TestimonialsSection),
)
const CTASection = dynamic(() => import("@/components/cta-section").then((m) => m.CTASection))

export const metadata: Metadata = {
  alternates: { canonical: "/" },
}

export default function HomePage() {
  return (
    <div className="overflow-x-hidden">
      <HeroSection />
      <TechStackSection />
      <PortfolioSection />
      <ProcessSection />
      <FaqSection />
      <TestimonialsSection />
      <CTASection />
    </div>
  )
}
