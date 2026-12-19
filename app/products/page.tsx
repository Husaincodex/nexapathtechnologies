import type { Metadata } from "next"
import { NexaPathPosShowcase } from "@/components/products/nexapath-pos-showcase"

export const metadata: Metadata = {
  title: "NexaPOS | Smart Billing, LR Tracking & Credit Recovery Software – NexaPath Technologies",
  description:
    "Discover NexaPOS (NexaPath POS) by NexaPath Technologies — retail POS software with fast billing, inventory management, Transport LR tracking, partial goods receiving, and customer credit recovery.",
  keywords: [
    "NexaPOS",
    "NexaPath POS",
    "NexaPath Technologies",
    "retail POS software",
    "POS transport tracking",
    "LR tracking software",
    "goods receiving management",
    "customer credit management",
    "outstanding payment tracking",
    "credit recovery software",
    "retail management software",
  ],
  alternates: { canonical: "/products" },
}

export default function ProductsPage() {
  return <NexaPathPosShowcase />
}
