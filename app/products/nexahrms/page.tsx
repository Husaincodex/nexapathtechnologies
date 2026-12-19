import type { Metadata } from "next"
import { NexaHrmsShowcase } from "@/components/products/nexahrms-showcase"

export const metadata: Metadata = {
  title: "NexaHRMS | Employee, Attendance & HR Management Software – NexaPath Technologies",
  description:
    "Explore NexaHRMS by NexaPath Technologies. Simplify employee management, attendance tracking, leave management, payroll workflows and HR operations.",
  keywords: [
    "NexaHRMS",
    "NexaPath Technologies",
    "HRMS software",
    "human resource management system",
    "employee management software",
    "attendance management software",
    "leave management system",
    "HR software for businesses",
    "workforce management software",
  ],
  alternates: { canonical: "/products/nexahrms" },
}

export default function NexaHrmsPage() {
  return <NexaHrmsShowcase />
}
