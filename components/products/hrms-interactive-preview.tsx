"use client"

import { useMemo, useState } from "react"
import {
  BarChart3,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Search,
  UserCheck,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  HRMS_DEPARTMENTS,
  HRMS_SAMPLE_EMPLOYEES,
} from "@/components/products/hrms-data"
import { cn } from "@/lib/utils"

type HrmsTab =
  | "dashboard"
  | "employees"
  | "attendance"
  | "leaves"
  | "payroll"
  | "departments"
  | "reports"

type LeaveDecision = "Pending" | "Approved" | "Rejected"

const INITIAL_LEAVE_REQUESTS = [
  { id: "LR-21", name: "Priya Nair", dept: "Operations", type: "Annual Leave", dates: "02–04 Dec (3 days)", initialStatus: "Approved" as LeaveDecision },
  { id: "LR-22", name: "Rahul Patel", dept: "IT", type: "Casual Leave", dates: "06 Dec (1 day)", initialStatus: "Pending" as LeaveDecision },
  { id: "LR-23", name: "Neha Shah", dept: "Sales", type: "Sick Leave", dates: "08–09 Dec (2 days)", initialStatus: "Pending" as LeaveDecision },
  { id: "LR-24", name: "Arjun Mehta", dept: "Finance", type: "Earned Leave", dates: "12–13 Dec (2 days)", initialStatus: "Pending" as LeaveDecision },
] as const

const PAYROLL_SAMPLE_ROWS = [
  { name: "Aisha Khan", dept: "HR", base: "₹68,000", allowances: "₹12,000", deductions: "₹3,500", net: "₹76,500", status: "Reviewed" },
  { name: "Rahul Patel", dept: "IT", base: "₹74,000", allowances: "₹14,000", deductions: "₹4,000", net: "₹84,000", status: "Reviewed" },
  { name: "Neha Shah", dept: "Sales", base: "₹46,000", allowances: "₹9,500", deductions: "₹2,000", net: "₹53,500", status: "Pending Check" },
  { name: "Arjun Mehta", dept: "Finance", base: "₹54,000", allowances: "₹8,000", deductions: "₹2,500", net: "₹59,500", status: "Reviewed" },
] as const

/**
 * Browser-framed NexaHRMS dashboard preview for the Hero section.
 */
