export type HrmsFeatureArea = {
  id: string
  code: string
  title: string
  description: string
  capabilities: string[]
  previewBadge: string
  previewRows: Array<{ label: string; meta: string; status: string }>
}

export type HrmsSampleEmployee = {
  id: string
  empCode: string
  name: string
  department: string
  designation: string
  joined: string
  status: "Active" | "On Leave"
  attendance: "Present" | "On Leave" | "Late"
}

export const HRMS_FEATURE_AREAS: readonly HrmsFeatureArea[] = [
  {
    id: "employees",
    code: "A",
    title: "Employee Management",
    description:
      "Manage employee information, departments, designations and employment details from a centralized system.",
    previewBadge: "Directory & Profiles",
    capabilities: [
      "Employee profiles & contact details",
      "Employee ID management",
      "Department & designation records",
      "Joining date & employment info",
      "Employee documents & status tracking",
      "Employee directory with search & filters",
    ],
    previewRows: [
      { label: "Aisha Khan · EMP-014", meta: "HR · HR Manager · Joined Mar 2023", status: "Active" },
      { label: "Rahul Patel · EMP-039", meta: "IT · Software Developer · Joined Aug 2024", status: "Active" },
    ],
  },
  {
    id: "attendance",
    code: "B",
    title: "Attendance Management",
    description:
      "Track employee attendance and monitor daily workforce activity cleanly across departments.",
    previewBadge: "Daily Tracking",
    capabilities: [
      "Daily attendance records",
      "Present & absent tracking",
      "Late arrivals monitoring",
      "Early departures visibility",
      "Attendance reports & summaries",
      "Attendance history & workflows",
    ],
    previewRows: [
      { label: "Present Today: 112", meta: "On-time check-ins across 8 teams", status: "87.5%" },
      { label: "Late: 5 · On Leave: 8 · Absent: 3", meta: "Daily workforce status overview", status: "Live Log" },
    ],
  },
  {
    id: "leaves",
    code: "C",
    title: "Leave Management",
    description:
      "Simplify leave requests, approvals and employee leave tracking with transparent history.",
    previewBadge: "Approvals & Balances",
    capabilities: [
      "Leave requests & leave types",
      "Leave balances tracking",
      "Structured approval workflow",
      "Approved & rejected requests log",
      "Leave history per employee",
      "Team leave calendar view",
    ],
    previewRows: [
      { label: "Pending Leave Requests (6)", meta: "Casual, Sick & Earned leave queue", status: "Review" },
      { label: "Approved Upcoming Leave", meta: "Synced with team calendar", status: "Approved" },
    ],
  },
  {
    id: "payroll",
    code: "D",
    title: "Payroll Management",
    description:
      "Organize salary information and payroll workflows in a centralized HR system.",
    previewBadge: "Salary Workflows",
    capabilities: [
      "Salary structure management",
      "Salary records per employee",
      "Monthly payroll summaries",
      "Allowances & deductions entries",
      "Structured payroll approval workflow",
      "Monthly payroll history archive",
    ],
    previewRows: [
      { label: "Monthly Salary Records", meta: "Base salary + allowances - deductions", status: "Structured" },
      { label: "Department Payroll Summary", meta: "Prepared across active staff", status: "Workflow" },
    ],
  },
  {
    id: "departments",
    code: "E",
    title: "Department & Designation Management",
    description:
      "Organize your company workforce into departments, designations and structured assignments.",
    previewBadge: "Org Structure",
    capabilities: [
      "Department creation & organization",
      "Designation catalog management",
      "Employee assignment by team",
      "Department-wise employee tracking",
      "Clear role reporting structure",
    ],
    previewRows: [
      { label: "8 Active Departments", meta: "HR, IT, Sales, Finance, Ops, Support", status: "Organized" },
      { label: "Designation Mapping", meta: "Consistent job titles across teams", status: "Active" },
    ],
  },
  {
    id: "documents",
    code: "F",
    title: "Employee Documents",
    description:
      "Keep employee-related documentation organized and accessible within staff records.",
    previewBadge: "Central Records",
    capabilities: [
      "Employee document records",
      "Document categorization",
      "Employee-wise document lookup",
      "Structured digital file organization",
      "Quick access during HR administration",
    ],
    previewRows: [
      { label: "Onboarding & Identity Records", meta: "Organized per employee profile", status: "Indexed" },
      { label: "Offer Letters & Role Records", meta: "Clean category grouping", status: "Stored" },
    ],
  },
  {
    id: "reports",
    code: "G",
    title: "HR Reports & Analytics",
    description:
      "Gain better visibility into workforce operations through structured HR reports and dashboards.",
    previewBadge: "Workforce Insights",
    capabilities: [
      "Employee & status reports",
      "Attendance summary reports",
      "Leave utilization reports",
      "Department headcount reports",
      "Payroll workflow summaries",
      "HR overview dashboards",
    ],
    previewRows: [
      { label: "Headcount & Department Split", meta: "128 employees across 8 teams", status: "Summary" },
      { label: "Attendance & Leave Trends", meta: "Monthly operational breakdowns", status: "Ready" },
    ],
  },
  {
    id: "roles",
    code: "H",
    title: "Role-Based Access & HR Administration",
    description:
      "Control access to HR information and administrative functions according to roles assigned across the organization.",
    previewBadge: "Access Governance",
    capabilities: [
      "Structured role management",
      "Permission-based module access",
      "HR Admin administrative workspace",
      "Manager review access",
      "Restricted view of sensitive HR records",
    ],
    previewRows: [
      { label: "HR Admin & Management Roles", meta: "Scoped access to staff & payroll views", status: "Role Scoped" },
      { label: "Sensitive Record Controls", meta: "Separated by organizational role", status: "Controlled" },
    ],
  },
] as const

