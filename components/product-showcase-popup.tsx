"use client"

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  Loader2,
  ShoppingCart,
  Smartphone,
  X,
} from "lucide-react"
import logo from "@/public/logo.png"
import { CountryFlag } from "@/components/country-flag"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  sanitizeInquiryText,
  validateInquiryMobile,
} from "@/lib/product-inquiries-types"
import type { CountryFlagCode } from "@/lib/world-clocks"

const SESSION_DISMISSED_KEY = "nexapath-product-popup-dismissed"
const OPEN_SHOWCASE_EVENT = "nexapath:open-product-showcase"

type CountryDialOption = {
  code: CountryFlagCode
  name: string
  dialCode: string
}

const COUNTRY_DIAL_OPTIONS: readonly CountryDialOption[] = [
  { code: "in", name: "India", dialCode: "+91" },
  { code: "ae", name: "UAE", dialCode: "+971" },
  { code: "kw", name: "Kuwait", dialCode: "+965" },
  { code: "sa", name: "Saudi Arabia", dialCode: "+966" },
  { code: "qa", name: "Qatar", dialCode: "+974" },
  { code: "bh", name: "Bahrain", dialCode: "+973" },
  { code: "om", name: "Oman", dialCode: "+968" },
  { code: "gb", name: "United Kingdom", dialCode: "+44" },
  { code: "us", name: "United States", dialCode: "+1" },
  { code: "ca", name: "Canada", dialCode: "+1" },
  { code: "sg", name: "Singapore", dialCode: "+65" },
  { code: "au", name: "Australia", dialCode: "+61" },
  { code: "de", name: "Germany", dialCode: "+49" },
]

const SHOWCASE_PILLARS = [
  {
    icon: ShoppingCart,
    title: "Fast POS & GST Billing",
    subtitle: "Barcode scan, normal billing & instant receipts",
  },
  {
    icon: BarChart3,
    title: "Smart Business Analytics",
    subtitle: "Real-time inventory alerts, purchases & reports",
  },
  {
    icon: Smartphone,
    title: "Access Anytime, Anywhere",
    subtitle: "Customers, credit recovery & LR tracking",
  },
] as const

