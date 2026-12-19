import type React from "react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Contact Us | Nexapath Technologies",
  description: "Get in touch with Nexapath Technologies about your AI, cloud, app, web, or e-commerce project.",
  alternates: { canonical: "/contact" },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
