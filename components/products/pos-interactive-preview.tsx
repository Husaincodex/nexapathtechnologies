"use client"

import { useEffect, useMemo, useState } from "react"
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  Boxes,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileText,
  Globe2,
  Minus,
  Package,
  Pause,
  Play,
  Plus,
  Printer,
  Receipt,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingCart,
  TrendingUp,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  POS_INDUSTRIES,
  POS_PREVIEW_PRODUCTS,
  POS_REGIONAL_TAX_MODES,
  POS_TOUR_SLIDES,
  type PosPreviewProduct,
} from "@/components/products/pos-data"
import { cn } from "@/lib/utils"

type PreviewTab = "dashboard" | "billing" | "products" | "inventory" | "reports"
type PaymentMethod = "Cash" | "UPI" | "Card" | "Split"
type HeroSlideKey = "overview" | "register" | "alerts"

const SAMPLE_TRANSACTIONS = [
  { id: "INV-2048", customer: "Walk-in Customer", method: "UPI", amount: 1879, items: 3, time: "Just now" },
  { id: "INV-2047", customer: "Rohan Enterprises", method: "Card", amount: 6980, items: 2, time: "14m ago" },
  { id: "INV-2046", customer: "Ananya Verma", method: "Cash", amount: 1199, items: 1, time: "32m ago" },
  { id: "INV-2045", customer: "Patel General Mart", method: "Split", amount: 4240, items: 5, time: "1h ago" },
] as const

const WEEKLY_CHART_BARS = [
  { day: "Mon", revenue: 32, heightPct: 48 },
  { day: "Tue", revenue: 41, heightPct: 62 },
  { day: "Wed", revenue: 37, heightPct: 55 },
  { day: "Thu", revenue: 49, heightPct: 74 },
  { day: "Fri", revenue: 58, heightPct: 88 },
  { day: "Sat", revenue: 64, heightPct: 96 },
  { day: "Sun", revenue: 46, heightPct: 70 },
] as const

const INVENTORY_MOVEMENTS = [
  { id: "MOV-91", sku: "NP-1042", product: "Wireless Barcode Scanner Pro", type: "Sale Deduction", qty: "-2", branch: "Main Store" },
  { id: "MOV-90", sku: "NP-3055", product: "Organic Arabica Coffee 500g", type: "Purchase Receive", qty: "+24", branch: "Main Store" },
  { id: "MOV-89", sku: "NP-4091", product: "Classic Cotton Polo Tee", type: "Branch Transfer", qty: "-5", branch: "West Outlet" },
  { id: "MOV-88", sku: "NP-2018", product: "Thermal Receipt Roll 80mm", type: "Stock Audit", qty: "+1", branch: "Main Store" },
] as const

