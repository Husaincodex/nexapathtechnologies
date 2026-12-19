"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

const CONSENT_KEY = "nexapath-cookie-consent"

type ConsentChoice = "accepted" | "declined"

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

function updateAnalyticsConsent(choice: ConsentChoice) {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("consent", "update", {
      analytics_storage: choice === "accepted" ? "granted" : "denied",
    })
  }
}

export function CookieConsent() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CONSENT_KEY) as ConsentChoice | null
      if (saved === "accepted" || saved === "declined") {
        updateAnalyticsConsent(saved)
        setVisible(false)
      } else {
        setVisible(true)
      }
    } catch {
      setVisible(true)
    }
  }, [])

  const handleChoice = (choice: ConsentChoice) => {
    try {
      window.localStorage.setItem(CONSENT_KEY, choice)
    } catch {
      // ignore storage errors in restricted browsing contexts
    }
    updateAnalyticsConsent(choice)
    setVisible(false)
  }

  if (!visible) return null

  return (
    <aside
      role="dialog"
      aria-label="Cookie consent"
      className="fixed z-50 inset-x-4 bottom-4 sm:inset-x-auto sm:left-6 sm:bottom-6 sm:w-[390px] animate-hero-enter"
    >
      <div className="rounded-3xl bg-white/95 dark:bg-brand-950/95 backdrop-blur-xl border border-teal-200/80 dark:border-teal-400/25 shadow-2xl shadow-teal-950/15 dark:shadow-black/50 p-6">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-teal-600 dark:text-cyan-400 mb-2">
          Cookies
        </p>
        <h2 className="text-xl font-bold text-brand-950 dark:text-white mb-2.5 tracking-tight">
          We value your privacy
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
          We use cookies to run this site and understand how it&apos;s used. You can accept all cookies or decline
          non-essential ones. See our{" "}
          <Link
            href="/privacy"
            className="font-semibold text-teal-600 dark:text-cyan-400 hover:underline underline-offset-2"
          >
            privacy &amp; cookie policy
          </Link>
          .
        </p>

        <div className="grid grid-cols-2 gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleChoice("declined")}
            className="rounded-full h-11 font-semibold border-slate-200 dark:border-white/15 bg-white dark:bg-brand-900/60 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/10"
          >
            Decline
          </Button>
          <Button
            type="button"
            onClick={() => handleChoice("accepted")}
            className="rounded-full h-11 font-semibold bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 hover:from-brand-950 hover:via-teal-800 hover:to-cyan-700 text-white shadow-md shadow-teal-600/25"
          >
            Accept all
          </Button>
        </div>
      </div>
    </aside>
  )
}