function createSubmissionToken(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID()
  }
  return `sub-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function openProductShowcasePopup(source = "Explore Our Products"): void {
  if (typeof window === "undefined") return
  window.dispatchEvent(
    new CustomEvent<{ source?: string }>(OPEN_SHOWCASE_EVENT, {
      detail: { source },
    }),
  )
}

export function ProductShowcasePopup() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [triggerSource, setTriggerSource] = useState("Website Popup")

  // Clean user-friendly demo form matching reference layout
  const [fullName, setFullName] = useState("")
  const [businessName, setBusinessName] = useState("")
  const [countryIndex, setCountryIndex] = useState(0) // Defaults to India (+91)
  const [contactNumber, setContactNumber] = useState("")
  const [city, setCity] = useState("")
  const [consentChecked, setConsentChecked] = useState(true)
  const [websiteHoneypot, setWebsiteHoneypot] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [errorText, setErrorText] = useState("")
  const [successData, setSuccessData] = useState<{
    message: string
    referenceId: string
  } | null>(null)

  const inFlightRef = useRef(false)
  const submissionTokenRef = useRef<string>(createSubmissionToken())
  const nameInputRef = useRef<HTMLInputElement | null>(null)

  const selectedCountry = COUNTRY_DIAL_OPTIONS[countryIndex] ?? COUNTRY_DIAL_OPTIONS[0]

  const markSessionDismissed = useCallback(() => {
    try {
      window.sessionStorage.setItem(SESSION_DISMISSED_KEY, "1")
    } catch {
      // ignore storage errors in restricted contexts
    }
  }, [])

  const closePopup = useCallback(() => {
    markSessionDismissed()
    setOpen(false)
  }, [markSessionDismissed])

  // Manual reopen ("Explore Our Products")
  useEffect(() => {
    const onManualOpen = (event: Event) => {
      const custom = event as CustomEvent<{ source?: string }>
      setTriggerSource(custom.detail?.source || "Explore Our Products")
      setErrorText("")
      setOpen(true)
    }
    window.addEventListener(OPEN_SHOWCASE_EVENT, onManualOpen)
    return () => window.removeEventListener(OPEN_SHOWCASE_EVENT, onManualOpen)
  }, [])

  // Auto-open once per browser session after initial load delay
  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return
    try {
      if (window.sessionStorage.getItem(SESSION_DISMISSED_KEY) === "1") {
        return
      }
    } catch {
      // continue cleanly
    }

    const delayMs = 3400
    const timer = window.setTimeout(() => {
      try {
        if (window.sessionStorage.getItem(SESSION_DISMISSED_KEY) === "1") return
        if (document.querySelector('[role="dialog"][aria-modal="true"]')) return
        window.sessionStorage.setItem(SESSION_DISMISSED_KEY, "1")
      } catch {
        // ignore
      }
      setTriggerSource("Website Popup")
      setOpen(true)
    }, delayMs)

    return () => window.clearTimeout(timer)
  }, [pathname])

  // Lock body scroll & close on Escape while open
  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closePopup()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [open, closePopup])

  const formatCombinedPhone = (): string => {
    const raw = contactNumber.trim()
    if (!raw) return ""
    if (raw.startsWith("+")) return raw
    const bareDigits = raw.replace(/\D/g, "")
    if (!bareDigits) return raw
    // If India (+91) selected and user typed leading 0 or 91 + 10 digits, avoid double-prefixing
    if (selectedCountry.dialCode === "+91") {
      if (bareDigits.length === 12 && bareDigits.startsWith("91")) {
        return `+${bareDigits}`
      }
      if (bareDigits.length === 11 && bareDigits.startsWith("0")) {
        return `+91 ${bareDigits.slice(1)}`
      }
    }
    return `${selectedCountry.dialCode} ${raw}`
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (inFlightRef.current || submitting) return

    setErrorText("")

    const cleanedName = sanitizeInquiryText(fullName, 100)
    if (cleanedName.length < 2) {
      setErrorText("Please enter your name (at least 2 characters).")
      nameInputRef.current?.focus()
      return
    }

    const combinedPhone = formatCombinedPhone()
    const phoneValidation = validateInquiryMobile(combinedPhone)
    if (!phoneValidation.valid) {
      setErrorText(phoneValidation.error || "Please enter a valid contact number.")
      return
    }

    if (!consentChecked) {
      setErrorText("Please confirm consent so our team can contact you regarding NexaPOS.")
      return
    }

    inFlightRef.current = true
    setSubmitting(true)

    try {
      const response = await fetch("/api/product-inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: cleanedName,
          businessName: sanitizeInquiryText(businessName, 120),
          city: sanitizeInquiryText(city, 100),
          mobileNumber: combinedPhone,
          product: "NexaPOS",
          source: triggerSource || "Website Popup",
          sourcePage: pathname || "/",
          submissionToken: submissionTokenRef.current,
          website: websiteHoneypot,
        }),
      })

      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean
        saved?: boolean
        referenceId?: string
        message?: string
        error?: string
      } | null

      if (!response.ok || !payload?.ok || !payload?.saved) {
        throw new Error(
          payload?.error || "Unable to save your inquiry right now. Please try again.",
        )
      }

      markSessionDismissed()
      setSuccessData({
        referenceId: payload.referenceId || "Received",
        message:
          payload.message ||
          "Thank you for your interest in NexaPOS! Our team will contact you shortly.",
      })
      setFullName("")
      setBusinessName("")
      setContactNumber("")
      setCity("")
    } catch (err) {
      setErrorText(
        err instanceof Error
          ? err.message
          : "Unable to submit your inquiry right now. Please try again.",
      )
    } finally {
      inFlightRef.current = false
      setSubmitting(false)
    }
  }

  const handleResetFormForAnother = () => {
    submissionTokenRef.current = createSubmissionToken()
    setSuccessData(null)
    setErrorText("")
    window.setTimeout(() => nameInputRef.current?.focus(), 60)
  }

  if (!open || pathname?.startsWith("/admin")) {
    return null
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-showcase-title"
      onClick={closePopup}
      className="fixed inset-0 z-[95] flex items-start sm:items-center justify-center bg-brand-950/65 backdrop-blur-md p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[900px] my-auto overflow-hidden rounded-2xl sm:rounded-3xl bg-white dark:bg-brand-950 shadow-[0_24px_80px_rgba(3,16,21,0.45)] border border-white/60 dark:border-teal-400/20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* LEFT PANEL: Clean Brand Gradient + 3 Translucent Feature Cards */}
          <div className="lg:col-span-5 relative flex flex-col justify-between p-6 sm:p-8 text-white bg-gradient-to-br from-[#062129] via-[#0d9488] to-[#0284c7] overflow-hidden">
            {/* Soft ambient light circles */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-cyan-300/20 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-teal-300/15 blur-2xl"
            />

            <div className="relative space-y-5">
              {/* Demo Available Pill */}
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 px-3.5 py-1 text-xs font-semibold text-white">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
                <span>Demo available now</span>
              </div>

              {/* Headline & Intro */}
              <div className="space-y-2.5">
                <h2
                  id="product-showcase-title"
                  className="font-display text-2xl sm:text-[28px] font-extrabold leading-[1.18] tracking-tight text-white"
                >
                  Manage Your Business with Ease
                </h2>
                <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                  Simplify billing, inventory, purchases &amp; reports from one smart NexaPOS platform.
                </p>
              </div>

              {/* 3 Clean Stacked Feature Cards matching Reference */}
              <div className="space-y-2.5 pt-1">
                {SHOWCASE_PILLARS.map((item) => (
                  <div
                    key={item.title}
                    className="flex items-center gap-3.5 rounded-xl border border-white/20 bg-white/10 backdrop-blur-sm px-3.5 py-3 transition-colors hover:bg-white/15"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/15 border border-white/20 text-white">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white leading-snug">{item.title}</p>
                      <p className="text-[11px] text-white/80 leading-snug">{item.subtitle}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Brand & Explore Link */}
            <div className="relative mt-6 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs text-white/90">
              <div className="flex items-center gap-2 min-w-0">
                <img
                  src={logo.src}
                  alt="NexaPath Technologies Logo"
                  width={22}
                  height={22}
                  className="h-5 w-5 rounded-full object-cover ring-1 ring-white/40 shrink-0"
                />
                <span className="font-semibold truncate">Powered by NexaPath Technologies</span>
              </div>
              <Link
                href="/products"
                onClick={closePopup}
                className="inline-flex items-center gap-1 font-bold text-cyan-200 hover:text-white transition-colors shrink-0"
              >
                Explore NexaPOS
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* RIGHT PANEL: Clean, Airy Form */}
          <div className="lg:col-span-7 relative p-6 sm:p-8 lg:p-9 bg-white dark:bg-brand-950 flex flex-col justify-center">
            {/* Top-right floating pill + Close button */}
            <div className="flex items-center justify-between sm:justify-end gap-2 mb-4 sm:mb-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-100 dark:border-white/10 bg-white dark:bg-brand-900 shadow-[0_6px_22px_rgba(13,148,136,0.12)] px-3.5 py-1.5 text-[11px] font-semibold text-brand-950 dark:text-white">
                <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                <span>NexaPOS · Smart Retail &amp; GST Suite</span>
              </div>

              <button
                type="button"
                onClick={closePopup}
                aria-label="Close demo popup"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white transition-colors shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {successData ? (
              <div className="text-center space-y-4 py-8 animate-hero-enter">
                <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-300/70 dark:border-emerald-400/30">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <div className="space-y-2 max-w-md mx-auto">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/10 border border-teal-300/60 dark:border-teal-400/25 px-3 py-0.5 text-[11px] font-bold text-teal-800 dark:text-cyan-300">
                    Inquiry ID: {successData.referenceId}
                  </span>
                  <h3 className="font-display text-2xl font-extrabold text-brand-950 dark:text-white">
                    Demo Request Confirmed!
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {successData.message}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
                  <Button
                    asChild
                    onClick={closePopup}
                    className="w-full sm:w-auto rounded-xl bg-gradient-to-r from-[#0f766e] via-[#0d9488] to-[#0284c7] text-white font-semibold px-6 h-11"
                  >
                    <Link href="/products">
                      Explore NexaPOS
                      <ArrowRight className="ml-1.5 h-4 w-4" />
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleResetFormForAnother}
                    className="w-full sm:w-auto rounded-xl border-slate-200 dark:border-white/15 h-11 px-5 text-xs font-semibold"
                  >
                    Submit Another Inquiry
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-teal-600 dark:text-cyan-400 mb-1">
                    Schedule a Demo
                  </p>
                  <h3 className="font-display text-2xl sm:text-[28px] font-extrabold tracking-tight text-brand-950 dark:text-white">
                    Simplify, Automate &amp; Grow
                  </h3>
                </div>

                {/* Honeypot anti-bot field */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="popup-inquiry-website">Website</label>
                  <input
                    id="popup-inquiry-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={websiteHoneypot}
                    onChange={(e) => setWebsiteHoneypot(e.target.value)}
                  />
                </div>

                {errorText && (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-200 dark:border-rose-500/35 bg-rose-50 dark:bg-rose-950/35 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-200"
                  >
                    {errorText}
                  </div>
                )}

                {/* Row 1: Your Name + Business Name */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="popup-inquiry-name"
                      className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200"
                    >
                      Your Name <span className="text-rose-500">*</span>
                    </label>
                    <Input
                      ref={nameInputRef}
                      id="popup-inquiry-name"
                      name="fullName"
                      type="text"
                      required
                      maxLength={100}
                      autoComplete="name"
                      disabled={submitting}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Name *"
                      className="h-11 rounded-xl bg-white dark:bg-brand-900/60 border-slate-200 dark:border-white/15 focus-visible:ring-teal-500 text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="popup-inquiry-business"
                      className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200"
                    >
                      Business Name
                    </label>
                    <Input
                      id="popup-inquiry-business"
                      name="businessName"
                      type="text"
                      maxLength={120}
                      autoComplete="organization"
                      disabled={submitting}
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Business Name (Optional)"
                      className="h-11 rounded-xl bg-white dark:bg-brand-900/60 border-slate-200 dark:border-white/15 focus-visible:ring-teal-500 text-sm"
                    />
                  </div>
                </div>

                {/* Row 2: Contact Number with Country Flag + Dial Code Selector */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="popup-inquiry-phone"
                    className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200"
                  >
                    Contact Number <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex items-stretch h-11 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-brand-900/60 focus-within:ring-2 focus-within:ring-teal-500 overflow-hidden">
                    <div className="relative flex items-center gap-1.5 px-3 bg-slate-50/90 dark:bg-brand-900 border-r border-slate-200 dark:border-white/15 shrink-0">
                      <CountryFlag flagCode={selectedCountry.code} label={selectedCountry.name} className="w-6 h-4" />
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        {selectedCountry.dialCode}
                      </span>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                      <select
                        aria-label="Select country dial code"
                        disabled={submitting}
                        value={countryIndex}
                        onChange={(e) => setCountryIndex(Number(e.target.value))}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      >
                        {COUNTRY_DIAL_OPTIONS.map((opt, idx) => (
                          <option key={`${opt.code}-${opt.dialCode}`} value={idx}>
                            {opt.name} ({opt.dialCode})
                          </option>
                        ))}
                      </select>
                    </div>

                    <input
                      id="popup-inquiry-phone"
                      name="mobileNumber"
                      type="tel"
                      inputMode="tel"
                      required
                      maxLength={24}
                      autoComplete="tel-national"
                      disabled={submitting}
                      value={contactNumber}
                      onChange={(e) => setContactNumber(e.target.value)}
                      placeholder="Contact Number *"
                      className="flex-1 min-w-0 bg-transparent px-3.5 text-sm text-brand-950 dark:text-white placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Row 3: City */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="popup-inquiry-city"
                    className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200"
                  >
                    City
                  </label>
                  <Input
                    id="popup-inquiry-city"
                    name="city"
                    type="text"
                    maxLength={100}
                    autoComplete="address-level2"
                    disabled={submitting}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City (Optional)"
                    className="h-11 rounded-xl bg-white dark:bg-brand-900/60 border-slate-200 dark:border-white/15 focus-visible:ring-teal-500 text-sm"
                  />
                </div>

                {/* Consent Checkbox */}
                <label className="flex items-start gap-2.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400 cursor-pointer pt-0.5">
                  <input
                    type="checkbox"
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500 accent-teal-600 shrink-0"
                  />
                  <span>
                    I agree that NexaPath Technologies may contact me via calls, SMS, or messages regarding
                    NexaPOS products, demos, and services.
                  </span>
                </label>

                {/* Primary Submit CTA matching Reference */}
                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 rounded-xl bg-gradient-to-r from-[#0f766e] via-[#0d9488] to-[#0284c7] hover:from-[#0a3a44] hover:via-[#0f766e] hover:to-[#0369a1] text-white text-sm sm:text-base font-bold shadow-[0_12px_28px_rgba(13,148,136,0.28)] transition-all"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting Inquiry...
                    </>
                  ) : (
                    "Submit Inquiry"
                  )}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