function formatInr(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`
}

/**
 * Interactive hero dashboard UI styled to match NexaPath POS (#f6f6f4 + zinc + #0f766e teal-700)
 * with an interactive mini view slider across Overview, Register Shift, and Stock Alerts.
 */
export function HeroPosDashboardMockup() {
  const [heroSlide, setHeroSlide] = useState<HeroSlideKey>("overview")
  const [activeChartIdx, setActiveChartIdx] = useState<number>(5)
  const activeDay = WEEKLY_CHART_BARS[activeChartIdx]

  const slideTabs: Array<{ id: HeroSlideKey; label: string }> = [
    { id: "overview", label: "Sales Overview" },
    { id: "register", label: "Register & Tenders" },
    { id: "alerts", label: "Stock & Tax" },
  ]

  return (
    <div className="relative w-full">
      {/* Subtle POS-toned halo (Pine Teal #0f766e & neutral alabaster depth) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 rounded-3xl bg-gradient-to-tr from-teal-700/15 via-emerald-500/10 to-zinc-400/10 blur-2xl"
      />

      <div className="relative rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl shadow-zinc-950/15 overflow-hidden">
        {/* Top Window Chrome matching NexaPath POS */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
            </div>
            <span className="ml-1 text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
              NexaPath POS &mdash; Retail Point of Sale
            </span>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-zinc-200/70 dark:bg-zinc-800 p-0.5">
            {slideTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setHeroSlide(tab.id)}
                className={cn(
                  "px-2 py-1 rounded-md text-[10px] font-semibold transition-colors",
                  heroSlide === tab.id
                    ? "bg-teal-700 text-white shadow-sm"
                    : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          {/* Header + Quick Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                Main Branch · Register #01 Open
              </p>
              <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                {heroSlide === "overview" && "Today's Sales Overview (Sample Preview)"}
                {heroSlide === "register" && "Register Tenders & Split Settlements"}
                {heroSlide === "alerts" && "Inventory Alerts & Tax Breakdown"}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <a
                href="#experience-pos"
                className="inline-flex items-center gap-1 rounded-lg bg-teal-700 hover:bg-teal-800 px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors"
              >
                <ShoppingCart className="w-3 h-3" />
                POS Billing
              </a>
              <a
                href="#experience-pos"
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-[#f6f6f4] dark:bg-zinc-800 px-2.5 py-1.5 text-[11px] font-semibold text-zinc-800 dark:text-zinc-200 hover:border-teal-700 transition-colors"
              >
                <Package className="w-3 h-3 text-teal-700 dark:text-teal-400" />
                Products
              </a>
              <a
                href="#experience-pos"
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-[#f6f6f4] dark:bg-zinc-800 px-2.5 py-1.5 text-[11px] font-semibold text-zinc-800 dark:text-zinc-200 hover:border-teal-700 transition-colors"
              >
                <FileText className="w-3 h-3 text-teal-700 dark:text-teal-400" />
                GST Report
              </a>
            </div>
          </div>

          {/* SLIDE 1: OVERVIEW */}
          {heroSlide === "overview" && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 animate-hero-enter">
                <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                    Today&apos;s Revenue
                  </p>
                  <p className="mt-1 text-base sm:text-lg font-extrabold text-zinc-900 dark:text-zinc-100 tabular-nums">
                    {formatInr(14298)}
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                    <TrendingUp className="w-3 h-3" />
                    Cash / UPI / Card
                  </span>
                </div>

                <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                    Total Orders
                  </p>
                  <p className="mt-1 text-base sm:text-lg font-extrabold text-zinc-900 dark:text-zinc-100 tabular-nums">
                    18 Bills
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                    <Receipt className="w-3 h-3 text-teal-700 dark:text-teal-400" />
                    Thermal &amp; A4 ready
                  </span>
                </div>

                <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                    Products
                  </p>
                  <p className="mt-1 text-base sm:text-lg font-extrabold text-zinc-900 dark:text-zinc-100 tabular-nums">
                    {POS_PREVIEW_PRODUCTS.length} Sample SKUs
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                    <Boxes className="w-3 h-3 text-teal-700 dark:text-teal-400" />
                    GST / HSN mapped
                  </span>
                </div>

                <div className="rounded-xl border border-amber-300/80 dark:border-amber-500/30 bg-amber-50/75 dark:bg-amber-950/25 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                    Stock Alerts
                  </p>
                  <p className="mt-1 text-base sm:text-lg font-extrabold text-amber-900 dark:text-amber-200 tabular-nums">
                    3 Warnings
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                    <AlertTriangle className="w-3 h-3" />
                    2 Low · 1 Out
                  </span>
                </div>
              </div>

              <div className="grid sm:grid-cols-12 gap-3 animate-hero-enter">
                <div className="sm:col-span-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-3.5 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div>
                      <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                        Weekly Sales Trend
                      </p>
                      <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                        {activeDay.day}: Sample index {activeDay.revenue}k
                      </p>
                    </div>
                    <BarChart3 className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                  </div>

                  <div className="flex items-end justify-between gap-1.5 h-28 pt-2">
                    {WEEKLY_CHART_BARS.map((bar, idx) => {
                      const selected = idx === activeChartIdx
                      return (
                        <button
                          key={bar.day}
                          type="button"
                          onClick={() => setActiveChartIdx(idx)}
                          onMouseEnter={() => setActiveChartIdx(idx)}
                          aria-label={`Select ${bar.day} sales trend bar`}
                          className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group"
                        >
                          <div className="w-full h-20 flex items-end justify-center">
                            <div
                              style={{ height: `${bar.heightPct}%` }}
                              className={cn(
                                "w-full max-w-[22px] rounded-t-md transition-all duration-300",
                                selected
                                  ? "bg-teal-700 dark:bg-teal-400 shadow-sm"
                                  : "bg-zinc-200 dark:bg-zinc-800 group-hover:bg-teal-600/50",
                              )}
                            />
                          </div>
                          <span
                            className={cn(
                              "text-[10px] font-medium",
                              selected
                                ? "text-teal-700 dark:text-teal-300 font-bold"
                                : "text-zinc-400 dark:text-zinc-500",
                            )}
                          >
                            {bar.day}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="sm:col-span-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                      Recent Transactions
                    </p>
                    <span className="text-[10px] font-semibold text-teal-700 dark:text-teal-400">
                      Live Queue
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {SAMPLE_TRANSACTIONS.slice(0, 3).map((tx) => (
                      <div
                        key={tx.id}
                        className="flex items-center justify-between gap-2 rounded-lg bg-[#f6f6f4] dark:bg-zinc-900 px-2.5 py-1.5 text-[11px]"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                            {tx.id} · {tx.customer}
                          </p>
                          <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                            {tx.items} items · {tx.time}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">
                            {formatInr(tx.amount)}
                          </p>
                          <span className="text-[9px] font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-400">
                            {tx.method}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* SLIDE 2: REGISTER & TENDERS */}
          {heroSlide === "register" && (
            <div className="space-y-3 animate-hero-enter">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { label: "Cash Drawer", val: formatInr(5190), sub: "Opening + Sales" },
                  { label: "UPI Collections", val: formatInr(4119), sub: "Ref verified" },
                  { label: "Card Terminal", val: formatInr(4740), sub: "Settled" },
                  { label: "Credit Due", val: formatInr(2450), sub: "Recovery queued" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-3"
                  >
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-semibold">{item.label}</p>
                    <p className="text-base font-extrabold text-zinc-900 dark:text-zinc-100 mt-1 tabular-nums">{item.val}</p>
                    <p className="text-[10px] text-teal-700 dark:text-teal-400 font-medium mt-0.5">{item.sub}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-3.5 text-xs space-y-2">
                <div className="flex justify-between font-bold text-zinc-900 dark:text-zinc-100">
                  <span>Shift Reconciliation Log</span>
                  <span className="text-emerald-700 dark:text-emerald-400">Cashier Balanced</span>
                </div>
                <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  Track every cashier shift with opening float, tender split (Cash / Card / UPI / Credit), and closing notes audited by Store Managers.
                </p>
              </div>
            </div>
          )}

          {/* SLIDE 3: STOCK & TAX */}
          {heroSlide === "alerts" && (
            <div className="space-y-2.5 animate-hero-enter">
              {POS_PREVIEW_PRODUCTS.filter((p) => p.stock <= p.minStock).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">{item.name}</p>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                      SKU {item.sku} · HSN {item.hsn} · GST {item.gstRate}% · Min {item.minStock}
                    </p>
                  </div>
                  <Badge
                    className={cn(
                      "shrink-0 border-0 text-[10px]",
                      item.stock === 0 ? "bg-rose-600 text-white" : "bg-amber-600 text-white",
                    )}
                  >
                    {item.stock === 0 ? "Out of Stock" : `${item.stock} left`}
                  </Badge>
                </div>
              ))}
              <div className="rounded-xl border border-teal-700/25 bg-teal-700/5 dark:bg-teal-500/10 px-3 py-2 text-[11px] font-medium text-teal-800 dark:text-teal-300">
                Supports Intrastate CGST+SGST, Interstate IGST, and Global VAT / TRN / EIN tax rules.
              </div>
            </div>
          )}

          {/* Bottom Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
              GST Split · Multi-Branch · Immutable Audit Logs
            </span>
            <span className="font-semibold text-zinc-900 dark:text-zinc-200">
              Sample UI Preview
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * 8-Slide Interactive Feature & Screen Tour Slider for NexaPath POS.
 */
export function PosModuleShowcaseSlider() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % POS_TOUR_SLIDES.length)
    }, 5500)
    return () => window.clearInterval(timer)
  }, [paused])

  const slide = POS_TOUR_SLIDES[index]
  const prevSlide = () => setIndex((prev) => (prev - 1 + POS_TOUR_SLIDES.length) % POS_TOUR_SLIDES.length)
  const nextSlide = () => setIndex((prev) => (prev + 1) % POS_TOUR_SLIDES.length)

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="space-y-5"
    >
      {/* Top Scrollable Module Slide Selector Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {POS_TOUR_SLIDES.map((s, idx) => {
          const active = idx === index
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setIndex(idx)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold whitespace-nowrap border transition-all shrink-0",
                active
                  ? "bg-teal-700 text-white border-teal-700 shadow-md"
                  : "bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:border-teal-700/60",
              )}
            >
              <span className={cn("font-mono text-[10px]", active ? "text-teal-200" : "text-teal-700 dark:text-teal-400")}>
                {s.code}
              </span>
              <span>{s.tabLabel}</span>
            </button>
          )
        })}
      </div>

      {/* Main Carousel Stage */}
      <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl overflow-hidden">
        <div className="grid lg:grid-cols-12 items-stretch">
          {/* Left Story + Key Highlights */}
          <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6 border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4]/70 dark:bg-zinc-950/60">
            <div key={slide.id} className="space-y-4 animate-hero-enter">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-700/10 dark:bg-teal-400/15 border border-teal-700/20 dark:border-teal-400/25 px-3 py-1 text-[11px] font-bold text-teal-800 dark:text-teal-300">
                  Module {slide.code} · {slide.tabLabel}
                </span>
                <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  {slide.route}
                </span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100 leading-tight">
                {slide.title}
              </h3>

              <p className="text-sm font-semibold text-teal-700 dark:text-teal-400">
                {slide.subtitle}
              </p>

              <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {slide.description}
              </p>

              <ul className="space-y-2 pt-2">
                {slide.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs sm:text-sm text-zinc-700 dark:text-zinc-200">
                    <CheckCircle2 className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Slider Navigation Footer */}
            <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={prevSlide}
                  aria-label="Previous POS module slide"
                  className="h-9 w-9 rounded-full border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-teal-700"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={nextSlide}
                  aria-label="Next POS module slide"
                  className="h-9 w-9 rounded-full border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-teal-700"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? "Resume auto-slide" : "Pause auto-slide"}
                  className="h-8 px-2.5 text-xs text-zinc-600 dark:text-zinc-300"
                >
                  {paused ? <Play className="w-3.5 h-3.5 mr-1" /> : <Pause className="w-3.5 h-3.5 mr-1" />}
                  {paused ? "Play" : "Pause"}
                </Button>
              </div>

              <span className="font-mono text-xs font-bold text-zinc-500 dark:text-zinc-400">
                {String(index + 1).padStart(2, "0")} / {String(POS_TOUR_SLIDES.length).padStart(2, "0")}
              </span>
            </div>
          </div>

          {/* Right App Screen Card Preview */}
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 bg-zinc-950 text-zinc-100 flex flex-col justify-between gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-400" />
                <span className="text-xs font-bold tracking-wide text-zinc-200">
                  NexaPath POS · {slide.tabLabel} Screen
                </span>
              </div>
              <span className="text-[11px] font-mono text-zinc-400">
                https://nexapathpos.netlify.app{slide.route}
              </span>
            </div>

            <div key={`panel-${slide.id}`} className="space-y-4 animate-hero-enter flex-1 flex flex-col justify-center">
              {/* 3 Screen KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {slide.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl border border-zinc-800 bg-zinc-900/90 p-3.5"
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                      {m.label}
                    </p>
                    <p
                      className={cn(
                        "mt-1 text-base font-extrabold",
                        m.tone === "emerald"
                          ? "text-emerald-400"
                          : m.tone === "amber"
                            ? "text-amber-400"
                            : m.tone === "teal"
                              ? "text-teal-400"
                              : "text-zinc-100",
                      )}
                    >
                      {m.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Screen Activity / Data Table Rows */}
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/75 divide-y divide-zinc-800/80">
                {slide.rows.map((r) => (
                  <div
                    key={r.title}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-zinc-100 truncate">{r.title}</p>
                      <p className="text-[11px] text-zinc-400 truncate mt-0.5">{r.meta}</p>
                    </div>
                    <span
                      className={cn(
                        "px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0",
                        r.badgeTone === "emerald"
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          : r.badgeTone === "amber"
                            ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                            : r.badgeTone === "rose"
                              ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                              : r.badgeTone === "teal"
                                ? "bg-teal-500/20 text-teal-300 border border-teal-500/30"
                                : "bg-zinc-800 text-zinc-300 border border-zinc-700",
                      )}
                    >
                      {r.badge}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Pagination Dots */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-zinc-800">
              <div className="flex items-center gap-1.5">
                {POS_TOUR_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Go to slide ${s.tabLabel}`}
                    onClick={() => setIndex(idx)}
                    className={cn(
                      "h-2 rounded-full transition-all duration-300",
                      idx === index ? "w-7 bg-teal-400" : "w-2 bg-zinc-700 hover:bg-zinc-500",
                    )}
                  />
                ))}
              </div>
              <a
                href="https://nexapathpos.netlify.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-400 hover:text-teal-300"
              >
                Open Live Portal
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Interactive Global Region & Tax Mode Switcher (India GST, Dubai VAT, USA Sales Tax, Europe VAT).
 */
