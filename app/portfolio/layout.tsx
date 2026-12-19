import type React from "react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Portfolio | Nexapath Technologies",
  description: "Selected Nexapath Technologies projects across AI, cloud, web, and e-commerce.",
  alternates: { canonical: "/portfolio" },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