export function HeroHrmsDashboardMockup() {
  return (
    <div className="relative w-full">
      <div className="relative rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl shadow-zinc-950/15 overflow-hidden">
        {/* Browser Frame Chrome */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            </div>
            <span className="ml-1 text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
              NexaHRMS &mdash; Workforce Operations Console
            </span>
          </div>

          <Badge className="rounded-full bg-teal-700/10 dark:bg-teal-400/15 text-teal-800 dark:text-teal-300 border border-teal-700/20 text-[10px] font-semibold">
            Sample Preview UI
          </Badge>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          {/* Core Headcount KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-3">
              <p className="text-[10px] font-semibold uppercase text-zinc-500 dark:text-zinc-400">
                Total Employees
              </p>
              <p className="mt-1 text-xl font-extrabold text-zinc-950 dark:text-white tabular-nums">
                128
              </p>
              <span className="text-[10px] font-semibold text-teal-700 dark:text-teal-400">
                8 Departments
              </span>
            </div>

            <div className="rounded-xl border border-emerald-300/75 dark:border-emerald-500/30 bg-emerald-50/75 dark:bg-emerald-950/25 p-3">
              <p className="text-[10px] font-semibold uppercase text-emerald-800 dark:text-emerald-300">
                Present Today
              </p>
              <p className="mt-1 text-xl font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                112
              </p>
              <span className="text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                Daily Check-In
              </span>
            </div>

            <div className="rounded-xl border border-amber-300/75 dark:border-amber-500/30 bg-amber-50/75 dark:bg-amber-950/25 p-3">
              <p className="text-[10px] font-semibold uppercase text-amber-800 dark:text-amber-300">
                Employees on Leave
              </p>
              <p className="mt-1 text-xl font-extrabold text-amber-800 dark:text-amber-300 tabular-nums">
                8
              </p>
              <span className="text-[10px] font-medium text-amber-700 dark:text-amber-300">
                6 Pending Requests
              </span>
            </div>

            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-3">
              <p className="text-[10px] font-semibold uppercase text-zinc-500 dark:text-zinc-400">
                Payroll Workflow
              </p>
              <p className="mt-1 text-sm sm:text-base font-extrabold text-zinc-950 dark:text-white">
                Organized
              </p>
              <span className="text-[10px] font-medium text-teal-700 dark:text-teal-400">
                Salary &amp; Summaries
              </span>
            </div>
          </div>

          {/* Middle Split: Attendance Overview + Department Overview */}
          <div className="grid sm:grid-cols-12 gap-3">
            <div className="sm:col-span-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-zinc-950 dark:text-white">
                  Attendance Overview
                </p>
                <span className="text-[10px] font-semibold text-teal-700 dark:text-teal-400">
                  Today
                </span>
              </div>
              <div className="space-y-2 text-[11px]">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-zinc-600 dark:text-zinc-300">Present</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">112</span>
                  </div>
                  <div className="h-2 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                    <div className="h-full w-[87%] rounded-full bg-emerald-600" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-zinc-600 dark:text-zinc-300">On Leave</span>
                    <span className="font-bold text-amber-700 dark:text-amber-300 tabular-nums">8</span>
                  </div>
                  <div className="h-2 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                    <div className="h-full w-[14%] rounded-full bg-amber-500" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-zinc-600 dark:text-zinc-300">Late Arrivals / Absent</span>
                    <span className="font-bold text-zinc-700 dark:text-zinc-300 tabular-nums">8</span>
                  </div>
                  <div className="h-2 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                    <div className="h-full w-[14%] rounded-full bg-teal-700" />
                  </div>
                </div>
              </div>
            </div>

            <div className="sm:col-span-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-zinc-950 dark:text-white">
                  Department Overview
                </p>
                <span className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400">
                  8 Departments
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                {HRMS_DEPARTMENTS.slice(0, 4).map((dept) => (
                  <div
                    key={dept.name}
                    className="rounded-lg bg-[#f6f6f4] dark:bg-zinc-900 px-2.5 py-2 border border-zinc-200/70 dark:border-zinc-800"
                  >
                    <p className="font-bold text-zinc-900 dark:text-zinc-100 truncate">{dept.name}</p>
                    <p className="text-[10px] text-teal-700 dark:text-teal-400 font-semibold">
                      {dept.headcount} Staff
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Employee List & Leave Requests Mini Preview */}
          <div className="grid sm:grid-cols-12 gap-3">
            <div className="sm:col-span-7 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-3 space-y-2">
              <p className="text-[11px] font-bold text-zinc-900 dark:text-zinc-100">
                Employee List (Sample)
              </p>
              <div className="space-y-1.5 text-[11px]">
                {HRMS_SAMPLE_EMPLOYEES.slice(0, 3).map((emp) => (
                  <div
                    key={emp.id}
                    className="flex items-center justify-between gap-2 rounded-lg bg-white dark:bg-zinc-900 px-2.5 py-1.5 border border-zinc-200/70 dark:border-zinc-800"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                        {emp.name}
                      </p>
                      <p className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
                        {emp.department} · {emp.designation}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[9px] font-bold shrink-0">
                      {emp.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="sm:col-span-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-3 space-y-2 flex flex-col justify-between">
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold text-zinc-900 dark:text-zinc-100">
                  Leave Requests &amp; Payroll
                </p>
                <div className="rounded-lg bg-white dark:bg-zinc-900 p-2 border border-zinc-200/70 dark:border-zinc-800 text-[10px]">
                  <span className="font-bold text-amber-700 dark:text-amber-300 block">
                    6 Pending Leave Requests
                  </span>
                  <span className="text-zinc-500 dark:text-zinc-400">Ready for HR / Manager review</span>
                </div>
                <div className="rounded-lg bg-white dark:bg-zinc-900 p-2 border border-zinc-200/70 dark:border-zinc-800 text-[10px]">
                  <span className="font-bold text-teal-700 dark:text-teal-400 block">
                    Monthly Payroll Overview
                  </span>
                  <span className="text-zinc-500 dark:text-zinc-400">Salary structures &amp; summaries</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Interactive multi-view NexaHRMS dashboard showcase with functional sidebar navigation
 * and interactive leave/filter state for demonstration purposes only.
 */
export function InteractiveHrmsShowcase() {
  const [activeTab, setActiveTab] = useState<HrmsTab>("dashboard")
  const [empQuery, setEmpQuery] = useState("")
  const [deptFilter, setDeptFilter] = useState("All")
  const [leaveStatuses, setLeaveStatuses] = useState<Record<string, LeaveDecision>>({
    "LR-21": "Approved",
    "LR-22": "Pending",
    "LR-23": "Pending",
    "LR-24": "Pending",
  })

  const sidebarTabs: Array<{ id: HrmsTab; label: string; icon: LucideIcon }> = [
    { id: "dashboard", label: "Dashboard", icon: BarChart3 },
    { id: "employees", label: "Employees", icon: Users },
    { id: "attendance", label: "Attendance", icon: Clock },
    { id: "leaves", label: "Leaves", icon: CalendarDays },
    { id: "payroll", label: "Payroll", icon: Wallet },
    { id: "departments", label: "Departments", icon: Building2 },
    { id: "reports", label: "Reports", icon: FileSpreadsheet },
  ]

  const departments = useMemo(
    () => ["All", ...Array.from(new Set(HRMS_SAMPLE_EMPLOYEES.map((e) => e.department)))],
    [],
  )

  const filteredEmployees = useMemo(() => {
    const q = empQuery.trim().toLowerCase()
    return HRMS_SAMPLE_EMPLOYEES.filter((emp) => {
      const matchDept = deptFilter === "All" || emp.department === deptFilter
      const matchQuery =
        !q ||
        emp.name.toLowerCase().includes(q) ||
        emp.department.toLowerCase().includes(q) ||
        emp.designation.toLowerCase().includes(q)
      return matchDept && matchQuery
    })
  }, [empQuery, deptFilter])

  const pendingLeaveCount =
    3 +
    Object.values(leaveStatuses).filter((s) => s === "Pending").length

  return (
    <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl overflow-hidden">
      {/* Top Application Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-teal-700 text-white flex items-center justify-center font-bold text-xs shadow-sm shrink-0">
            HR
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-zinc-950 dark:text-white truncate">
              NexaHRMS Platform Workspace
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
              Workforce, Attendance, Leave &amp; Payroll Overview · Visual UI Demo
            </p>
          </div>
        </div>

        <Badge className="rounded-full bg-teal-700/10 dark:bg-teal-400/15 text-teal-800 dark:text-teal-300 border border-teal-700/20 text-[11px] font-semibold">
          Interactive Marketing Preview (Sample Data)
        </Badge>
      </div>

      <div className="grid lg:grid-cols-12 min-h-[500px]">
        {/* Interactive Sidebar */}
        <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-3 sm:p-4">
          <p className="hidden lg:block px-2.5 pb-2 text-[10px] font-bold uppercase tracking-widest text-zinc-400">
            HRMS Modules
          </p>
          <nav
            aria-label="NexaHRMS Dashboard Modules"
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
                      : "text-zinc-600 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-900 hover:text-zinc-950 dark:hover:text-white",
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </nav>

          <div className="hidden lg:block mt-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 space-y-2 text-[11px]">
            <p className="font-bold text-zinc-950 dark:text-white">Active Summary</p>
            <div className="flex justify-between text-zinc-600 dark:text-zinc-300">
              <span>Employees</span>
              <strong className="text-zinc-950 dark:text-white">128</strong>
            </div>
            <div className="flex justify-between text-zinc-600 dark:text-zinc-300">
              <span>Present Today</span>
              <strong className="text-emerald-700 dark:text-emerald-400">112</strong>
            </div>
            <div className="flex justify-between text-zinc-600 dark:text-zinc-300">
              <span>Pending Leaves</span>
              <strong className="text-amber-700 dark:text-amber-300">{pendingLeaveCount}</strong>
            </div>
          </div>
        </aside>

        {/* Active View Content */}
        <div className="lg:col-span-9 p-4 sm:p-6 min-w-0 bg-white dark:bg-zinc-900">
          {/* 1. DASHBOARD */}
          {activeTab === "dashboard" && (
            <div className="space-y-5 animate-hero-enter">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-zinc-950 dark:text-white">
                    Workforce Dashboard
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Centralized snapshot of headcount, daily attendance, leave queue, and departments.
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setActiveTab("leaves")}
                  className="rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs"
                >
                  Review Leave Queue ({pendingLeaveCount})
                </Button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {[
                  { label: "Total Employees", value: "128", tone: "text-zinc-950 dark:text-white" },
                  { label: "Present Today", value: "112", tone: "text-emerald-700 dark:text-emerald-400" },
                  { label: "On Leave", value: "8", tone: "text-amber-700 dark:text-amber-300" },
                  { label: "Pending Leave Requests", value: String(pendingLeaveCount), tone: "text-rose-600 dark:text-rose-400" },
                  { label: "Departments", value: "8", tone: "text-teal-700 dark:text-teal-400" },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-3"
                  >
                    <p className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400">{kpi.label}</p>
                    <p className={cn("mt-1 text-xl font-extrabold tabular-nums", kpi.tone)}>{kpi.value}</p>
                  </div>
                ))}
              </div>

              <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#f6f6f4] dark:bg-zinc-950 text-zinc-500 dark:text-zinc-300 uppercase text-[10px]">
                    <tr>
                      <th className="px-4 py-2.5">Employee</th>
                      <th className="px-4 py-2.5">Department</th>
                      <th className="px-4 py-2.5">Designation</th>
                      <th className="px-4 py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800">
                    {HRMS_SAMPLE_EMPLOYEES.slice(0, 4).map((emp) => (
                      <tr key={emp.id} className="hover:bg-[#f6f6f4]/60 dark:hover:bg-zinc-800/40">
                        <td className="px-4 py-2.5 font-semibold text-zinc-950 dark:text-white">{emp.name}</td>
                        <td className="px-4 py-2.5 text-zinc-600 dark:text-zinc-300">{emp.department}</td>
                        <td className="px-4 py-2.5 text-zinc-600 dark:text-zinc-300">{emp.designation}</td>
                        <td className="px-4 py-2.5">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 text-[10px] font-bold">
                            {emp.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 2. EMPLOYEES */}
          {activeTab === "employees" && (
            <div className="space-y-4 animate-hero-enter">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={empQuery}
                    onChange={(e) => setEmpQuery(e.target.value)}
                    placeholder="Search employee, department, or designation..."
                    aria-label="Search sample employees"
                    className="w-full h-9 pl-9 pr-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-[#f6f6f4] dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {departments.map((dept) => (
                    <button
                      key={dept}
                      type="button"
                      onClick={() => setDeptFilter(dept)}
                      className={cn(
                        "px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap border",
                        deptFilter === dept
                          ? "bg-teal-700 text-white border-teal-700"
                          : "bg-white dark:bg-zinc-950 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800",
                      )}
                    >
                      {dept}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#f6f6f4] dark:bg-zinc-950 text-zinc-500 dark:text-zinc-300 uppercase text-[10px]">
                    <tr>
                      <th className="px-3.5 py-2.5">ID</th>
                      <th className="px-3.5 py-2.5">Employee</th>
                      <th className="px-3.5 py-2.5">Department</th>
                      <th className="px-3.5 py-2.5">Designation</th>
                      <th className="px-3.5 py-2.5">Joining Date</th>
                      <th className="px-3.5 py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800">
                    {filteredEmployees.map((emp) => (
                      <tr key={emp.id}>
                        <td className="px-3.5 py-2.5 font-mono text-teal-700 dark:text-teal-400">{emp.empCode}</td>
                        <td className="px-3.5 py-2.5 font-semibold text-zinc-950 dark:text-white">{emp.name}</td>
                        <td className="px-3.5 py-2.5">{emp.department}</td>
                        <td className="px-3.5 py-2.5 text-zinc-600 dark:text-zinc-300">{emp.designation}</td>
                        <td className="px-3.5 py-2.5 text-zinc-500 dark:text-zinc-400">{emp.joined}</td>
                        <td className="px-3.5 py-2.5">
                          <span
                            className={cn(
                              "px-2 py-0.5 rounded-full text-[10px] font-bold",
                              emp.status === "Active"
                                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                                : "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
                            )}
                          >
                            {emp.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. ATTENDANCE */}
          {activeTab === "attendance" && (
            <div className="space-y-4 animate-hero-enter">
              <div>
                <h3 className="text-lg font-bold text-zinc-950 dark:text-white">
                  Daily Attendance Overview
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Track present count, absences, late arrivals, and early departures across teams.
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Present", count: 112, tone: "border-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/25 text-emerald-700 dark:text-emerald-300" },
                  { label: "On Leave", count: 8, tone: "border-amber-300 bg-amber-50/70 dark:bg-amber-950/25 text-amber-800 dark:text-amber-300" },
                  { label: "Late Arrivals", count: 5, tone: "border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 text-zinc-900 dark:text-white" },
                  { label: "Absent", count: 3, tone: "border-rose-300 bg-rose-50/70 dark:bg-rose-950/25 text-rose-700 dark:text-rose-300" },
                ].map((stat) => (
                  <div key={stat.label} className={cn("rounded-xl border p-3.5", stat.tone)}>
                    <p className="text-[10px] font-bold uppercase">{stat.label}</p>
                    <p className="mt-1 text-2xl font-extrabold tabular-nums">{stat.count}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200/70 dark:divide-zinc-800 text-xs">
                {HRMS_SAMPLE_EMPLOYEES.map((emp) => (
                  <div key={emp.id} className="px-4 py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-zinc-950 dark:text-white">{emp.name}</p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{emp.department} · {emp.designation}</p>
                    </div>
                    <span
                      className={cn(
                        "px-2.5 py-0.5 rounded-full text-[10px] font-bold",
                        emp.attendance === "Present"
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                          : emp.attendance === "Late"
                            ? "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                            : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
                      )}
                    >
                      {emp.attendance}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. LEAVES (Interactive Approve / Reject) */}
          {activeTab === "leaves" && (
            <div className="space-y-4 animate-hero-enter">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-zinc-950 dark:text-white">
                    Leave Requests &amp; Approval Workflow
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Click Approve or Reject on sample entries to preview workflow state changes.
                  </p>
                </div>
                <span className="text-xs font-bold text-amber-700 dark:text-amber-300">
                  Pending Queue: {pendingLeaveCount}
                </span>
              </div>

              <div className="space-y-2.5">
                {INITIAL_LEAVE_REQUESTS.map((req) => {
                  const status = leaveStatuses[req.id] ?? req.initialStatus
                  return (
                    <div
                      key={req.id}
                      className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-zinc-950 dark:text-white">
                          {req.name} <span className="text-zinc-500 font-normal">({req.dept})</span>
                        </p>
                        <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
                          {req.type} · {req.dates}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          className={cn(
                            "border-0 text-[10px]",
                            status === "Approved"
                              ? "bg-emerald-600 text-white"
                              : status === "Rejected"
                                ? "bg-rose-600 text-white"
                                : "bg-amber-600 text-white",
                          )}
                        >
                          {status}
                        </Badge>
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          aria-label={`Approve ${req.name} leave`}
                          onClick={() => setLeaveStatuses((s) => ({ ...s, [req.id]: "Approved" }))}
                          className="h-7 w-7 rounded-lg"
                        >
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          aria-label={`Reject ${req.name} leave`}
                          onClick={() => setLeaveStatuses((s) => ({ ...s, [req.id]: "Rejected" }))}
                          className="h-7 w-7 rounded-lg"
                        >
                          <X className="w-3.5 h-3.5 text-rose-600" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* 5. PAYROLL */}
          {activeTab === "payroll" && (
            <div className="space-y-4 animate-hero-enter">
              <div>
                <h3 className="text-lg font-bold text-zinc-950 dark:text-white">
                  Monthly Payroll Workflow Overview
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Organize salary structures, allowances, deductions, and monthly payroll summaries (sample figures).
                </p>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#f6f6f4] dark:bg-zinc-950 text-zinc-500 dark:text-zinc-300 uppercase text-[10px]">
                    <tr>
                      <th className="px-3.5 py-2.5">Employee</th>
                      <th className="px-3.5 py-2.5">Base Pay</th>
                      <th className="px-3.5 py-2.5">Allowances</th>
                      <th className="px-3.5 py-2.5">Deductions</th>
                      <th className="px-3.5 py-2.5">Summary</th>
                      <th className="px-3.5 py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800">
                    {PAYROLL_SAMPLE_ROWS.map((row) => (
                      <tr key={row.name}>
                        <td className="px-3.5 py-2.5 font-semibold text-zinc-950 dark:text-white">
                          {row.name} <span className="text-zinc-400 font-normal">({row.dept})</span>
                        </td>
                        <td className="px-3.5 py-2.5 tabular-nums">{row.base}</td>
                        <td className="px-3.5 py-2.5 text-emerald-700 dark:text-emerald-400 tabular-nums">+{row.allowances}</td>
                        <td className="px-3.5 py-2.5 text-rose-600 dark:text-rose-400 tabular-nums">-{row.deductions}</td>
                        <td className="px-3.5 py-2.5 font-bold text-zinc-950 dark:text-white tabular-nums">{row.net}</td>
                        <td className="px-3.5 py-2.5">
                          <span className="px-2 py-0.5 rounded-full bg-teal-700/10 text-teal-800 dark:bg-teal-400/15 dark:text-teal-300 text-[10px] font-bold">
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 6. DEPARTMENTS */}
          {activeTab === "departments" && (
            <div className="space-y-4 animate-hero-enter">
              <div>
                <h3 className="text-lg font-bold text-zinc-950 dark:text-white">
                  Departments &amp; Team Structure (8 Teams)
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Track employee counts and leads assigned to every organizational department.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {HRMS_DEPARTMENTS.map((dept) => (
                  <div
                    key={dept.name}
                    className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-3.5 space-y-1.5"
                  >
                    <p className="text-xs font-bold text-zinc-950 dark:text-white truncate">{dept.name}</p>
                    <p className="text-xl font-extrabold text-teal-700 dark:text-teal-400 tabular-nums">
                      {dept.headcount} <span className="text-[11px] font-normal text-zinc-500">Staff</span>
                    </p>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                      Lead: {dept.lead} · {dept.present} present
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. REPORTS */}
          {activeTab === "reports" && (
            <div className="space-y-4 animate-hero-enter">
              <div>
                <h3 className="text-lg font-bold text-zinc-950 dark:text-white">
                  HR Summary Reports Overview
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Structured visibility across employee status, attendance totals, leaves, and payroll summaries.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-3.5">
                {[
                  { title: "Employee Headcount Report", meta: "128 total active staff across 8 departments", icon: Users },
                  { title: "Attendance Summary Report", meta: "112 present · 5 late · 8 on leave · 3 absent", icon: UserCheck },
                  { title: "Leave Balance & Approval Report", meta: "6 pending requests organized by leave type", icon: CalendarDays },
                  { title: "Department Payroll Overview", meta: "Salary structure totals, allowances & deductions", icon: Wallet },
                ].map((rep) => {
                  const Icon = rep.icon
                  return (
                    <div
                      key={rep.title}
                      className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#f6f6f4] dark:bg-zinc-950 p-4 flex items-start gap-3"
                    >
                      <div className="w-9 h-9 rounded-lg bg-teal-700 text-white flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-zinc-950 dark:text-white">{rep.title}</p>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">{rep.meta}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