export function PosGlobalTaxSlider() {
  const [selectedId, setSelectedId] = useState<string>(POS_REGIONAL_TAX_MODES[0].id)
  const current = POS_REGIONAL_TAX_MODES.find((r) => r.id === selectedId) ?? POS_REGIONAL_TAX_MODES[0]

  return (
    <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-8 shadow-lg space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            <Globe2 className="w-4 h-4" />
            Worldwide Retail Ready
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
            One POS Platform for India, Dubai, USA &amp; Europe
          </h3>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {POS_REGIONAL_TAX_MODES.map((mode) => {
            const active = mode.id === current.id
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setSelectedId(mode.id)}
                className={cn(
                  "px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all",
                  active
                    ? "bg-teal-700 text-white border-teal-700 shadow-sm"
                    : "bg-[#f6f6f4] dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:border-teal-700",
                )}
              >
                {mode.region}
              </button>
            )
          })}
        </div>
      </div>

      <div key={current.id} className="grid md:grid-cols-3 gap-4 animate-hero-enter">
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-4">
          <p className="text-[11px] font-bold uppercase text-zinc-500 dark:text-zinc-400">Currency &amp; Format</p>
          <p className="text-lg font-extrabold text-zinc-900 dark:text-zinc-100 mt-1">{current.currency}</p>
          <p className="text-xs text-teal-700 dark:text-teal-400 font-semibold mt-1">{current.taxIdLabel}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-4">
          <p className="text-[11px] font-bold uppercase text-zinc-500 dark:text-zinc-400">Configured Tax Engine</p>
          <p className="text-base font-bold text-zinc-900 dark:text-zinc-100 mt-1">{current.taxSystem}</p>
          <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-1">{current.sampleInvoiceLine}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-4">
          <p className="text-[11px] font-bold uppercase text-zinc-500 dark:text-zinc-400">Included Workflow Support</p>
          <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-200 mt-1.5 leading-relaxed">{current.notes}</p>
        </div>
      </div>
    </div>
  )
}

