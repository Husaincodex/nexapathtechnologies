"use client"

import { useState } from "react"
import {
  AlertCircle,
  Bell,
  Boxes,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  History,
  IndianRupee,
  MapPin,
  Minus,
  PackageCheck,
  Plus,
  Receipt,
  RotateCcw,
  ShieldCheck,
  Truck,
  UserCheck,
  Wallet,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Reveal } from "@/components/reveal"
import { cn } from "@/lib/utils"

const TRANSPORT_CAPABILITIES = [
  "Record LR (Lorry Receipt) numbers",
  "Track transport companies and dispatchers",
  "Track incoming goods from multiple cities",
  "Record origin and destination cities",
  "Track total cartons per shipment",
  "Record cartons received in each partial delivery",
  "Monitor remaining pending cartons clearly",
  "Not Received, Partially Received & Fully Received statuses",
  "Maintain complete goods receiving history",
  "Record who created the LR and who received stock",
  "Link transport charges directly to Expenses",
  "Handle expense retention or reversal on qty corrections",
  "Role-based permission controls on LR & receiving edits",
] as const

const CREDIT_RECOVERY_CAPABILITIES = [
  "Track customer outstanding credit balances",
  "Maintain customer-wise credit ledgers & records",
  "Track pending invoices with invoice-level dues",
  "Record full and partial customer payments",
  "View total outstanding, paid & remaining amounts",
  "Maintain full payment recovery history",
  "Track payment collection dates & follow-up reminders",
  "Monitor overdue bills and follow-up schedules",
  "Filter customers by outstanding amount or overdue status",
  "Seamlessly integrate with Customer CRM & POS billing",
] as const

const TRANSPORT_BENEFITS = [
  { label: "Track incoming goods", detail: "Full visibility from LR creation to store receipt", icon: Truck },
  { label: "Monitor pending cartons", detail: "See arrived vs remaining cartons at a glance", icon: Boxes },
  { label: "Manage transport companies", detail: "Log carrier, origin & destination routes", icon: MapPin },
  { label: "Connect transport expenses", detail: "Link freight costs straight into Expenses", icon: Receipt },
  { label: "Maintain receiving history", detail: "Audit creator, receiver & adjustment logs", icon: History },
] as const

const CREDIT_BENEFITS = [
  { label: "Track customer dues", detail: "Live party-wise balances across invoices", icon: Wallet },
  { label: "Manage partial payments", detail: "Record installments without closing early", icon: IndianRupee },
  { label: "Monitor overdue bills", detail: "Spot overdue & high-balance accounts quickly", icon: AlertCircle },
  { label: "Maintain payment history", detail: "Chronological receipt & recovery timeline", icon: ClipboardCheck },
  { label: "Simplify follow-ups", detail: "Clear follow-up schedule dates per party", icon: CalendarClock },
] as const

const RAJ_INVOICES = [
  { id: "INV-2041", date: "20 Nov", amount: 8000, initialPaid: 5000, status: "Partial", overdue: true },
  { id: "INV-2052", date: "25 Nov", amount: 4500, initialPaid: 2500, status: "Partial", overdue: false },
] as const

function formatCurrency(val: number) {
  return `₹${val.toLocaleString("en-IN")}`
}

/**
 * Interactive Transport LR Tracking + Credit Recovery feature deep-dive section for NexaPOS.
 */