export const HRMS_SAMPLE_EMPLOYEES: readonly HrmsSampleEmployee[] = [
  {
    id: "emp-1",
    empCode: "EMP-101",
    name: "Aisha Khan",
    department: "HR",
    designation: "HR Manager",
    joined: "12 Mar 2023",
    status: "Active",
    attendance: "Present",
  },
  {
    id: "emp-2",
    empCode: "EMP-104",
    name: "Rahul Patel",
    department: "IT",
    designation: "Software Developer",
    joined: "04 Aug 2024",
    status: "Active",
    attendance: "Present",
  },
  {
    id: "emp-3",
    empCode: "EMP-109",
    name: "Neha Shah",
    department: "Sales",
    designation: "Sales Executive",
    joined: "19 Jan 2024",
    status: "Active",
    attendance: "Present",
  },
  {
    id: "emp-4",
    empCode: "EMP-112",
    name: "Arjun Mehta",
    department: "Finance",
    designation: "Accountant",
    joined: "08 Nov 2023",
    status: "Active",
    attendance: "Late",
  },
  {
    id: "emp-5",
    empCode: "EMP-118",
    name: "Priya Nair",
    department: "Operations",
    designation: "Operations Lead",
    joined: "15 May 2023",
    status: "On Leave",
    attendance: "On Leave",
  },
  {
    id: "emp-6",
    empCode: "EMP-124",
    name: "Karan Joshi",
    department: "Support",
    designation: "Support Specialist",
    joined: "02 Feb 2025",
    status: "Active",
    attendance: "Present",
  },
] as const

export const HRMS_DEPARTMENTS = [
  { name: "IT & Engineering", headcount: 34, lead: "Rahul Patel", present: 31 },
  { name: "Sales", headcount: 24, lead: "Neha Shah", present: 21 },
  { name: "Operations", headcount: 22, lead: "Priya Nair", present: 19 },
  { name: "Customer Support", headcount: 16, lead: "Karan Joshi", present: 14 },
  { name: "Manufacturing / Floor", headcount: 14, lead: "Vikram Desai", present: 12 },
  { name: "Finance", headcount: 8, lead: "Arjun Mehta", present: 7 },
  { name: "Human Resources", headcount: 6, lead: "Aisha Khan", present: 5 },
  { name: "Administration", headcount: 4, lead: "Ritu Verma", present: 3 },
] as const

export const HRMS_BENEFITS = [
  { title: "Centralized Employee Information", detail: "Access profiles, IDs, roles, and contacts in one place." },
  { title: "Simplified Attendance Tracking", detail: "Monitor daily check-ins, absences, and late arrivals clearly." },
  { title: "Organized Leave Management", detail: "Review leave requests, balances, and calendars cleanly." },
  { title: "Structured Payroll Workflows", detail: "Maintain salary structures, allowances, deductions, and summaries." },
  { title: "Better Workforce Visibility", detail: "See present headcount, leave distribution, and active teams live." },
  { title: "Organized HR Records", detail: "Keep employee documentation and histories cleanly grouped." },
  { title: "Streamlined HR Administration", detail: "Assign HR Admin and manager roles consistently." },
  { title: "Improved Workforce Management", detail: "Standardize day-to-day people operations across departments." },
] as const

export const HRMS_WHY_BLOCKS = [
  {
    id: "organized",
    title: "Organized Workforce",
    description: "Manage employee information, departments, designations, and documents in one centralized system.",
  },
  {
    id: "simplified",
    title: "Simplified Operations",
    description: "Reduce repetitive HR management work through structured attendance, leave, and payroll workflows.",
  },
  {
    id: "visibility",
    title: "Better Visibility",
    description: "Access clear workforce summaries, department counts, and structured HR reports anytime.",
  },
  {
    id: "scalable",
    title: "Scalable Management",
    description: "Keep employee records and people processes organized smoothly as your teams expand.",
  },
] as const

export const HRMS_BUSINESS_SIZES = [
  { name: "Small & Medium Businesses", detail: "Replace scattered spreadsheets with one structured HR hub." },
  { name: "Offices & Corporate Teams", detail: "Organize departments, leave approvals, and daily attendance." },
  { name: "IT Companies", detail: "Track project teams, role designations, leave calendars, and salaries." },
  { name: "Retail Businesses", detail: "Maintain multi-role staff records, shifts/attendance, and leave balances." },
  { name: "Manufacturing Companies", detail: "Monitor large floor departments, daily presence, and staff rosters." },
  { name: "Service Businesses", detail: "Keep growing field and office teams organized under clear HR workflows." },
  { name: "Growing Organizations", detail: "Onboard new hires consistently with structured directories and documents." },
] as const

export const HRMS_BUSINESS_TYPES = [
  "Small & Medium Business",
  "IT / Software Company",
  "Corporate / Office Team",
  "Retail Business",
  "Manufacturing Company",
  "Service Business",
  "Growing Organization",
] as const
