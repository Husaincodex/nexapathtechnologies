"use client"

import { useEffect, useMemo, useState, type FormEvent } from "react"
import {
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Edit3,
  Eye,
  Filter,
  Globe,
  Inbox,
  Mail,
  Phone,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Trash2,
  UserCheck,
  X,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  PRODUCT_INQUIRY_STATUS_META,
  PRODUCT_INQUIRY_STATUSES,
  type InquiryNotificationSettings,
  type ProductInquiry,
  type ProductInquiryStatus,
} from "@/lib/product-inquiries-types"
import type { TeamMember } from "@/lib/team"
import { cn } from "@/lib/utils"

type DateRangeFilter = "all" | "today" | "7d" | "30d" | "custom"

type AdminWebsiteInquiriesPanelProps = {
  inquiries: ProductInquiry[]
  storage: "db" | "kv" | "repo" | "tmp" | null
  teamMembers: TeamMember[]
  emailConfigured: boolean
  emailProvider: string | null
  defaultEnvRecipient: string
  settings: InquiryNotificationSettings
  loading: boolean
  saving: boolean
  onRefresh: () => Promise<void>
  onUpdateInquiry: (input: {
    id: string
    status?: ProductInquiryStatus
    assignedTo?: string
    notes?: string
    followUpDate?: string
  }) => Promise<boolean>
  onDeleteInquiry: (id: string) => Promise<void>
  onSaveSettings: (settings: InquiryNotificationSettings) => Promise<boolean>
  onOpenSmtpSettings?: () => void
}

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    })
  } catch {
    return iso
  }
}