export function NexaPosAdvancedFeatures() {
  // Feature 1 interactive LR simulation state (defaults to exact 3 of 5 Partially Received state)
  const totalCartons = 5
  const [receivedCartons, setReceivedCartons] = useState(3)
  const remainingCartons = totalCartons - receivedCartons
  const receivedPct = Math.round((receivedCartons / totalCartons) * 100)
  const lrStatus =
    receivedCartons === 0
      ? "Not Received"
      : receivedCartons < totalCartons
        ? "Partially Received"
        : "Fully Received"
  const lrExpense = receivedCartons === 0 ? 0 : 500

  // Feature 2 interactive Credit Recovery simulation state (defaults to exact ₹12,500 / ₹7,500 / ₹5,000)
  const [extraCollected, setExtraCollected] = useState(0)
  const [creditFilter, setCreditFilter] = useState<"all" | "partial" | "overdue">("all")

  const totalOutstanding = 12500
  const paidAmount = Math.min(totalOutstanding, 7500 + extraCollected)
  const remainingDue = totalOutstanding - paidAmount
  const paidPct = Math.round((paidAmount / totalOutstanding) * 100)

  const filteredInvoices = RAJ_INVOICES.filter((inv) => {
    if (creditFilter === "overdue") return inv.overdue
    return true
  })

  return (
    <section
      id="new-pos-features"
      className="scroll-mt-20 py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#f6f6f4] dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800"
    >
      <div className="max-w-7xl mx-auto space-y-16 sm:space-y-20">
        {/* Top Section Heading */}
        <Reveal className="text-center max-w-3xl mx-auto">
          <Badge className="rounded-full bg-teal-700/10 dark:bg-teal-400/15 text-teal-800 dark:text-teal-300 border border-teal-700/20 dark:border-teal-400/25 px-3.5 py-1 text-xs font-bold uppercase tracking-wider mb-4">
            New in NexaPOS
          </Badge>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50 mb-4">
            Powerful Features. Smarter Business.
          </h2>
          <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed">
            Built to solve real-world retail challenges. NexaPOS helps you track incoming goods,
            manage transport deliveries, and recover outstanding payments with smarter workflows.
          </p>

          <div className="mt-8 pt-6 border-t border-zinc-200 dark:border-zinc-800">
            <h3 className="font-display text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              More Control. More Visibility. Better Business Decisions.
            </h3>
            <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
              Discover the tools designed to simplify everyday business operations with NexaPOS.
            </p>
          </div>
        </Reveal>

        {/* FEATURE ONE: Transport LR Tracking & Partial Goods Receiving (Text Left | Mockup Right) */}
        <div id="transport-lr-tracking" className="scroll-mt-24 space-y-8">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Description Left */}
            <div className="lg:col-span-5 space-y-5 min-w-0">
              <Reveal>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-teal-700 dark:text-teal-400 mb-3">
                  <Truck className="w-3.5 h-3.5" />
                  Feature 01 · Transport &amp; Receiving
                </div>

                <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50 leading-tight mb-3">
                  Transport LR Tracking &amp; Partial Goods Receiving
                </h3>

                <p className="text-sm sm:text-base font-medium text-teal-800 dark:text-teal-300 leading-relaxed mb-3">
                  Track goods arriving from different transport companies, monitor pending cartons and
                  manage transport expenses directly from your POS.
                </p>

                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed mb-5">
                  Many retailers, wholesalers and factory owners receive goods through different
                  transport companies from different cities, and shipments often arrive in multiple
                  partial batches. NexaPOS eliminates paper registers so your store team always knows
                  which LR arrived, how many cartons remain pending, and how transport charges tie to expenses.
                </p>

                {/* Highlight Callout */}
                <div className="rounded-2xl border border-teal-700/25 bg-white dark:bg-zinc-900 p-4 shadow-sm mb-5">
                  <p className="text-sm font-bold text-zinc-950 dark:text-zinc-50 flex items-center gap-2">
                    <PackageCheck className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                    Never lose track of incoming goods.
                  </p>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    &ldquo;Know exactly how many cartons have arrived, how many are still pending and
                    which transport company is responsible.&rdquo;
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-x-4 gap-y-2 text-xs text-zinc-700 dark:text-zinc-300">
                  {TRANSPORT_CAPABILITIES.map((cap) => (
                    <div key={cap} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
                      <span>{cap}</span>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>

            {/* Interactive LR Mockup Right */}
            <div className="lg:col-span-7 min-w-0">
              <Reveal variant="scale" delay={60}>
                <Card className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl overflow-hidden rounded-2xl">
                  {/* Mockup Chrome Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-950 text-white">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-lg bg-teal-700 flex items-center justify-center shrink-0">
                        <Truck className="w-4 h-4 text-white" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate">
                          NexaPOS · Transport LR Receiving Tracker
                        </p>
                        <p className="text-[10px] text-zinc-400 font-mono truncate">
                          Sample LR Demo · Interactive Simulation
                        </p>
                      </div>
                    </div>

                    <Badge
                      className={cn(
                        "border-0 text-[10px] font-bold px-2.5 py-0.5",
                        lrStatus === "Fully Received"
                          ? "bg-emerald-600 text-white"
                          : lrStatus === "Partially Received"
                            ? "bg-amber-600 text-white"
                            : "bg-rose-600 text-white",
                      )}
                    >
                      {lrStatus}
                    </Badge>
                  </div>

                  <CardContent className="p-4 sm:p-6 space-y-5">
                    {/* Sample LR Record Summary Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-extrabold text-teal-700 dark:text-teal-400">
                            LR-1045
                          </span>
                          <span className="text-zinc-400">&bull;</span>
                          <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                            Patel Transport
                          </span>
                        </div>
                        <p className="text-xs text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
                          <span>
                            Origin: <strong className="text-zinc-900 dark:text-white">Surat</strong> &rarr;{" "}
                            Destination: <strong className="text-zinc-900 dark:text-white">Ahmedabad</strong>
                          </span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        <div className="rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-3 py-1.5">
                          <span className="block text-[10px] text-zinc-500 dark:text-zinc-400 uppercase font-semibold">
                            Transport Expense
                          </span>
                          <span className="font-extrabold text-zinc-900 dark:text-white tabular-nums">
                            {formatCurrency(lrExpense)}
                          </span>
                          <span className="ml-1.5 text-[10px] font-semibold text-teal-700 dark:text-teal-400">
                            {lrExpense > 0 ? "Linked to Expenses" : "Expense Reversed"}
                          </span>
                        </div>
                        <div className="rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-3 py-1.5">
                          <span className="block text-[10px] text-zinc-500 dark:text-zinc-400 uppercase font-semibold">
                            Created By
                          </span>
                          <span className="font-bold text-zinc-900 dark:text-white inline-flex items-center gap-1">
                            <UserCheck className="w-3 h-3 text-teal-700 dark:text-teal-400" />
                            Store Manager
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Carton Counts (Total, Received GREEN, Remaining RED) */}
                    <div className="grid grid-cols-3 gap-3">
                      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-3 text-center">
                        <p className="text-[10px] font-bold uppercase text-zinc-500 dark:text-zinc-400">
                          Total Cartons
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-zinc-950 dark:text-white tabular-nums">
                          {totalCartons}
                        </p>
                      </div>

                      <div className="rounded-xl border border-emerald-300/80 dark:border-emerald-500/35 bg-emerald-50/85 dark:bg-emerald-950/30 p-3 text-center">
                        <p className="text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300">
                          Received Cartons
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                          {receivedCartons}
                        </p>
                      </div>

                      <div
                        className={cn(
                          "rounded-xl border p-3 text-center",
                          remainingCartons > 0
                            ? "border-rose-300/85 dark:border-rose-500/35 bg-rose-50/85 dark:bg-rose-950/30"
                            : "border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950",
                        )}
                      >
                        <p
                          className={cn(
                            "text-[10px] font-bold uppercase",
                            remainingCartons > 0
                              ? "text-rose-800 dark:text-rose-300"
                              : "text-zinc-500 dark:text-zinc-400",
                          )}
                        >
                          Remaining Pending
                        </p>
                        <p
                          className={cn(
                            "mt-1 text-2xl font-extrabold tabular-nums",
                            remainingCartons > 0
                              ? "text-rose-600 dark:text-rose-400"
                              : "text-zinc-500 dark:text-zinc-400",
                          )}
                        >
                          {remainingCartons}
                        </p>
                      </div>
                    </div>

                    {/* Visual Receiving Progress Bar + Interactive Carton Control */}
                    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 space-y-3 bg-white dark:bg-zinc-950/50">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-zinc-900 dark:text-zinc-100">
                          Receiving Progress: {receivedCartons} of {totalCartons} cartons received
                        </span>
                        <div className="flex items-center gap-3 text-[11px] font-semibold">
                          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                            {receivedCartons} Received
                          </span>
                          <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-600" />
                            {remainingCartons} Pending
                          </span>
                        </div>
                      </div>

                      {/* Segmented 5-Carton Bar */}
                      <div className="h-3.5 w-full rounded-full overflow-hidden flex bg-rose-100 dark:bg-rose-950/50 border border-zinc-200 dark:border-zinc-800">
                        <div
                          style={{ width: `${receivedPct}%` }}
                          className="h-full bg-emerald-600 transition-all duration-300"
                        />
                        {remainingCartons > 0 && (
                          <div
                            style={{ width: `${100 - receivedPct}%` }}
                            className="h-full bg-rose-500/80 transition-all duration-300"
                          />
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                          <ShieldCheck className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                          Role-protected receiving &amp; expense adjustment
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={receivedCartons === 0}
                            onClick={() => setReceivedCartons((c) => Math.max(0, c - 1))}
                            className="h-7 px-2.5 text-[11px] rounded-lg"
                          >
                            <Minus className="w-3 h-3 mr-1" />
                            Qty -1
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            disabled={receivedCartons === totalCartons}
                            onClick={() => setReceivedCartons((c) => Math.min(totalCartons, c + 1))}
                            className="h-7 px-2.5 text-[11px] rounded-lg bg-teal-700 hover:bg-teal-800 text-white"
                          >
                            <Plus className="w-3 h-3 mr-1" />
                            Receive +1
                          </Button>
                          {receivedCartons !== 3 && (
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => setReceivedCartons(3)}
                              className="h-7 px-2 text-[11px]"
                            >
                              <RotateCcw className="w-3 h-3 mr-1" />
                              Reset
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Receiving & Expense Log Table */}
                    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
                      <div className="px-3.5 py-2 bg-[#f6f6f4] dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                        <span>LR Receiving &amp; Expense History</span>
                        <span className="text-teal-700 dark:text-teal-400 font-semibold">Audit Synced</span>
                      </div>
                      <div className="divide-y divide-zinc-200/70 dark:divide-zinc-800 text-xs">
                        <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                              LR-1045 Registered · {totalCartons} Cartons Expected
                            </p>
                            <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                              Created By: Store Manager · Surat &rarr; Ahmedabad
                            </p>
                          </div>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 shrink-0">
                            Patel Transport
                          </span>
                        </div>
                        <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                              Goods Receiving Update ({receivedCartons} arrived / {remainingCartons} pending)
                            </p>
                            <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                              {receivedCartons > 0
                                ? `Transport Expense ${formatCurrency(lrExpense)} retained in Expenses`
                                : "0 cartons received — Expense automatically reversed"}
                            </p>
                          </div>
                          <span
                            className={cn(
                              "text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0",
                              receivedCartons > 0
                                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                                : "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
                            )}
                          >
                            {lrStatus}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Reveal>
            </div>
          </div>
        </div>

        {/* FEATURE TWO: Credit Recovery & Customer Outstanding Management (Mockup Left | Text Right) */}
        <div id="credit-recovery" className="scroll-mt-24 pt-4">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Interactive Credit Recovery Mockup Left */}
            <div className="lg:col-span-7 order-2 lg:order-1 min-w-0">
              <Reveal variant="scale" delay={60}>
                <Card className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl overflow-hidden rounded-2xl">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-950 text-white">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-lg bg-teal-700 flex items-center justify-center shrink-0">
                        <Wallet className="w-4 h-4 text-white" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate">
                          NexaPOS · Credit Recovery &amp; Outstanding Ledger
                        </p>
                        <p className="text-[10px] text-zinc-400 font-mono truncate">
                          Sample Customer Account · Interactive Sandbox
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 rounded-lg bg-zinc-900 p-0.5 border border-zinc-800">
                      {(
                        [
                          { id: "all", label: "All Bills" },
                          { id: "partial", label: "Partial" },
                          { id: "overdue", label: "Overdue" },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setCreditFilter(f.id)}
                          className={cn(
                            "px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors",
                            creditFilter === f.id
                              ? "bg-teal-700 text-white"
                              : "text-zinc-400 hover:text-white",
                          )}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <CardContent className="p-4 sm:p-6 space-y-5">
                    {/* Customer Header Card: Raj Traders */}
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-4">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                          Customer Credit Profile
                        </p>
                        <h4 className="text-base sm:text-lg font-extrabold text-zinc-950 dark:text-white">
                          Raj Traders
                        </h4>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                          Last Payment: <strong className="text-zinc-900 dark:text-zinc-200">₹2,500</strong>
                        </p>
                      </div>

                      <div className="flex items-center gap-2 rounded-xl border border-amber-300/80 dark:border-amber-500/35 bg-amber-50/85 dark:bg-amber-950/30 px-3.5 py-2 text-xs">
                        <Bell className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0" />
                        <div>
                          <span className="block text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300">
                            Next Follow-up
                          </span>
                          <span className="font-extrabold text-amber-950 dark:text-amber-100">
                            5 December
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* KPI Metrics: Total Outstanding / Paid / Remaining */}
                    <div className="grid grid-cols-3 gap-3">
                      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-3">
                        <p className="text-[10px] font-bold uppercase text-zinc-500 dark:text-zinc-400">
                          Total Outstanding
                        </p>
                        <p className="mt-1 text-lg sm:text-xl font-extrabold text-zinc-950 dark:text-white tabular-nums">
                          {formatCurrency(totalOutstanding)}
                        </p>
                      </div>

                      <div className="rounded-xl border border-emerald-300/80 dark:border-emerald-500/35 bg-emerald-50/80 dark:bg-emerald-950/30 p-3">
                        <p className="text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300">
                          Paid
                        </p>
                        <p className="mt-1 text-lg sm:text-xl font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                          {formatCurrency(paidAmount)}
                        </p>
                      </div>

                      <div
                        className={cn(
                          "rounded-xl border p-3",
                          remainingDue > 0
                            ? "border-rose-300/80 dark:border-rose-500/35 bg-rose-50/80 dark:bg-rose-950/30"
                            : "border-emerald-300/80 dark:border-emerald-500/35 bg-emerald-50/80 dark:bg-emerald-950/30",
                        )}
                      >
                        <p
                          className={cn(
                            "text-[10px] font-bold uppercase",
                            remainingDue > 0
                              ? "text-rose-800 dark:text-rose-300"
                              : "text-emerald-800 dark:text-emerald-300",
                          )}
                        >
                          Remaining
                        </p>
                        <p
                          className={cn(
                            "mt-1 text-lg sm:text-xl font-extrabold tabular-nums",
                            remainingDue > 0
                              ? "text-rose-600 dark:text-rose-400"
                              : "text-emerald-700 dark:text-emerald-400",
                          )}
                        >
                          {formatCurrency(remainingDue)}
                        </p>
                      </div>
                    </div>

                    {/* Collection Progress Bar + Sample Partial Recovery Control */}
                    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-3.5 space-y-2.5 bg-white dark:bg-zinc-950/50">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-zinc-900 dark:text-zinc-100">
                          Recovery Progress: {paidPct}% Collected
                        </span>
                        <div className="flex items-center gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            disabled={remainingDue === 0}
                            onClick={() => setExtraCollected((v) => Math.min(5000, v + 1000))}
                            className="h-7 px-2.5 text-[11px] rounded-lg bg-teal-700 hover:bg-teal-800 text-white"
                          >
                            <Plus className="w-3 h-3 mr-1" />
                            Collect ₹1,000
                          </Button>
                          {extraCollected > 0 && (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => setExtraCollected(0)}
                              className="h-7 px-2 text-[11px] rounded-lg"
                            >
                              <RotateCcw className="w-3 h-3 mr-1" />
                              Reset
                            </Button>
                          )}
                        </div>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-rose-100 dark:bg-rose-950/50 overflow-hidden">
                        <div
                          style={{ width: `${paidPct}%` }}
                          className="h-full bg-emerald-600 transition-all duration-300"
                        />
                      </div>
                    </div>

                    {/* Customer Outstanding Entries Table */}
                    <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#f6f6f4] dark:bg-zinc-950 text-zinc-500 dark:text-zinc-300 uppercase text-[10px]">
                          <tr>
                            <th className="px-3.5 py-2.5">Invoice</th>
                            <th className="px-3.5 py-2.5">Date</th>
                            <th className="px-3.5 py-2.5">Amount</th>
                            <th className="px-3.5 py-2.5">Paid</th>
                            <th className="px-3.5 py-2.5">Pending</th>
                            <th className="px-3.5 py-2.5">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800">
                          {filteredInvoices.map((inv, idx) => {
                            const allocExtra =
                              idx === 0
                                ? Math.min(extraCollected, inv.amount - inv.initialPaid)
                                : Math.max(0, extraCollected - (RAJ_INVOICES[0].amount - RAJ_INVOICES[0].initialPaid))
                            const paid = inv.initialPaid + allocExtra
                            const pending = Math.max(0, inv.amount - paid)
                            return (
                              <tr key={inv.id} className="hover:bg-[#f6f6f4]/60 dark:hover:bg-zinc-800/40">
                                <td className="px-3.5 py-2.5 font-mono font-bold text-teal-700 dark:text-teal-400">
                                  {inv.id}
                                </td>
                                <td className="px-3.5 py-2.5 text-zinc-600 dark:text-zinc-300">{inv.date}</td>
                                <td className="px-3.5 py-2.5 font-semibold tabular-nums">
                                  {formatCurrency(inv.amount)}
                                </td>
                                <td className="px-3.5 py-2.5 font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                                  {formatCurrency(paid)}
                                </td>
                                <td className="px-3.5 py-2.5 font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                                  {formatCurrency(pending)}
                                </td>
                                <td className="px-3.5 py-2.5">
                                  <span
                                    className={cn(
                                      "px-2 py-0.5 rounded-full text-[10px] font-bold",
                                      pending === 0
                                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                                        : inv.overdue
                                          ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                                          : "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
                                    )}
                                  >
                                    {pending === 0 ? "Settled" : inv.overdue ? "Overdue · Partial" : "Partial"}
                                  </span>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* Recent Recovery History */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500 dark:text-zinc-400 px-1">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                        Latest Recovery: ₹2,500 partial receipt recorded against Raj Traders ledger
                      </span>
                      <span className="font-semibold text-teal-700 dark:text-teal-400">
                        CRM &amp; Billing Synced
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Reveal>
            </div>

            {/* Description Right */}
            <div className="lg:col-span-5 order-1 lg:order-2 space-y-5 min-w-0">
              <Reveal>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-teal-700 dark:text-teal-400 mb-3">
                  <Wallet className="w-3.5 h-3.5" />
                  Feature 02 · Credit &amp; Collections
                </div>

                <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50 leading-tight mb-3">
                  Credit Recovery &amp; Customer Outstanding Management
                </h3>

                <p className="text-sm sm:text-base font-medium text-teal-800 dark:text-teal-300 leading-relaxed mb-3">
                  Manage customer credit, track pending payments and simplify payment recovery directly
                  from NexaPOS.
                </p>

                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed mb-5">
                  Retail stores and wholesalers regularly sell goods on credit where customers pay in
                  installments across multiple invoices. Instead of searching through paper notebooks to
                  see who owes how much, NexaPOS maintains real-time customer credit balances, partial
                  payment logs, overdue filters, and follow-up schedules in one ledger.
                </p>

                {/* Highlight Callout */}
                <div className="rounded-2xl border border-teal-700/25 bg-white dark:bg-zinc-900 p-4 shadow-sm mb-5">
                  <p className="text-sm font-bold text-zinc-950 dark:text-zinc-50 flex items-center gap-2">
                    <ClipboardCheck className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                    Every outstanding amount under control.
                  </p>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    &ldquo;Track customer dues, record partial payments and stay on top of credit
                    recovery without losing track of your customers.&rdquo;
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-x-4 gap-y-2 text-xs text-zinc-700 dark:text-zinc-300">
                  {CREDIT_RECOVERY_CAPABILITIES.map((cap) => (
                    <div key={cap} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
                      <span>{cap}</span>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>
          </div>
        </div>

        {/* Dedicated Feature Benefits Grid Below Both Features */}
        <div className="grid lg:grid-cols-2 gap-6 pt-4">
          <Reveal variant="up">
            <Card className="h-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-teal-700 text-white flex items-center justify-center">
                    <Truck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-zinc-950 dark:text-white">
                      Transport Tracking Benefits
                    </h4>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Built for incoming shipments and freight transparency
                    </p>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  {TRANSPORT_BENEFITS.map((b) => {
                    const Icon = b.icon
                    return (
                      <div
                        key={b.label}
                        className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-3 flex items-start gap-2.5"
                      >
                        <Icon className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">{b.label}</p>
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">{b.detail}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </Reveal>

          <Reveal variant="up" delay={70}>
            <Card className="h-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-teal-700 text-white flex items-center justify-center">
                    <Wallet className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-zinc-950 dark:text-white">
                      Credit Recovery Benefits
                    </h4>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Stay proactive on dues, installments, and follow-ups
                    </p>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  {CREDIT_BENEFITS.map((b) => {
                    const Icon = b.icon
                    return (
                      <div
                        key={b.label}
                        className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-3 flex items-start gap-2.5"
                      >
                        <Icon className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">{b.label}</p>
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">{b.detail}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
