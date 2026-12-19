import type { Metadata } from "next"
import { AboutPageClient } from "@/components/about-client"

export const metadata: Metadata = {
  title: "About Us | Nexapath Technologies",
  description:
    "Learn about Nexapath Technologies — our story, core values, leadership team, global presence, and AI-first software engineering.",
  alternates: { canonical: "/about" },
}

export default function AboutPage() {
  return <AboutPageClient />
}
