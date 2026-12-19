"use client"

import type { ReactNode } from "react"
import dynamic from "next/dynamic"
import { usePathname } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { SitePreloader } from "@/components/site-preloader"
import type { CmsData } from "@/lib/cms-types"
import { CmsProvider, type ClientCmsStorageMode } from "@/lib/use-cms"

const Footer = dynamic(() => import("@/components/footer").then((m) => m.Footer))
const CookieConsent = dynamic(
  () => import("@/components/cookie-consent").then((m) => m.CookieConsent),
  { ssr: false },
)
const AiChatWidget = dynamic(
  () => import("@/components/ai-chat-widget").then((m) => m.AiChatWidget),
  { ssr: false },
)
const ProductShowcasePopup = dynamic(
  () => import("@/components/product-showcase-popup").then((m) => m.ProductShowcasePopup),
  { ssr: false },
)

export function SiteShell({
  children,
  initialCms,
  initialCmsStorage,
  initialCmsUpdatedAt = 0,
}: {
  children: ReactNode
  initialCms?: CmsData
  initialCmsStorage?: ClientCmsStorageMode
  initialCmsUpdatedAt?: number
}) {
  const pathname = usePathname()
  const isAdmin = Boolean(pathname?.startsWith("/admin"))

  return (
    <CmsProvider
      initialCms={initialCms}
      initialStorage={initialCmsStorage}
      initialUpdatedAt={initialCmsUpdatedAt}
    >
      {isAdmin ? (
        <div className="min-h-screen bg-slate-50 dark:bg-[#040E14]">
          <main>{children}</main>
        </div>
      ) : (
        <div className="min-h-screen overflow-x-clip bg-gradient-to-br from-teal-50/70 via-white to-cyan-50/50 dark:from-[#040E14] dark:via-brand-950 dark:to-[#071B24]">
          <SitePreloader />
          <Navbar />
          <main>{children}</main>
          <Footer />
          <CookieConsent />
          <ProductShowcasePopup />
          <AiChatWidget />
        </div>
      )}
    </CmsProvider>
  )
}
