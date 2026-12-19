import type { Metadata } from "next"
import { AdminDashboard } from "@/components/admin-dashboard"

export const metadata: Metadata = {
  title: "Admin | Nexapath Technologies",
  description:
    "Transforming Ideas into Digital Excellence — Manage portfolio projects, career openings, About Us team members, and client testimonials.",
  robots: { index: false, follow: false },
}

export default function AdminPage() {
  return <AdminDashboard />
}
