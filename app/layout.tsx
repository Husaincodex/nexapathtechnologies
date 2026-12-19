import type React from "react"
import type { Metadata } from "next"
import Script from "next/script"
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { SiteShell } from "@/components/site-shell"
import { getCmsDataWithMeta, getDefaultCmsData } from "@/lib/cms-server"
import { siteUrl } from "@/lib/site"

export const dynamic = "force-dynamic"

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
})

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Nexapath Technologies — Transforming Ideas into Digital Excellence",
  description:
    "Transforming Ideas into Digital Excellence. Nexapath Technologies delivers custom software, mobile apps, AI services, cloud architecture, and web platforms.",
  keywords: [
    "software development",
    "custom software solutions",
    "software development company",
    "software development services",
    "software development agency",
    "AI services",
    "cloud services",
    "app development",
  ].join(", "),
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  let initialCms = getDefaultCmsData()
  let initialCmsStorage: "db" | "kv" | "repo" | "tmp" | undefined
  let initialCmsUpdatedAt = 0

  try {
    const meta = await getCmsDataWithMeta()
    initialCms = meta.data
    initialCmsStorage = meta.storage
    initialCmsUpdatedAt = meta.updatedAt
  } catch {
    // preserve default fallback cleanly
  }

  return (
    <html lang="en" suppressHydrationWarning className={`${plusJakarta.variable} ${spaceGrotesk.variable}`}>
      <head>
        <link rel="icon" type="image/png" href="/favicon.png" />
        <link rel="apple-touch-icon" href="/logo.png" />
      </head>
      <body className={plusJakarta.className}>
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-7CBBF8YY45" strategy="lazyOnload" />
        <Script id="gtag-init" strategy="lazyOnload">
          {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', 'G-7CBBF8YY45');`}
        </Script>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <SiteShell
            initialCms={initialCms}
            initialCmsStorage={initialCmsStorage}
            initialCmsUpdatedAt={initialCmsUpdatedAt}
          >
            {children}
          </SiteShell>
        </ThemeProvider>
      </body>
    </html>
  )
}
