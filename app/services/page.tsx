import type { Metadata } from "next"
import { ServicesPageClient } from "@/components/services-client"

export const metadata: Metadata = {
  title: "Services | Nexapath Technologies",
  description:
    "Software development, app development, cloud services, AI services, web, and e-commerce solutions from Nexapath Technologies.",
  alternates: { canonical: "/services" },
}

export default function ServicesPage() {
  return <ServicesPageClient />
}