/**
 * Interactive multi-tab demo console for "Experience NexaPath POS".
 * Styled in NexaPath POS (#f6f6f4 + zinc-900 + #0f766e teal-700) without touching any backend.
 */
export function InteractivePosPreview() {
  const [activeTab, setActiveTab] = useState<PreviewTab>("billing")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [cart, setCart] = useState<Array<{ product: PosPreviewProduct; qty: number }>>([
    { product: POS_PREVIEW_PRODUCTS[0], qty: 1 },
    { product: POS_PREVIEW_PRODUCTS[2], qty: 2 },
  ])
  const [discountPct, setDiscountPct] = useState(5)
  const [taxMode, setTaxMode] = useState<"CGST+SGST" | "IGST" | "VAT">("CGST+SGST")
  const [receiptMode, setReceiptMode] = useState<"Thermal 80mm" | "A4 Invoice">("Thermal 80mm")
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI")
  const [lastPreviewNotice, setLastPreviewNotice] = useState<string | null>(null)
  const [reportPeriod, setReportPeriod] = useState<"Today" | "Weekly" | "Monthly">("Weekly")

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(POS_PREVIEW_PRODUCTS.map((p) => p.category)))],
    [],
  )

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return POS_PREVIEW_PRODUCTS.filter((p) => {
      const catMatch = selectedCategory === "All" || p.category === selectedCategory
      const queryMatch =
        !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
      return catMatch && queryMatch
    })
  }, [searchQuery, selectedCategory])

  const addToCart = (product: PosPreviewProduct) => {
    if (product.stock <= 0) {
      setLastPreviewNotice(`"${product.name}" is out of stock in this sample preview.`)
      return
    }
    setLastPreviewNotice(null)
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id)
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, qty: Math.min(item.qty + 1, product.stock) }
            : item,
        )
      }
      return [...prev, { product, qty: 1 }]
    })
  }

  const updateCartQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === id
            ? { ...item, qty: Math.min(item.qty + delta, item.product.stock) }
            : item,
        )
        .filter((item) => item.qty > 0),
    )
  }

  const billSummary = useMemo(() => {
    const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.qty, 0)
    const discountAmount = Math.round((subtotal * discountPct) / 100)
    const taxableBase = Math.max(0, subtotal - discountAmount)
    const totalTax = cart.reduce((acc, item) => {
      const itemGross = item.product.price * item.qty
      const discountedShare = subtotal > 0 ? (itemGross / subtotal) * taxableBase : 0
      const effectiveRate = taxMode === "VAT" ? 5 : item.product.gstRate
      return acc + Math.round((discountedShare * effectiveRate) / 100)
    }, 0)
    const halfGst = Math.round(totalTax / 2)
    return {
      subtotal,
      discountAmount,
      totalTax,
      cgst: halfGst,
      sgst: totalTax - halfGst,
      grandTotal: taxableBase + totalTax,
      itemCount: cart.reduce((acc, item) => acc + item.qty, 0),
    }
  }, [cart, discountPct, taxMode])

  const handleSimulatedCheckout = () => {
    if (cart.length === 0) return
    setLastPreviewNotice(
      `Preview ${receiptMode} Generated (${paymentMethod} · ${formatInr(billSummary.grandTotal)}) — interactive sandbox only.`,
    )
    setCart([])
  }

  const sidebarTabs: Array<{ id: PreviewTab; label: string; icon: LucideIcon }> = [
    { id: "dashboard", label: "Dashboard", icon: TrendingUp },
    { id: "billing", label: "POS Billing", icon: ShoppingCart },
    { id: "products", label: "Products", icon: Package },
    { id: "inventory", label: "Inventory", icon: Boxes },
    { id: "reports", label: "Sales Reports", icon: BarChart3 },
  ]

  return (
    <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl shadow-zinc-950/15 overflow-hidden">
      {/* Top POS Application Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-teal-700 text-white flex items-center justify-center font-bold text-xs shadow-sm shrink-0">
            NP
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">
              NexaPath POS Workspace
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
              Branch: Main Store · Shift #04 Open · Visual UI Sandbox
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge className="rounded-full bg-teal-700/10 dark:bg-teal-400/15 text-teal-800 dark:text-teal-300 border border-teal-700/20 dark:border-teal-400/25 text-[11px] font-semibold">
            Sample Preview Only
          </Badge>
          <a
            href="https://nexapathpos.netlify.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1 text-xs font-semibold text-zinc-900 dark:text-zinc-100 hover:border-teal-700 transition-colors"
          >
            Open Live App
            <ArrowUpRight className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
          </a>
        </div>
      </div>

      {/* App Shell Body */}
      <div className="grid lg:grid-cols-12 min-h-[500px]">
        {/* Dark/Light Crisp POS Sidebar */}
        <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-3 sm:p-4">
          <p className="hidden lg:block px-2.5 pb-2 text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
            POS Modules
          </p>
          <nav
            aria-label="POS Preview Modules"
            className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {sidebarTabs.map((tab) => {
              const Icon = tab.icon
              const active = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "inline-flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-all shrink-0 text-left",
                    active
                      ? "bg-teal-700 text-white shadow-sm"
                      : "text-zinc-600 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-white",
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </nav>

          <div className="hidden lg:block mt-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 space-y-2">
            <p className="text-[11px] font-bold text-zinc-900 dark:text-zinc-100">
              Verified Capabilities
            </p>
            <ul className="space-y-1.5 text-[11px] text-zinc-600 dark:text-zinc-300">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
                CGST+SGST / IGST / VAT
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
                Hold Bills &amp; Returns
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
                Credit Recovery Ledgers
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
                Roles &amp; Audit Logs
              </li>
            </ul>
          </div>
        </aside>

        {/* Active Preview Workspace */}
        <div className="lg:col-span-9 p-4 sm:p-6 min-w-0 bg-white dark:bg-zinc-900">
          {activeTab === "dashboard" && (
            <div className="space-y-5 animate-hero-enter">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                    Business Dashboard
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Consolidated snapshot across billing, stock warnings, cash register, and collections.
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setActiveTab("billing")}
                  className="rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs"
                >
                  Open POS Billing
                </Button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: "Cash Today", value: formatInr(5190), sub: "Register reconciled" },
                  { label: "UPI & Card Today", value: formatInr(8859), sub: "Instant settlements" },
                  { label: "Credit Due", value: formatInr(2450), sub: "Recovery tracked" },
                  { label: "Gross Margin Est.", value: "31.4%", sub: "Net of expenses" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-3.5"
                  >
                    <p className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                      {stat.label}
                    </p>
                    <p className="mt-1 text-lg font-extrabold text-zinc-900 dark:text-zinc-100 tabular-nums">
                      {stat.value}
                    </p>
                    <p className="mt-0.5 text-[10px] text-teal-700 dark:text-teal-400">{stat.sub}</p>
                  </div>
                ))}
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                      Stock &amp; Threshold Warnings
                    </h4>
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                  </div>
                  <div className="space-y-2">
                    {POS_PREVIEW_PRODUCTS.filter((p) => p.stock <= p.minStock).map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-500/20 px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                            {item.name}
                          </p>
                          <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                            {item.sku} · Min {item.minStock} {item.unit}
                          </p>
                        </div>
                        <Badge
                          className={cn(
                            "shrink-0 border-0 text-[10px]",
                            item.stock === 0 ? "bg-rose-600 text-white" : "bg-amber-600 text-white",
                          )}
                        >
                          {item.stock === 0 ? "Out of Stock" : `${item.stock} left`}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                      Latest Invoices
                    </h4>
                    <Receipt className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                  </div>
                  <div className="space-y-2">
                    {SAMPLE_TRANSACTIONS.map((tx) => (
                      <div
                        key={tx.id}
                        className="flex items-center justify-between gap-2 rounded-xl bg-[#f6f6f4] dark:bg-zinc-950 px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                            {tx.id} · {tx.customer}
                          </p>
                          <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                            {tx.method} · {tx.time}
                          </p>
                        </div>
                        <span className="font-bold text-zinc-900 dark:text-zinc-100 tabular-nums shrink-0">
                          {formatInr(tx.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "billing" && (
            <div className="grid xl:grid-cols-12 gap-5 animate-hero-enter">
              <div className="xl:col-span-7 space-y-3.5 min-w-0">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search product or SKU (e.g. NP-1042)..."
                      aria-label="Search sample products"
                      className="w-full h-9 pl-9 pr-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-[#f6f6f4] dark:bg-zinc-950 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-teal-700"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={cn(
                          "px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap border transition-colors",
                          selectedCategory === cat
                            ? "bg-teal-700 text-white border-teal-700"
                            : "bg-white dark:bg-zinc-950 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:border-teal-700",
                        )}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-2.5">
                  {filteredProducts.map((product) => {
                    const out = product.stock <= 0
                    return (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => addToCart(product)}
                        className={cn(
                          "text-left rounded-2xl border p-3 transition-all flex flex-col justify-between gap-2",
                          out
                            ? "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 opacity-65 cursor-not-allowed"
                            : "border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4]/80 dark:bg-zinc-950 hover:border-teal-700 hover:shadow-md",
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="text-[10px] font-mono font-semibold text-teal-700 dark:text-teal-400">
                              {product.sku} · HSN {product.hsn} · {taxMode === "VAT" ? "5% VAT" : `${product.gstRate}% GST`}
                            </span>
                            <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 line-clamp-1 mt-0.5">
                              {product.name}
                            </p>
                          </div>
                          <span
                            className={cn(
                              "px-2 py-0.5 rounded-full text-[9px] font-bold shrink-0",
                              out
                                ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                                : product.stock <= product.minStock
                                  ? "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                                  : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
                            )}
                          >
                            {out ? "Out" : `${product.stock} in stock`}
                          </span>
                        </div>

                        <div className="flex items-center justify-between pt-1 border-t border-zinc-200/70 dark:border-zinc-800">
                          <span className="text-sm font-extrabold text-zinc-900 dark:text-zinc-100 tabular-nums">
                            {formatInr(product.price)}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 dark:text-teal-400">
                            <Plus className="w-3 h-3" />
                            Add to Bill
                          </span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="xl:col-span-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-4 flex flex-col justify-between gap-4 min-w-0">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                      Current Bill ({billSummary.itemCount} items)
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        setCart([
                          { product: POS_PREVIEW_PRODUCTS[0], qty: 1 },
                          { product: POS_PREVIEW_PRODUCTS[2], qty: 2 },
                        ])
                        setLastPreviewNotice(null)
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Reset Cart
                    </button>
                  </div>

                  {/* Tax Split & Receipt Format Switcher */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                    <div className="flex items-center gap-1">
                      {(["CGST+SGST", "IGST", "VAT"] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setTaxMode(mode)}
                          className={cn(
                            "px-2 py-1 rounded-md font-semibold border",
                            taxMode === mode
                              ? "bg-zinc-900 dark:bg-teal-700 text-white border-zinc-900 dark:border-teal-700"
                              : "bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800",
                          )}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-1">
                      {(["Thermal 80mm", "A4 Invoice"] as const).map((fmt) => (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => setReceiptMode(fmt)}
                          className={cn(
                            "px-2 py-1 rounded-md font-semibold border",
                            receiptMode === fmt
                              ? "bg-teal-700 text-white border-teal-700"
                              : "bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800",
                          )}
                        >
                          {fmt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {lastPreviewNotice && (
                    <div className="rounded-xl bg-teal-700/10 dark:bg-teal-500/15 border border-teal-700/25 px-3 py-2 text-[11px] font-medium text-teal-800 dark:text-teal-200">
                      {lastPreviewNotice}
                    </div>
                  )}

                  {cart.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 p-5 text-center text-xs text-zinc-500 dark:text-zinc-400">
                      Click any in-stock item on the left to test fast billing &amp; tax split.
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-44 overflow-y-auto pr-0.5">
                      {cart.map(({ product, qty }) => (
                        <div
                          key={product.id}
                          className="flex items-center justify-between gap-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-2.5 py-2 text-xs"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                              {product.name}
                            </p>
                            <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                              {formatInr(product.price)} × {qty}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${product.name}`}
                              onClick={() => updateCartQty(product.id, -1)}
                              className="w-6 h-6 rounded-md border border-zinc-200 dark:border-zinc-700 flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-5 text-center font-bold tabular-nums">{qty}</span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${product.name}`}
                              onClick={() => updateCartQty(product.id, 1)}
                              className="w-6 h-6 rounded-md border border-zinc-200 dark:border-zinc-700 flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-3 border-t border-zinc-200 dark:border-zinc-800 pt-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-zinc-500 dark:text-zinc-400">Bill Discount</span>
                    <div className="flex items-center gap-1">
                      {[0, 5, 10].map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => setDiscountPct(pct)}
                          className={cn(
                            "px-2 py-0.5 rounded-md font-semibold border text-[11px]",
                            discountPct === pct
                              ? "bg-teal-700 text-white border-teal-700"
                              : "bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800",
                          )}
                        >
                          {pct}%
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1 text-[11px]">
                    <div className="flex justify-between text-zinc-600 dark:text-zinc-300">
                      <span>Subtotal</span>
                      <span className="tabular-nums">{formatInr(billSummary.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                      <span>Discount ({discountPct}%)</span>
                      <span className="tabular-nums">-{formatInr(billSummary.discountAmount)}</span>
                    </div>
                    <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                      <span>{taxMode === "CGST+SGST" ? "CGST + SGST Split" : taxMode}</span>
                      <span className="tabular-nums">
                        {taxMode === "CGST+SGST"
                          ? `${formatInr(billSummary.cgst)} + ${formatInr(billSummary.sgst)}`
                          : formatInr(billSummary.totalTax)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm font-extrabold text-zinc-900 dark:text-zinc-100 pt-1 border-t border-zinc-200 dark:border-zinc-800">
                      <span>Grand Total</span>
                      <span className="tabular-nums">{formatInr(billSummary.grandTotal)}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    {(["Cash", "UPI", "Card", "Split"] as PaymentMethod[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setPaymentMethod(mode)}
                        className={cn(
                          "py-1.5 rounded-lg text-[11px] font-semibold border transition-colors",
                          paymentMethod === mode
                            ? "bg-zinc-900 text-white border-zinc-900 dark:bg-teal-700 dark:border-teal-700"
                            : "bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800",
                        )}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={cart.length === 0}
                      onClick={() =>
                        setLastPreviewNotice(`Bill held cleanly in Draft Queue (${billSummary.itemCount} items).`)
                      }
                      className="rounded-xl text-xs border-zinc-300 dark:border-zinc-700"
                    >
                      Hold Bill
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      disabled={cart.length === 0}
                      onClick={handleSimulatedCheckout}
                      className="flex-1 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold"
                    >
                      <Printer className="w-3.5 h-3.5 mr-1.5" />
                      {receiptMode.split(" ")[0]} ({paymentMethod})
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "products" && (
            <div className="space-y-4 animate-hero-enter">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                    Product Catalog &amp; Pricing
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Manage SKUs, cost margins, GST/HSN rates, barcode labels, and min stock alerts.
                  </p>
                </div>
                <span className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                  Bulk Price Update · Barcode Label Print
                </span>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#f6f6f4] dark:bg-zinc-950 text-zinc-500 dark:text-zinc-300 uppercase text-[10px]">
                    <tr>
                      <th className="px-3.5 py-2.5">SKU / HSN</th>
                      <th className="px-3.5 py-2.5">Product</th>
                      <th className="px-3.5 py-2.5">Category</th>
                      <th className="px-3.5 py-2.5">Cost / Price</th>
                      <th className="px-3.5 py-2.5">GST</th>
                      <th className="px-3.5 py-2.5">Stock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800">
                    {POS_PREVIEW_PRODUCTS.map((p) => (
                      <tr key={p.id} className="hover:bg-[#f6f6f4]/60 dark:hover:bg-zinc-800/40">
                        <td className="px-3.5 py-2.5 font-mono text-teal-700 dark:text-teal-400">
                          {p.sku} / {p.hsn}
                        </td>
                        <td className="px-3.5 py-2.5 font-semibold text-zinc-900 dark:text-zinc-100">{p.name}</td>
                        <td className="px-3.5 py-2.5 text-zinc-600 dark:text-zinc-300">{p.category}</td>
                        <td className="px-3.5 py-2.5 tabular-nums">
                          <span className="text-zinc-400">{formatInr(p.cost)} / </span>
                          <span className="font-bold text-zinc-900 dark:text-zinc-100">{formatInr(p.price)}</span>
                        </td>
                        <td className="px-3.5 py-2.5">{p.gstRate}%</td>
                        <td className="px-3.5 py-2.5">
                          <span
                            className={cn(
                              "px-2 py-0.5 rounded-full text-[10px] font-bold",
                              p.stock === 0
                                ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                                : p.stock <= p.minStock
                                  ? "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                                  : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
                            )}
                          >
                            {p.stock} {p.unit}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "inventory" && (
            <div className="space-y-4 animate-hero-enter">
              <div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                  Inventory Overview &amp; Stock Movements
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Real-time stock valuation, adjustments, inter-branch stock transfers, and expiry alerts.
                </p>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-3.5 bg-[#f6f6f4] dark:bg-zinc-950">
                  <p className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                    Inventory Cost Valuation
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-zinc-900 dark:text-zinc-100 tabular-nums">
                    {formatInr(76220)}
                  </p>
                </div>
                <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-3.5 bg-[#f6f6f4] dark:bg-zinc-950">
                  <p className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                    Expected Retail Valuation
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-teal-700 dark:text-teal-400 tabular-nums">
                    {formatInr(112647)}
                  </p>
                </div>
                <div className="rounded-2xl border border-amber-300/70 dark:border-amber-500/30 p-3.5 bg-amber-50/75 dark:bg-amber-950/25">
                  <p className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                    Attention Required
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-amber-900 dark:text-amber-200">
                    3 SKUs Flagged
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#f6f6f4] dark:bg-zinc-950 text-zinc-500 dark:text-zinc-300 uppercase text-[10px]">
                    <tr>
                      <th className="px-3.5 py-2.5">Log ID</th>
                      <th className="px-3.5 py-2.5">Product</th>
                      <th className="px-3.5 py-2.5">Movement Type</th>
                      <th className="px-3.5 py-2.5">Branch</th>
                      <th className="px-3.5 py-2.5">Qty Delta</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800">
                    {INVENTORY_MOVEMENTS.map((m) => (
                      <tr key={m.id}>
                        <td className="px-3.5 py-2.5 font-mono text-zinc-500">{m.id}</td>
                        <td className="px-3.5 py-2.5 font-semibold text-zinc-900 dark:text-zinc-100">
                          {m.product}
                        </td>
                        <td className="px-3.5 py-2.5">{m.type}</td>
                        <td className="px-3.5 py-2.5 text-zinc-500 dark:text-zinc-400">{m.branch}</td>
                        <td
                          className={cn(
                            "px-3.5 py-2.5 font-bold tabular-nums",
                            m.qty.startsWith("+")
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-amber-600 dark:text-amber-400",
                          )}
                        >
                          {m.qty}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "reports" && (
            <div className="space-y-4 animate-hero-enter">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                    Sales, Profit &amp; GST Reports
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Analyze revenue, net profit after expenses, and CGST / SGST / IGST breakdowns.
                  </p>
                </div>
                <div className="flex items-center gap-1 rounded-xl border border-zinc-200 dark:border-zinc-800 p-0.5">
                  {(["Today", "Weekly", "Monthly"] as const).map((period) => (
                    <button
                      key={period}
                      type="button"
                      onClick={() => setReportPeriod(period)}
                      className={cn(
                        "px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors",
                        reportPeriod === period
                          ? "bg-teal-700 text-white"
                          : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-900",
                      )}
                    >
                      {period}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-3.5">
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {reportPeriod} Gross Revenue (Sample)
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-zinc-900 dark:text-zinc-100 tabular-nums">
                    {reportPeriod === "Today"
                      ? formatInr(14298)
                      : reportPeriod === "Weekly"
                        ? formatInr(96420)
                        : formatInr(384900)}
                  </p>
                </div>
                <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-3.5">
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Net Profit (Gross - Expenses)
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {reportPeriod === "Today"
                      ? formatInr(3910)
                      : reportPeriod === "Weekly"
                        ? formatInr(24850)
                        : formatInr(101200)}
                  </p>
                </div>
                <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-3.5">
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    GST Tax Collected
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-teal-700 dark:text-teal-400 tabular-nums">
                    {reportPeriod === "Today"
                      ? formatInr(1715)
                      : reportPeriod === "Weekly"
                        ? formatInr(11570)
                        : formatInr(46188)}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4 space-y-3">
                <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                  Category Revenue Distribution
                </p>
                <div className="space-y-2.5 text-xs">
                  {[
                    { name: "Electronics & Hardware", pct: 46, barClass: "bg-teal-700 dark:bg-teal-400" },
                    { name: "Grocery & Fast Moving", pct: 28, barClass: "bg-emerald-600 dark:bg-emerald-400" },
                    { name: "Apparel & Lifestyle", pct: 26, barClass: "bg-zinc-800 dark:bg-zinc-400" },
                  ].map((cat) => (
                    <div key={cat.name} className="space-y-1">
                      <div className="flex justify-between font-medium">
                        <span className="text-zinc-900 dark:text-zinc-100">{cat.name}</span>
                        <span className="text-zinc-500 dark:text-zinc-400 tabular-nums">{cat.pct}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                        <div
                          style={{ width: `${cat.pct}%` }}
                          className={cn("h-full rounded-full", cat.barClass)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/**
 * Interactive Horizontal Slider showcasing retail store types powered by NexaPath POS.
 */
export function PosIndustrySlider() {
  const [selectedIdx, setSelectedIdx] = useState(0)

  const prev = () => setSelectedIdx((i) => (i - 1 + POS_INDUSTRIES.length) % POS_INDUSTRIES.length)
  const next = () => setSelectedIdx((i) => (i + 1) % POS_INDUSTRIES.length)
  const current = POS_INDUSTRIES[selectedIdx]

  return (
    <div className="space-y-6">
      {/* Horizontal Snap Pill Rail */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {POS_INDUSTRIES.map((ind, idx) => {
            const active = idx === selectedIdx
            return (
              <button
                key={ind.id}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={cn(
                  "px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border transition-all shrink-0",
                  active
                    ? "bg-zinc-900 dark:bg-teal-700 text-white border-zinc-900 dark:border-teal-700 shadow-sm"
                    : "bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:border-teal-700",
                )}
              >
                {ind.name}
              </button>
            )
          })}
        </div>

        <div className="hidden sm:flex items-center gap-1.5 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={prev}
            aria-label="Previous retail industry"
            className="h-9 w-9 rounded-full border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={next}
            aria-label="Next retail industry"
            className="h-9 w-9 rounded-full border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Spotlight Card + Neighbor Preview Track */}
      <div className="grid lg:grid-cols-12 gap-5 items-stretch">
        <div
          key={current.id}
          className="lg:col-span-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-950 text-white p-6 sm:p-8 flex flex-col justify-between gap-5 animate-hero-enter shadow-xl"
        >
          <div className="space-y-3">
            <span className="inline-block px-2.5 py-1 rounded-full bg-teal-700/30 border border-teal-500/40 text-teal-300 text-[11px] font-bold uppercase tracking-wider">
              {current.highlight}
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              {current.name}
            </h3>
            <p className="text-sm text-zinc-300 leading-relaxed">{current.summary}</p>
          </div>

          <div className="space-y-2 pt-3 border-t border-zinc-800">
            <p className="text-[11px] font-bold uppercase tracking-wider text-teal-400">
              Active Workflows Used
            </p>
            <ul className="space-y-1.5">
              {current.workflows.map((w) => (
                <li key={w} className="flex items-center gap-2 text-xs text-zinc-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-7 grid sm:grid-cols-2 gap-3">
          {POS_INDUSTRIES.map((industry, idx) => {
            const active = idx === selectedIdx
            return (
              <button
                key={industry.id}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={cn(
                  "text-left rounded-2xl border p-4 transition-all flex flex-col justify-between gap-2",
                  active
                    ? "border-teal-700 bg-teal-700/5 dark:bg-teal-500/10 ring-1 ring-teal-700/30"
                    : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-teal-700/50",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    {industry.name}
                  </span>
                  <span className="text-[10px] font-semibold text-teal-700 dark:text-teal-400 shrink-0">
                    {industry.highlight}
                  </span>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2">
                  {industry.summary}
                </p>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/**
 * Compact React UI screen previews for the 6 core NexaPath POS application screens.
 */
export function PosScreensGallery() {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-lg overflow-hidden flex flex-col">
        <div className="px-4 py-2.5 border-b border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 flex items-center justify-between">
          <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
            Business Dashboard
          </span>
          <span className="text-[10px] font-mono text-zinc-400">/</span>
        </div>
        <div className="p-4 space-y-3 flex-1">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-[#f6f6f4] dark:bg-zinc-950 p-2.5">
              <p className="text-[9px] uppercase text-zinc-500">Revenue</p>
              <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Daily / Period</p>
            </div>
            <div className="rounded-lg bg-[#f6f6f4] dark:bg-zinc-950 p-2.5">
              <p className="text-[9px] uppercase text-zinc-500">Profit Est.</p>
              <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">Live Margin</p>
            </div>
          </div>
          <div className="flex items-end gap-1.5 h-16 px-2 pt-2 rounded-xl bg-[#f6f6f4] dark:bg-zinc-950">
            {[45, 70, 52, 85, 65, 92, 78].map((h, i) => (
              <div
                key={i}
                style={{ height: `${h}%` }}
                className="flex-1 rounded-t bg-teal-700 dark:bg-teal-400 opacity-85"
              />
            ))}
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-300">
            Real-time overview of revenue, register shifts, low-stock warnings, and due reminders.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-lg overflow-hidden flex flex-col">
        <div className="px-4 py-2.5 border-b border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 flex items-center justify-between">
          <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
            <ShoppingCart className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
            POS Billing Terminal
          </span>
          <span className="text-[10px] font-mono text-zinc-400">/pos</span>
        </div>
        <div className="p-4 space-y-2.5 flex-1">
          <div className="grid grid-cols-12 gap-2 text-[10px]">
            <div className="col-span-7 space-y-1.5">
              <div className="rounded-lg bg-[#f6f6f4] dark:bg-zinc-950 px-2 py-1 text-zinc-500">
                Scan Barcode / SKU...
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-1.5 font-semibold">
                  Item #1 · 18% GST
                </div>
                <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-1.5 font-semibold">
                  Item #2 · 5% GST
                </div>
              </div>
            </div>
            <div className="col-span-5 rounded-lg bg-zinc-900 dark:bg-zinc-950 text-white p-2 flex flex-col justify-between">
              <span className="text-[9px] text-teal-400 uppercase font-bold">Checkout</span>
              <span className="font-bold">Cash / UPI / Split</span>
              <span className="inline-block rounded bg-teal-700 text-center py-0.5 text-[9px] font-semibold">
                Print A4 / 80mm
              </span>
            </div>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-300">
            Keyboard shortcuts, item &amp; bill discounts, hold drafts, and split payment collection.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-lg overflow-hidden flex flex-col">
        <div className="px-4 py-2.5 border-b border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 flex items-center justify-between">
          <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
            <Boxes className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
            Inventory Control
          </span>
          <span className="text-[10px] font-mono text-zinc-400">/inventory</span>
        </div>
        <div className="p-4 space-y-2.5 flex-1">
          <div className="space-y-1.5 text-[10px]">
            <div className="flex items-center justify-between rounded-lg bg-amber-50 dark:bg-amber-950/30 px-2.5 py-1.5">
              <span className="font-semibold text-amber-900 dark:text-amber-300">Low Stock Warning</span>
              <span className="font-bold text-amber-700 dark:text-amber-300">Threshold Alert</span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-[#f6f6f4] dark:bg-zinc-950 px-2.5 py-1.5">
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">Inter-Branch Transfer</span>
              <span className="text-teal-700 dark:text-teal-400 font-semibold">Audit Trail</span>
            </div>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-300">
            Stock adjustments, expiry monitoring, valuation metrics, and branch-to-branch transfers.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-lg overflow-hidden flex flex-col">
        <div className="px-4 py-2.5 border-b border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 flex items-center justify-between">
          <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
            <Package className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
            Products &amp; Barcodes
          </span>
          <span className="text-[10px] font-mono text-zinc-400">/products</span>
        </div>
        <div className="p-4 space-y-2.5 flex-1">
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-2.5 space-y-1.5 text-[10px]">
            <div className="flex justify-between font-bold text-zinc-900 dark:text-zinc-100">
              <span>SKU · Brand · Category</span>
              <span className="text-teal-700 dark:text-teal-400">HSN + GST%</span>
            </div>
            <div className="flex justify-between text-zinc-500">
              <span>Bulk Selling Price Update</span>
              <span>Label Print</span>
            </div>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-300">
            Central product directory with batch numbers, tax tiers, barcode label printing, and pricing rules.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-lg overflow-hidden flex flex-col">
        <div className="px-4 py-2.5 border-b border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 flex items-center justify-between">
          <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
            <BarChart3 className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
            Analytics &amp; GST Reports
          </span>
          <span className="text-[10px] font-mono text-zinc-400">/reports/gst</span>
        </div>
        <div className="p-4 space-y-2.5 flex-1">
          <div className="grid grid-cols-3 gap-1.5 text-center text-[10px]">
            <div className="rounded-lg bg-teal-700/10 dark:bg-teal-500/15 p-2 font-semibold text-teal-800 dark:text-teal-300">
              CGST
            </div>
            <div className="rounded-lg bg-teal-700/10 dark:bg-teal-500/15 p-2 font-semibold text-teal-800 dark:text-teal-300">
              SGST
            </div>
            <div className="rounded-lg bg-zinc-100 dark:bg-zinc-800 p-2 font-semibold text-zinc-800 dark:text-zinc-200">
              IGST / VAT
            </div>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-300">
            Taxable turnover reports, net profit after expenses, and CSV/JSON exports.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-lg overflow-hidden flex flex-col">
        <div className="px-4 py-2.5 border-b border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 flex items-center justify-between">
          <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
            Customers &amp; Credit Recovery
          </span>
          <span className="text-[10px] font-mono text-zinc-400">/customers</span>
        </div>
        <div className="p-4 space-y-2.5 flex-1">
          <div className="flex items-center justify-between rounded-xl bg-[#f6f6f4] dark:bg-zinc-950 p-2.5 text-[10px]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-900 dark:text-zinc-100">
              <Wallet className="w-3.5 h-3.5 text-emerald-600" />
              Credit Ledger &amp; Targets
            </span>
            <span className="inline-flex items-center gap-1 text-teal-700 dark:text-teal-400 font-semibold">
              <CreditCard className="w-3 h-3" />
              Due Alerts
            </span>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-300">
            Lifetime purchase logs, loyalty balances, credit limits, and monthly collection tracking.
          </p>
        </div>
      </div>
    </div>
  )
}