function sanitizeCsvCell(raw: unknown): string {
  let str = String(raw ?? "").replace(/\r?\n/g, " ")
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`
  }
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function AdminWebsiteInquiriesPanel({
  inquiries,
  storage,
  teamMembers,
  emailConfigured,
  emailProvider,
  defaultEnvRecipient,
  settings,
  loading,
  saving,
  onRefresh,
  onUpdateInquiry,
  onDeleteInquiry,
  onSaveSettings,
  onOpenSmtpSettings,
}: AdminWebsiteInquiriesPanelProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<"all" | ProductInquiryStatus>("all")
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>("all")
  const [fromDate, setFromDate] = useState("")
  const [toDate, setToDate] = useState("")
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  // Settings bar state
  const [showSettingsPanel, setShowSettingsPanel] = useState(false)
  const [recipientInput, setRecipientInput] = useState(settings.notificationEmail || "")
  const [alertsEnabled, setAlertsEnabled] = useState(settings.notificationsEnabled ?? true)

  useEffect(() => {
    setRecipientInput(settings.notificationEmail || "")
    setAlertsEnabled(settings.notificationsEnabled ?? true)
  }, [settings.notificationEmail, settings.notificationsEnabled])

  // View / Edit Modal state
  const [selectedInquiry, setSelectedInquiry] = useState<ProductInquiry | null>(null)
  const [editStatus, setEditStatus] = useState<ProductInquiryStatus>("New")
  const [editAssignedTo, setEditAssignedTo] = useState("")
  const [editFollowUpDate, setEditFollowUpDate] = useState("")
  const [editNotes, setEditNotes] = useState("")

  const openDetailModal = (inq: ProductInquiry) => {
    setSelectedInquiry(inq)
    setEditStatus(inq.status)
    setEditAssignedTo(inq.assignedTo || "")
    setEditFollowUpDate(inq.followUpDate || "")
    setEditNotes(inq.notes || "")
  }

  useEffect(() => {
    if (!selectedInquiry) return
    const updated = inquiries.find((item) => item.id === selectedInquiry.id)
    if (updated) {
      setSelectedInquiry(updated)
    }
  }, [inquiries, selectedInquiry])

  const counts = useMemo(() => {
    return {
      total: inquiries.length,
      New: inquiries.filter((i) => i.status === "New").length,
      Contacted: inquiries.filter((i) => i.status === "Contacted").length,
      Converted: inquiries.filter((i) => i.status === "Converted").length,
      Closed: inquiries.filter((i) => i.status === "Closed").length,
    }
  }, [inquiries])

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const qDigits = searchQuery.replace(/\D/g, "")
    const now = new Date()
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
    const sevenDaysAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000
    const thirtyDaysAgo = now.getTime() - 30 * 24 * 60 * 60 * 1000
    const fromMs = fromDate ? new Date(`${fromDate}T00:00:00`).getTime() : null
    const toMs = toDate ? new Date(`${toDate}T23:59:59.999`).getTime() : null

    return inquiries.filter((inq) => {
      if (statusFilter !== "all" && inq.status !== statusFilter) return false

      if (q) {
        const nameMatch = inq.fullName.toLowerCase().includes(q)
        const bizMatch = (inq.businessName || "").toLowerCase().includes(q)
        const cityMatch = (inq.city || "").toLowerCase().includes(q)
        const refMatch = inq.referenceId.toLowerCase().includes(q)
        const productMatch = inq.product.toLowerCase().includes(q)
        const mobileMatch =
          inq.mobileNumber.toLowerCase().includes(q) ||
          (qDigits.length >= 3 && inq.normalizedMobile.includes(qDigits))
        if (!nameMatch && !bizMatch && !cityMatch && !refMatch && !productMatch && !mobileMatch) return false
      }

      const createdMs = new Date(inq.createdAt).getTime()
      if (dateFilter === "today" && createdMs < startOfToday) return false
      if (dateFilter === "7d" && createdMs < sevenDaysAgo) return false
      if (dateFilter === "30d" && createdMs < thirtyDaysAgo) return false
      if (dateFilter === "custom") {
        if (fromMs !== null && Number.isFinite(fromMs) && createdMs < fromMs) return false
        if (toMs !== null && Number.isFinite(toMs) && createdMs > toMs) return false
      }

      return true
    })
  }, [inquiries, searchQuery, statusFilter, dateFilter, fromDate, toDate])

  const handleCopyMobile = async (id: string, mobile: string) => {
    try {
      await navigator.clipboard.writeText(mobile)
      setCopiedId(id)
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1600)
    } catch {
      // ignore clipboard errors
    }
  }

  const handleExportCsv = () => {
    if (filteredInquiries.length === 0) return
    const headers = [
      "Inquiry ID",
      "Full Name",
      "Business Name",
      "Mobile Number",
      "City",
      "Product Interested In",
      "Date & Time",
      "Status",
      "Assigned To",
      "Follow-up Date",
      "Source",
      "Source Page",
      "Email Alert",
      "Notes",
    ]

    const lines = [
      headers.map(sanitizeCsvCell).join(","),
      ...filteredInquiries.map((inq) =>
        [
          inq.referenceId,
          inq.fullName,
          inq.businessName || "",
          inq.mobileNumber,
          inq.city || "",
          inq.product,
          formatDateTime(inq.createdAt),
          inq.status,
          inq.assignedTo || "Unassigned",
          inq.followUpDate || "",
          inq.source,
          inq.sourcePage,
          inq.notificationSent ? "Sent" : "Pending / Not Sent",
          inq.notes || "",
        ]
          .map(sanitizeCsvCell)
          .join(","),
      ),
    ]

    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
      type: "text/csv;charset=utf-8;",
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    const dateStamp = new Date().toISOString().slice(0, 10)
    link.href = url
    link.download = `nexapath-website-inquiries-${dateStamp}.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  const handleModalSave = async (e: FormEvent) => {
    e.preventDefault()
    if (!selectedInquiry) return
    const ok = await onUpdateInquiry({
      id: selectedInquiry.id,
      status: editStatus,
      assignedTo: editAssignedTo.trim(),
      followUpDate: editFollowUpDate.trim(),
      notes: editNotes,
    })
    if (ok) {
      setSelectedInquiry(null)
    }
  }

  const handleSettingsSubmit = async (e: FormEvent) => {
    e.preventDefault()
    await onSaveSettings({
      notificationEmail: recipientInput.trim(),
      notificationsEnabled: alertsEnabled,
    })
  }

  const effectiveRecipient = settings.notificationEmail?.trim() || defaultEnvRecipient

  return (
    <div className="space-y-6">
      {/* 5 Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        <Card className="bg-white dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Total Inquiries
              </p>
              <p className="text-2xl font-extrabold text-brand-950 dark:text-white mt-1 tabular-nums">
                {counts.total}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-teal-100 dark:bg-brand-950 text-teal-700 dark:text-cyan-300 flex items-center justify-center shrink-0">
              <Inbox className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-brand-900/60 border border-amber-200/80 dark:border-amber-500/25 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                New Inquiries
              </p>
              <p className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-1 tabular-nums">
                {counts.New}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-brand-900/60 border border-sky-200/80 dark:border-sky-500/25 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Contacted
              </p>
              <p className="text-2xl font-extrabold text-sky-700 dark:text-sky-300 mt-1 tabular-nums">
                {counts.Contacted}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
              <Phone className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-brand-900/60 border border-emerald-200/80 dark:border-emerald-500/25 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Converted
              </p>
              <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
                {counts.Converted}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-2 sm:col-span-1 bg-white dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Closed
              </p>
              <p className="text-2xl font-extrabold text-slate-600 dark:text-slate-300 mt-1 tabular-nums">
                {counts.Closed}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Email Notification Config Banner */}
      <Card className="bg-white/95 dark:bg-brand-900/60 border border-teal-200/80 dark:border-white/10 shadow-sm">
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Sparkles className="w-4 h-4 text-teal-600 dark:text-cyan-400" />
                <span className="text-sm font-bold text-brand-950 dark:text-white">
                  Product Inquiry Email Alerts
                </span>
                <Badge
                  className={cn(
                    "text-[10px]",
                    emailConfigured && alertsEnabled
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-300/60"
                      : "bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-300/60",
                  )}
                >
                  {emailConfigured
                    ? alertsEnabled
                      ? `Email Alerts Active (${emailProvider?.toUpperCase() || "Configured"})`
                      : "Email Alerts Paused"
                    : "DB Saving Active · Email Provider Not Set"}
                </Badge>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Alert recipient: <span className="font-mono font-semibold">{effectiveRecipient}</span>
                {storage === "tmp" &&
                  " · Warning: Temporary serverless fallback active. Connect PostgreSQL/Turso/KV for permanent cloud storage."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 self-start md:self-auto">
              {!emailConfigured && onOpenSmtpSettings && (
                <Button
                  type="button"
                  size="sm"
                  onClick={onOpenSmtpSettings}
                  className="rounded-full text-xs bg-gradient-to-r from-[#14b8a6] to-[#0284c7] text-white border-0"
                >
                  Configure SMTP
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setShowSettingsPanel((v) => !v)}
                className="rounded-full text-xs"
              >
                <Mail className="w-3.5 h-3.5 mr-1.5" />
                {showSettingsPanel ? "Hide Alert Settings" : "Configure Notification Email"}
              </Button>
            </div>
          </div>

          {showSettingsPanel && (
            <form
              onSubmit={handleSettingsSubmit}
              className="grid sm:grid-cols-12 gap-3 items-end pt-3 border-t border-slate-200/80 dark:border-white/10"
            >
              <div className="sm:col-span-6 space-y-1">
                <label className="block text-[11px] font-bold uppercase text-slate-600 dark:text-slate-300">
                  Notification Recipient Email(s)
                </label>
                <Input
                  value={recipientInput}
                  onChange={(e) => setRecipientInput(e.target.value)}
                  placeholder={`Leave blank to use env default (${defaultEnvRecipient})`}
                  className="h-9 text-xs"
                />
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  Separate multiple emails with commas. Outgoing SMTP credentials can be configured in the{" "}
                  {onOpenSmtpSettings ? (
                    <button
                      type="button"
                      onClick={onOpenSmtpSettings}
                      className="font-semibold text-teal-700 dark:text-teal-300 underline hover:no-underline"
                    >
                      SMTP &amp; Email
                    </button>
                  ) : (
                    "SMTP & Email"
                  )}{" "}
                  tab or via server env vars.
                </p>
              </div>

              <div className="sm:col-span-3 flex items-center gap-2 pb-1">
                <input
                  id="inquiry-alerts-enabled"
                  type="checkbox"
                  checked={alertsEnabled}
                  onChange={(e) => setAlertsEnabled(e.target.checked)}
                  className="rounded border-input accent-teal-600"
                />
                <label htmlFor="inquiry-alerts-enabled" className="text-xs font-medium cursor-pointer">
                  Send alert on new lead
                </label>
              </div>

              <div className="sm:col-span-3">
                <Button
                  type="submit"
                  size="sm"
                  disabled={saving}
                  className="w-full h-9 rounded-full bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 text-white text-xs font-semibold"
                >
                  <Save className="w-3.5 h-3.5 mr-1.5" />
                  Save Alert Settings
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      {/* Search, Filter & Export Toolbar */}
      <Card className="bg-white/95 dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
        <CardContent className="p-4 space-y-3.5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Search input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, business, city, mobile, or ID..."
                className="pl-9 h-9 text-xs sm:text-sm"
              />
            </div>

            {/* Date Filter + Export + Refresh */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-teal-600 dark:text-cyan-400" />
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value as DateRangeFilter)}
                  aria-label="Filter inquiries by date"
                  className="h-9 rounded-lg border border-input bg-background px-2.5 text-xs font-medium"
                >
                  <option value="all">All Dates</option>
                  <option value="today">Today</option>
                  <option value="7d">Last 7 Days</option>
                  <option value="30d">Last 30 Days</option>
                  <option value="custom">Custom Range</option>
                </select>
              </div>

              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={filteredInquiries.length === 0}
                onClick={handleExportCsv}
                className="h-9 rounded-full text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5 mr-1.5" />
                Export CSV ({filteredInquiries.length})
              </Button>

              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={loading || saving}
                onClick={() => void onRefresh()}
                className="h-9 rounded-full text-xs"
              >
                <RotateCcw className={cn("w-3.5 h-3.5 mr-1", loading && "animate-spin")} />
                Refresh
              </Button>
            </div>
          </div>

          {dateFilter === "custom" && (
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <span className="font-semibold text-slate-600 dark:text-slate-300">Date range:</span>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="h-8 rounded-md border border-input bg-background px-2 text-xs"
              />
              <span className="text-slate-400">to</span>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="h-8 rounded-md border border-input bg-background px-2 text-xs"
              />
            </div>
          )}

          {/* Status Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400 mr-0.5" />
            {(["all", ...PRODUCT_INQUIRY_STATUSES] as const).map((statusOption) => {
              const count =
                statusOption === "all" ? counts.total : counts[statusOption]
              const active = statusFilter === statusOption
              return (
                <Button
                  key={statusOption}
                  type="button"
                  size="sm"
                  variant={active ? "default" : "outline"}
                  onClick={() => setStatusFilter(statusOption)}
                  className={cn(
                    "rounded-full h-7 text-xs px-3",
                    active
                      ? "bg-gradient-to-r from-[#14b8a6] to-[#0284c7] text-white border-0"
                      : "",
                  )}
                >
                  {statusOption === "all" ? `All (${count})` : `${statusOption} (${count})`}
                </Button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Inquiries Table */}
      <Card className="bg-white dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden">
        {filteredInquiries.length === 0 ? (
          <CardContent className="p-12 text-center space-y-2">
            <Inbox className="w-9 h-9 text-teal-600 dark:text-cyan-400 mx-auto opacity-80" />
            <p className="text-sm font-semibold text-brand-950 dark:text-white">
              {inquiries.length === 0
                ? "No product inquiries yet"
                : "No product inquiries match your current search or filter"}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Demo requests submitted from the NexaPOS showcase popup and Explore Our Products CTA appear here immediately.
            </p>
          </CardContent>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-50/90 dark:bg-brand-950/60 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4">Name &amp; Business</th>
                  <th className="py-3 px-4">Mobile &amp; City</th>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                {filteredInquiries.map((inq) => {
                  const statusMeta = PRODUCT_INQUIRY_STATUS_META[inq.status]
                  return (
                    <tr
                      key={inq.id}
                      className="hover:bg-teal-50/40 dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-3.5 px-4 align-top">
                        <p className="font-bold text-brand-950 dark:text-white">{inq.fullName}</p>
                        {inq.businessName && (
                          <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-0.5">
                            {inq.businessName}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          <span className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-teal-100/80 dark:bg-brand-950 text-teal-800 dark:text-cyan-300">
                            {inq.referenceId}
                          </span>
                          {inq.assignedTo && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                              <UserCheck className="w-3 h-3 text-teal-600 dark:text-cyan-400" />
                              {inq.assignedTo}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <a
                            href={`tel:${inq.mobileNumber.replace(/[^\d+]/g, "")}`}
                            className="font-semibold text-teal-700 dark:text-cyan-300 hover:underline inline-flex items-center gap-1"
                          >
                            <Phone className="w-3.5 h-3.5 shrink-0" />
                            {inq.mobileNumber}
                          </a>
                          <button
                            type="button"
                            onClick={() => void handleCopyMobile(inq.id, inq.mobileNumber)}
                            title="Copy mobile number"
                            aria-label={`Copy ${inq.mobileNumber}`}
                            className="p-1 rounded hover:bg-slate-100 dark:hover:bg-white/10 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                          >
                            {copiedId === inq.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                        {inq.city && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {inq.city}
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-4 align-top">
                        <Badge className="bg-teal-700 text-white border-0 text-[11px]">
                          {inq.product}
                        </Badge>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                          <Globe className="w-3 h-3 shrink-0" />
                          <span className="truncate max-w-[140px]">
                            {inq.source} ({inq.sourcePage})
                          </span>
                        </p>
                      </td>

                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
                          {formatDateTime(inq.createdAt)}
                        </p>
                        {inq.followUpDate && (
                          <p className="text-[11px] text-amber-700 dark:text-amber-300 mt-0.5">
                            Follow-up: {inq.followUpDate}
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-4 align-top">
                        <div className="space-y-1.5">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                              statusMeta.badgeClassName,
                            )}
                          >
                            <span className={cn("h-1.5 w-1.5 rounded-full", statusMeta.dotClassName)} />
                            {statusMeta.label}
                          </span>
                          <div>
                            <select
                              value={inq.status}
                              disabled={saving}
                              aria-label={`Change status for ${inq.fullName}`}
                              onChange={(e) =>
                                void onUpdateInquiry({
                                  id: inq.id,
                                  status: e.target.value as ProductInquiryStatus,
                                })
                              }
                              className="h-7 rounded-md border border-input bg-background px-1.5 text-[11px]"
                            >
                              {PRODUCT_INQUIRY_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => openDetailModal(inq)}
                            className="h-8 text-xs rounded-full"
                          >
                            <Eye className="w-3.5 h-3.5 mr-1" />
                            View / Edit
                          </Button>
                          {confirmDeleteId === inq.id ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              disabled={saving}
                              onClick={() => {
                                setConfirmDeleteId(null)
                                void onDeleteInquiry(inq.id)
                              }}
                              className="h-8 text-xs rounded-full"
                            >
                              Confirm
                            </Button>
                          ) : (
                            <Button
                              type="button"
                              size="icon"
                              variant="outline"
                              aria-label={`Delete inquiry from ${inq.fullName}`}
                              onClick={() => setConfirmDeleteId(inq.id)}
                              className="h-8 w-8 rounded-full text-rose-600 hover:text-rose-700 border-rose-200 dark:border-rose-500/30"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* View / Edit Detail Modal */}
      {selectedInquiry && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="website-inquiry-detail-title"
          onClick={() => setSelectedInquiry(null)}
          className="fixed inset-0 z-50 bg-brand-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
        >
          <Card
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-white dark:bg-brand-950 border border-teal-200/80 dark:border-teal-400/25 shadow-2xl overflow-hidden my-auto"
          >
            <CardHeader className="border-b border-slate-100 dark:border-white/10 flex flex-row items-center justify-between gap-3 py-4 px-6">
              <div>
                <p className="font-mono text-[11px] font-bold text-teal-700 dark:text-cyan-300">
                  {selectedInquiry.referenceId}
                </p>
                <CardTitle
                  id="website-inquiry-detail-title"
                  className="text-lg font-bold text-brand-950 dark:text-white"
                >
                  {selectedInquiry.fullName}
                </CardTitle>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setSelectedInquiry(null)}
                aria-label="Close inquiry details"
                className="rounded-full"
              >
                <X className="w-4 h-4" />
              </Button>
            </CardHeader>

            <CardContent className="p-6 space-y-5">
              {/* Customer Metadata Summary */}
              <div className="grid sm:grid-cols-2 gap-3 rounded-xl bg-slate-50 dark:bg-brand-900/50 border border-slate-200/80 dark:border-white/10 p-3.5 text-xs">
                <div>
                  <span className="font-bold uppercase text-[10px] text-slate-500 dark:text-slate-400 block">
                    Mobile Number
                  </span>
                  <a
                    href={`tel:${selectedInquiry.mobileNumber.replace(/[^\d+]/g, "")}`}
                    className="font-bold text-sm text-teal-700 dark:text-cyan-300 hover:underline inline-flex items-center gap-1 mt-0.5"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    {selectedInquiry.mobileNumber}
                  </a>
                </div>
                <div>
                  <span className="font-bold uppercase text-[10px] text-slate-500 dark:text-slate-400 block">
                    Business Name &amp; City
                  </span>
                  <span className="font-semibold text-brand-950 dark:text-white inline-block mt-0.5">
                    {selectedInquiry.businessName || "Not provided"}
                    {selectedInquiry.city ? ` · ${selectedInquiry.city}` : ""}
                  </span>
                </div>
                <div>
                  <span className="font-bold uppercase text-[10px] text-slate-500 dark:text-slate-400 block">
                    Product Interested In
                  </span>
                  <span className="font-bold text-brand-950 dark:text-white inline-block mt-0.5">
                    {selectedInquiry.product}
                  </span>
                </div>
                <div>
                  <span className="font-bold uppercase text-[10px] text-slate-500 dark:text-slate-400 block">
                    Received Date &amp; Time
                  </span>
                  <span className="text-slate-700 dark:text-slate-200 inline-block mt-0.5">
                    {formatDateTime(selectedInquiry.createdAt)}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="font-bold uppercase text-[10px] text-slate-500 dark:text-slate-400 block">
                    Source &amp; Email Alert
                  </span>
                  <span className="text-slate-700 dark:text-slate-200 inline-block mt-0.5">
                    {selectedInquiry.source} ({selectedInquiry.sourcePage}) ·{" "}
                    {selectedInquiry.notificationSent ? "Email Sent" : "Stored in DB"}
                  </span>
                </div>
              </div>

              {selectedInquiry.notificationError && !selectedInquiry.notificationSent && (
                <div className="rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50/75 dark:bg-amber-950/25 px-3 py-2 text-[11px] text-amber-800 dark:text-amber-200">
                  <strong>Email Alert Note:</strong> {selectedInquiry.notificationError}
                </div>
              )}

              <form onSubmit={handleModalSave} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1.5 text-slate-600 dark:text-slate-300">
                    Inquiry Status
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {PRODUCT_INQUIRY_STATUSES.map((st) => {
                      const active = editStatus === st
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setEditStatus(st)}
                          className={cn(
                            "rounded-lg border px-2.5 py-2 text-xs font-semibold transition-all",
                            active
                              ? "border-teal-600 bg-teal-700 text-white shadow-sm"
                              : "border-slate-200 dark:border-white/10 bg-white dark:bg-brand-900/50 text-slate-700 dark:text-slate-200 hover:border-teal-400",
                          )}
                        >
                          {st}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      Assign to Team Member
                    </label>
                    <select
                      value={editAssignedTo}
                      onChange={(e) => setEditAssignedTo(e.target.value)}
                      className="w-full h-10 rounded-md border border-input bg-background px-2.5 text-xs sm:text-sm"
                    >
                      <option value="">Unassigned</option>
                      {teamMembers.map((member) => (
                        <option key={member.id} value={member.name}>
                          {member.name}
                          {member.designation ? ` (${member.designation})` : ""}
                        </option>
                      ))}
                      {editAssignedTo &&
                        !teamMembers.some((m) => m.name === editAssignedTo) && (
                          <option value={editAssignedTo}>{editAssignedTo}</option>
                        )}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      Follow-up Date
                    </label>
                    <input
                      type="date"
                      value={editFollowUpDate}
                      onChange={(e) => setEditFollowUpDate(e.target.value)}
                      className="w-full h-10 rounded-md border border-input bg-background px-2.5 text-xs sm:text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                    Internal Notes
                  </label>
                  <Textarea
                    rows={3}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Record call outcomes, business details, demo slot, or next steps..."
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSelectedInquiry(null)}
                    className="rounded-full"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={saving}
                    className="rounded-full bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 text-white font-semibold px-6"
                  >
                    <Edit3 className="w-3.5 h-3.5 mr-1.5" />
                    {saving ? "Saving..." : "Save Inquiry Changes"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
