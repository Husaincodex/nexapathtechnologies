export type PosFeatureModule = {
  id: string
  title: string
  subtitle: string
  accent: string
  items: string[]
}

export type PosPreviewProduct = {
  id: string
  sku: string
  name: string
  category: string
  price: number
  cost: number
  stock: number
  minStock: number
  gstRate: number
  hsn: string
  unit: string
}

export type PosIndustryUseCase = {
  id: string
  name: string
  summary: string
  highlight: string
  workflows: string[]
}

export type PosBenefit = {
  id: string
  title: string
  description: string
  metricTag: string
}

export type PosTourSlide = {
  id: string
  code: string
  route: string
  tabLabel: string
  title: string
  subtitle: string
  description: string
  highlights: string[]
  metrics: Array<{ label: string; value: string; tone?: "teal" | "emerald" | "amber" | "zinc" }>
  rows: Array<{ title: string; meta: string; badge: string; badgeTone?: "teal" | "emerald" | "amber" | "rose" }>
}

export type PosRegionTaxMode = {
  id: string
  region: string
  currency: string
  taxSystem: string
  taxIdLabel: string
  sampleInvoiceLine: string
  notes: string
}

/**
 * Verified feature modules implemented inside NexaPath POS (https://nexapathpos.netlify.app/).
 */
export const POS_FEATURE_MODULES: readonly PosFeatureModule[] = [
  {
    id: "billing",
    title: "Smart Billing & Checkout",
    subtitle: "Fast counter checkout with shortcuts and receipt control",
    accent: "from-teal-700 to-teal-500",
    items: [
      "Fast barcode scan and instant product search",
      "Quantity adjustments and authorized price overrides",
      "Item-level and bill-level discount controls",
      "Hold and resume draft bills mid-queue",
      "Thermal (58mm / 80mm) and A4 tax invoice printing",
      "Configurable POS keyboard shortcuts (F1–F12)",
    ],
  },
  {
    id: "inventory",
    title: "Product & Inventory Management",
    subtitle: "Real-time stock control across categories and branches",
    accent: "from-zinc-900 to-teal-700",
    items: [
      "Organize catalog by products, brands, and categories",
      "Configurable minimum and maximum stock alert thresholds",
      "Low-stock warnings, out-of-stock alerts, and batch expiry tracking",
      "Stock adjustments, full movement history, and stock audits",
      "Inter-branch stock transfers with transfer notes",
      "Barcode label printing and bulk selling price updates",
    ],
  },
  {
    id: "reports",
    title: "Sales Analytics & Reports",
    subtitle: "Actionable daily, weekly, and monthly store visibility",
    accent: "from-teal-800 to-emerald-600",
    items: [
      "Daily, weekly, and monthly sales and profit summaries",
      "Sales revenue trend tracking and gross profit estimates",
      "Performance breakdowns by product, category, and employee",
      "Net profit tracking (Gross Profit minus Operational Expenses)",
      "Inventory cost and expected retail valuation reports",
      "Full backup download, restore, and CSV / JSON export",
    ],
  },
  {
    id: "customers",
    title: "Customer Management & Credit Recovery",
    subtitle: "Customer profiles, loyalty points, and due reminders",
    accent: "from-emerald-700 to-teal-600",
    items: [
      "Maintain customer records, contact info, and customer types",
      "Lifetime purchase volume and complete billing history",
      "Loyalty points tracking per returning shopper",
      "Customer credit limits and outstanding credit ledgers",
      "Monthly credit recovery targets and due date reminders",
    ],
  },
  {
    id: "staff",
    title: "Employee & Staff Permissions",
    subtitle: "Role matrix, register shifts, and immutable audit logs",
    accent: "from-zinc-800 to-zinc-700",
    items: [
      "Dedicated staff and employee accounts with employee codes",
      "Built-in roles: Super Admin, Store Manager, Inventory Manager, Cashier",
      "Granular permissions (override prices, close shifts, view audit logs)",
      "Cash register open/close shift reconciliation history",
      "Immutable audit logs recording every critical change",
    ],
  },
  {
    id: "expenses",
    title: "Purchases, Suppliers & Expenses",
    subtitle: "Track store operating spend and vendor payables",
    accent: "from-amber-600 to-orange-600",
    items: [
      "Manage suppliers with GSTIN and pending supplier payables",
      "Create purchase orders, receive stock, and record vendor payments",
      "Record everyday operating expenses by category",
      "Factor expenses cleanly into net profit calculations",
    ],
  },
  {
    id: "payments",
    title: "Multi-Payment & Returns Support",
    subtitle: "Flexible tender types with split-bill and refund flows",
    accent: "from-teal-700 to-cyan-600",
    items: [
      "Cash register tender with automatic change returned calculation",
      "UPI and Digital Wallet transaction reference logging",
      "Credit Card / Debit Card and customer store credit support",
      "Split payment support combining multiple methods on one bill",
      "Returns & refunds processing with return reason tracking",
    ],
  },
  {
    id: "gst",
    title: "GST & Global Tax Management",
    subtitle: "India CGST/SGST/IGST split or international VAT & Sales Tax",
    accent: "from-zinc-900 to-emerald-700",
    items: [
      "GST-ready billing with HSN codes and per-item tax rates",
      "Intrastate (CGST + SGST) and Interstate (IGST) automatic split",
      "Supports TRN (Dubai/UAE), EIN (USA/Canada), VAT (Europe), GSTIN (India)",
      "Dedicated GST report tab with taxable turnover breakdown",
      "Configurable inclusive or exclusive tax pricing mode",
    ],
  },
] as const

export const POS_TOUR_SLIDES: readonly PosTourSlide[] = [
  {
    id: "slide-dashboard",
    code: "01",
    route: "/",
    tabLabel: "Dashboard",
    title: "Business Dashboard & Live Financial Snapshot",
    subtitle: "Daily revenue, payment tenders, profit estimates, and urgent warnings in one view.",
    description:
      "Open the store shift with immediate clarity across Cash Today, UPI/Card settlements, Pending Customer Credit, Gross Profit Estimate, and Urgent Low-Stock or Expiry alerts.",
    highlights: [
      "Cash, Card, UPI & Credit split right on the home screen",
      "Low stock warnings, out-of-stock alerts & expiring batch notices",
      "Monthly Credit Recovery progress bar against target",
    ],
    metrics: [
      { label: "Cash + UPI Today", value: "₹14,298", tone: "teal" },
      { label: "Gross Profit Est.", value: "31.4%", tone: "emerald" },
      { label: "Stock Warnings", value: "3 Flagged", tone: "amber" },
    ],
    rows: [
      { title: "Main Branch · Register Shift #04", meta: "Cashier on duty · Balanced drawer", badge: "Shift Open", badgeTone: "emerald" },
      { title: "Credit Recovery Progress", meta: "Monthly collection target tracking active", badge: "On Track", badgeTone: "teal" },
      { title: "Products Expiring Soon", meta: "Batch monitor · Threshold rules enabled", badge: "Monitor", badgeTone: "amber" },
    ],
  },
  {
    id: "slide-pos",
    code: "02",
    route: "/pos",
    tabLabel: "POS Terminal",
    title: "Fast Barcode Checkout & Held Draft Queue",
    subtitle: "Designed for busy checkout counters with keyboard shortcuts and split payments.",
    description:
      "Search products or scan barcodes instantly, adjust quantities, apply item or bill-level discounts, hold queued bills, and settle with Cash, UPI, Card, or Split Payment.",
    highlights: [
      "Hold & resume pending customer bills without losing items",
      "Print 58mm/80mm Thermal receipts or full A4 Tax Invoices",
      "Configurable keyboard shortcuts (Search, Customer, Hold Bill)",
    ],
    metrics: [
      { label: "Receipt Formats", value: "58mm / 80mm / A4", tone: "teal" },
      { label: "Split Payments", value: "Multi-Tender", tone: "emerald" },
      { label: "Shortcuts", value: "F1–F12 Ready", tone: "zinc" },
    ],
    rows: [
      { title: "INV-2048 · Walk-in Customer", meta: "3 items · Paid via UPI ref #409281", badge: "₹1,879", badgeTone: "emerald" },
      { title: "DRAFT-12 · Held Counter Bill", meta: "2 items · Saved while customer shops", badge: "Held Bill", badgeTone: "amber" },
      { title: "INV-2045 · Split Tender Checkout", meta: "Cash + Card settlement completed", badge: "Split Paid", badgeTone: "teal" },
    ],
  },
  {
    id: "slide-catalog",
    code: "03",
    route: "/products",
    tabLabel: "Catalog & SKUs",
    title: "Product Catalog, Batches, HSN & Barcode Labels",
    subtitle: "Maintain pricing, brands, tax slabs, batch dates, and print barcode labels.",
    description:
      "Every SKU supports Brand, Category, Cost & Selling price tiers, HSN code, GST/VAT tax slab, min/max stock threshold, batch number, and barcode label printing.",
    highlights: [
      "Bulk selling price updates across filtered catalog items",
      "Track Batch Numbers, Manufacturing Date & Expiry Date",
      "Built-in Barcode Label Printing directly from catalog",
    ],
    metrics: [
      { label: "Pricing Mode", value: "Inclusive / Excl.", tone: "teal" },
      { label: "Tax Assignment", value: "HSN + Tax %", tone: "zinc" },
      { label: "Stock Guards", value: "Min & Max Alert", tone: "amber" },
    ],
    rows: [
      { title: "NP-1042 · Wireless Barcode Scanner Pro", meta: "Electronics · HSN 8471 · 18% GST", badge: "18 in stock", badgeTone: "emerald" },
      { title: "NP-2018 · Thermal Receipt Roll 80mm", meta: "Supplies · Min Alert: 10 packs", badge: "4 left", badgeTone: "amber" },
      { title: "NP-6204 · USB-C Fast Wall Adapter 30W", meta: "Electronics · Reorder queued", badge: "Out of Stock", badgeTone: "rose" },
    ],
  },
  {
    id: "slide-inventory",
    code: "04",
    route: "/inventory",
    tabLabel: "Inventory & Transfers",
    title: "Multi-Branch Inventory, Movements & Transfers",
    subtitle: "Full visibility from stock valuation to inter-branch transfers and adjustments.",
    description:
      "Track Cost Valuation alongside Expected Retail Valuation, audit every sale deduction or purchase receipt in Stock Movement History, and transfer stock across store branches.",
    highlights: [
      "Stock adjustments for damage, audit reconciliation, or opening count",
      "Inter-branch stock transfers with From/To branch notes",
      "Low-stock and zero-stock alerts surfaced automatically",
    ],
    metrics: [
      { label: "Cost Valuation", value: "Real-Time", tone: "teal" },
      { label: "Retail Valuation", value: "Auto Margin", tone: "emerald" },
      { label: "Branch Sync", value: "Transfer Logs", tone: "zinc" },
    ],
    rows: [
      { title: "MOV-91 · Sale Deduction (-2 pcs)", meta: "Main Store · Triggered by INV-2047", badge: "Synced", badgeTone: "teal" },
      { title: "MOV-90 · Purchase Order Receive (+24)", meta: "Main Store · Verified vendor batch", badge: "Stock In", badgeTone: "emerald" },
      { title: "MOV-89 · Inter-Branch Transfer (-5)", meta: "Main Store -> West Outlet", badge: "Transferred", badgeTone: "zinc" },
    ],
  },
  {
    id: "slide-customers",
    code: "05",
    route: "/credit-recovery",
    tabLabel: "Customers & Credit",
    title: "Customer CRM, Loyalty & Monthly Credit Recovery",
    subtitle: "Keep customer dues, credit limits, and monthly recovery targets under control.",
    description:
      "Manage customer types, lifetime spend, loyalty balances, and outstanding credit accounts with scheduled payment due dates and monthly target lock tracking.",
    highlights: [
      "Track credit limits and outstanding party balances",
      "Payment Due Reminders to prevent overdue leakage",
      "Monthly Collection Target tracker with surplus & undo safety",
    ],
    metrics: [
      { label: "Customer Types", value: "Retail / Wholesale", tone: "zinc" },
      { label: "Credit Control", value: "Limit Alerts", tone: "amber" },
      { label: "Recovery Target", value: "Month Tracking", tone: "emerald" },
    ],
    rows: [
      { title: "Rohan Enterprises · Credit Party", meta: "Lifetime ₹1,48,900 · Due in 5 days", badge: "Due Alert", badgeTone: "amber" },
      { title: "Patel General Mart · Verified Account", meta: "Partial payment recorded · Cheque ref", badge: "Collected", badgeTone: "emerald" },
      { title: "Loyalty Points & Purchase Ledger", meta: "Full invoice history per customer profile", badge: "CRM Synced", badgeTone: "teal" },
    ],
  },
  {
    id: "slide-purchases",
    code: "06",
    route: "/purchases",
    tabLabel: "Purchases & Expenses",
    title: "Suppliers, Purchase Orders & Operating Expenses",
    subtitle: "Control inbound stock procurement, vendor payables, and daily expenses.",
    description:
      "Maintain supplier GSTINs and pending payables, raise purchase orders that increment stock upon receiving, and log operational store expenses for accurate net profit.",
    highlights: [
      "Pending Supplier Payables and partial payment tracking",
      "Purchase Orders seamlessly receive inventory on arrival",
      "Categorized Expenses automatically adjust Net Profit metrics",
    ],
    metrics: [
      { label: "Purchase Flow", value: "PO -> Stock In", tone: "teal" },
      { label: "Vendor Payables", value: "Ledger Tracked", tone: "amber" },
      { label: "Expense Impact", value: "Net Profit View", tone: "emerald" },
    ],
    rows: [
      { title: "PO-318 · Metro Hardware Distributors", meta: "Supplier GSTIN verified · 24 units received", badge: "Received", badgeTone: "emerald" },
      { title: "Pending Supplier Payable", meta: "Balance tracked against supplier account", badge: "Payable Due", badgeTone: "amber" },
      { title: "EXP-104 · Store Electricity & Packaging", meta: "Deducted in Net Profit Report", badge: "Expense Logged", badgeTone: "zinc" },
    ],
  },
  {
    id: "slide-reports",
    code: "07",
    route: "/reports/gst",
    tabLabel: "GST & Reports",
    title: "Profit Analytics, GST Split & Multi-Region Tax Engine",
    subtitle: "One POS Platform for India, Dubai/UAE, USA, Europe & Worldwide Retail.",
    description:
      "Monitor sales revenue trends, product/category/employee profitability, CGST+SGST / IGST breakdowns, and export clean CSV or full JSON backups anytime.",
    highlights: [
      "Month-wise Sales & Profit, By Product, By Category & By Employee",
      "Intrastate CGST+SGST, Interstate IGST, or VAT / Sales Tax",
      "One-click Data Backup & Restore + CSV spreadsheet exports",
    ],
    metrics: [
      { label: "Tax Modes", value: "GST Split / VAT", tone: "teal" },
      { label: "Analytics", value: "Product & Staff", tone: "emerald" },
      { label: "Data Portability", value: "CSV / JSON", tone: "zinc" },
    ],
    rows: [
      { title: "Intrastate CGST + SGST Summary", meta: "Taxable turnover & slab-wise collection", badge: "GST Ready", badgeTone: "teal" },
      { title: "Detailed Profit & Margin Report", meta: "Gross margin less categorized store expenses", badge: "Net Margin", badgeTone: "emerald" },
      { title: "Full Store Backup Archive", meta: "Export & restore business catalog + records", badge: "Protected", badgeTone: "zinc" },
    ],
  },
  {
    id: "slide-roles",
    code: "08",
    route: "/roles",
    tabLabel: "Roles & Audit",
    title: "Multi-Branch Access, Role Matrix & Immutable Audit Logs",
    subtitle: "Protect pricing, refunds, shifts, and financial edits with role permissions.",
    description:
      "Assign Super Admin, Store Manager, Inventory Manager, or Cashier access per branch, supervise cash register shifts, and review immutable audit logs.",
    highlights: [
      "Lock price overrides, credit targets & shift closing by role",
      "Close another staff shift with manager authorization & notes",
      "Immutable audit trail across logins, sales edits & settings",
    ],
    metrics: [
      { label: "Access Control", value: "4 Role Tiers", tone: "teal" },
      { label: "Branches", value: "Multi-Store", tone: "zinc" },
      { label: "Security Log", value: "Immutable Audit", tone: "emerald" },
    ],
    rows: [
      { title: "Super Admin & Store Manager", meta: "Full branches, collection targets & audit logs", badge: "Authorized", badgeTone: "emerald" },
      { title: "Cashier Register Permission", meta: "POS terminal checkout & own shift open/close", badge: "Scoped", badgeTone: "teal" },
      { title: "Cancel Invoice / Price Override Guard", meta: "Permission-checked & audit-recorded", badge: "Protected", badgeTone: "amber" },
    ],
  },
] as const

export const POS_REGIONAL_TAX_MODES: readonly PosRegionTaxMode[] = [
  {
    id: "india",
    region: "India",
    currency: "INR (₹)",
    taxSystem: "GST Split (CGST + SGST / IGST)",
    taxIdLabel: "GSTIN + HSN Codes",
    sampleInvoiceLine: "CGST 9% + SGST 9% · Intrastate / Interstate IGST toggle",
    notes: "Built-in HSN slabs, GST turnover report (/reports/gst), UPI digital wallet ref, and Khata credit ledger.",
  },
  {
    id: "uae",
    region: "Dubai / UAE",
    currency: "AED (د.إ)",
    taxSystem: "UAE VAT 5%",
    taxIdLabel: "TRN Number",
    sampleInvoiceLine: "VAT 5% Tax Breakdown · TRN displayed on 80mm/A4 Invoice",
    notes: "Configured for Asia/Dubai timezone, AED currency formatting, multi-branch stock transfers, and card/cash split.",
  },
  {
    id: "usa",
    region: "USA / Canada",
    currency: "USD ($)",
    taxSystem: "Regional Sales Tax / GST-HST",
    taxIdLabel: "EIN / Tax ID",
    sampleInvoiceLine: "State/Local Sales Tax rate + EIN header on customer receipt",
    notes: "Supports inclusive/exclusive tax modes, barcode label print, register shift reconciliation, and supplier POs.",
  },
  {
    id: "europe",
    region: "Europe / UK",
    currency: "EUR (€) / GBP (£)",
    taxSystem: "Standard VAT",
    taxIdLabel: "VAT Registration ID",
    sampleInvoiceLine: "Net + VAT summary across thermal and A4 tax invoices",
    notes: "Supports Europe/Berlin & Europe/London timezones, CSV/JSON financial exports, and staff role matrices.",
  },
] as const

export const POS_SHORTCUT_ACTIONS = [
  { keyLabel: "F1", action: "Toggle POS Shortcuts Help", scope: "Terminal" },
  { keyLabel: "F2", action: "Focus Barcode / Product Search", scope: "Catalog" },
  { keyLabel: "F4", action: "Select or Quick-Add Customer", scope: "CRM" },
  { keyLabel: "F8", action: "Hold / Suspend Current Bill", scope: "Drafts" },
  { keyLabel: "F9", action: "Open Payment & Complete Sale", scope: "Checkout" },
  { keyLabel: "F10", action: "Print Last Thermal / A4 Invoice", scope: "Receipts" },
] as const

export const POS_ROLES_MATRIX = [
  {
    role: "Super Admin",
    badge: "Full Control",
    permissions: ["Manage Businesses & Branches", "Manage Monthly Credit Targets", "View Immutable Audit Logs", "Roles & Permissions Matrix"],
  },
  {
    role: "Store Manager",
    badge: "Operations",
    permissions: ["Close Another Staff Shift", "Override Selling Prices", "Approve Returns & Refunds", "View Analytics & GST Reports"],
  },
  {
    role: "Inventory Manager",
    badge: "Stock Control",
    permissions: ["Adjust & Transfer Stock", "Create & Receive Purchases", "Manage Suppliers & Payables", "Bulk Selling Price Update"],
  },
  {
    role: "Cashier",
    badge: "Front Counter",
    permissions: ["Operate POS Terminal", "Open & Close Own Cash Register", "Apply Configured Bill Discounts", "Create & Select Customers"],
  },
] as const

export const POS_PREVIEW_PRODUCTS: readonly PosPreviewProduct[] = [
  {
    id: "pos-p1",
    sku: "NP-1042",
    name: "Wireless Barcode Scanner Pro",
    category: "Electronics",
    price: 3490,
    cost: 2450,
    stock: 18,
    minStock: 6,
    gstRate: 18,
    hsn: "8471",
    unit: "pcs",
  },
  {
    id: "pos-p2",
    sku: "NP-2018",
    name: "Thermal Receipt Roll 80mm (Pack)",
    category: "Supplies",
    price: 480,
    cost: 320,
    stock: 4,
    minStock: 10,
    gstRate: 12,
    hsn: "4811",
    unit: "pack",
  },
  {
    id: "pos-p3",
    sku: "NP-3055",
    name: "Organic Arabica Coffee 500g",
    category: "Grocery",
    price: 690,
    cost: 470,
    stock: 32,
    minStock: 10,
    gstRate: 5,
    hsn: "0901",
    unit: "bag",
  },
  {
    id: "pos-p4",
    sku: "NP-4091",
    name: "Classic Cotton Polo Tee",
    category: "Apparel",
    price: 1199,
    cost: 760,
    stock: 3,
    minStock: 8,
    gstRate: 12,
    hsn: "6105",
    unit: "pcs",
  },
  {
    id: "pos-p5",
    sku: "NP-5110",
    name: "Stainless Insulated Bottle 1L",
    category: "Lifestyle",
    price: 890,
    cost: 540,
    stock: 25,
    minStock: 8,
    gstRate: 18,
    hsn: "7323",
    unit: "pcs",
  },
  {
    id: "pos-p6",
    sku: "NP-6204",
    name: "USB-C Fast Wall Adapter 30W",
    category: "Electronics",
    price: 1290,
    cost: 820,
    stock: 0,
    minStock: 5,
    gstRate: 18,
    hsn: "8504",
    unit: "pcs",
  },
] as const

export const POS_INDUSTRIES: readonly PosIndustryUseCase[] = [
  {
    id: "retail",
    name: "Retail Stores",
    summary: "Fast barcode checkout, returns handling, and multi-payment counters.",
    highlight: "POS Billing & Shifts",
    workflows: ["Barcode Scan & Search", "Split Cash/UPI/Card", "Thermal 80mm Invoices"],
  },
  {
    id: "grocery",
    name: "Grocery Stores",
    summary: "Track batch numbers, expiry dates, quick units, and customer credit ledgers.",
    highlight: "Batch & Expiry Alerts",
    workflows: ["Expiring Soon Alerts", "Customer Khata Credit", "Hold & Resume Bills"],
  },
  {
    id: "clothing",
    name: "Clothing Stores",
    summary: "Organize brands, categories, bill/item discounts, and exchange returns cleanly.",
    highlight: "Brand & Discount Control",
    workflows: ["Brand & Category Filters", "Item/Bill Discounts", "Returns & Refunds Log"],
  },
  {
    id: "electronics",
    name: "Electronics Stores",
    summary: "Manage higher-value SKUs, A4 tax invoices, GSTIN/HSN breakdowns, and dues.",
    highlight: "A4 Tax Invoices & HSN",
    workflows: ["A4 Tax Invoice Print", "HSN & IGST/CGST Split", "Customer Due Reminders"],
  },
  {
    id: "supermarkets",
    name: "Supermarkets",
    summary: "Multi-register cashier shifts, held drafts, bulk pricing, and supplier purchase orders.",
    highlight: "Multi-Shift & Purchases",
    workflows: ["Shift Reconciliation", "Purchase Order Receive", "Bulk Price Updates"],
  },
  {
    id: "boutiques",
    name: "Boutiques",
    summary: "Keep customer profiles, loyalty points, curated stock thresholds, and clean receipts.",
    highlight: "Customers & Loyalty",
    workflows: ["Customer Purchase History", "Loyalty Points Tracking", "Custom Receipt Footer"],
  },
  {
    id: "general",
    name: "General Merchandise Stores",
    summary: "Handle mixed GST tax slabs across everyday household, stationery, and lifestyle SKUs.",
    highlight: "Multi-Rate Tax Engine",
    workflows: ["5% / 12% / 18% Slabs", "Low Stock Warnings", "Barcode Label Print"],
  },
  {
    id: "smb",
    name: "Small & Medium Businesses",
    summary: "Monitor revenue, expenses, staff permissions, and branch stock transfers in one system.",
    highlight: "All-in-One Control",
    workflows: ["Branch Stock Transfers", "Expense & Net Profit", "Role Permissions Matrix"],
  },
] as const

export const POS_BENEFITS: readonly PosBenefit[] = [
  {
    id: "fast-billing",
    title: "Faster billing operations",
    description:
      "Search by name or barcode, apply discounts cleanly, hold pending bills, and print Thermal or A4 invoices in seconds.",
    metricTag: "Counter Speed",
  },
  {
    id: "inventory-visibility",
    title: "Better inventory visibility",
    description:
      "Automatic stock deduction with min-stock alerts, out-of-stock warnings, expiry monitoring, and full movement logs.",
    metricTag: "Live Stock Control",
  },
  {
    id: "organized-records",
    title: "Organized business records",
    description:
      "Invoices, supplier purchases, credit recovery ledgers, operating expenses, and immutable audit logs stay structured together.",
    metricTag: "Audit-Ready Ledgers",
  },
  {
    id: "sales-monitoring",
    title: "Easy sales monitoring",
    description:
      "Inspect Cash, Card, UPI, and Credit collections alongside register shift reconciliation across branches.",
    metricTag: "Register & Shift Clarity",
  },
  {
    id: "simplified-reporting",
    title: "Simplified reporting",
    description:
      "Generate daily/monthly revenue trends, margin summaries, and CGST/SGST/IGST or VAT tax reports without manual spreadsheets.",
    metricTag: "Automated Summaries",
  },
  {
    id: "decision-making",
    title: "Improved business decision-making",
    description:
      "Compare top products, category profitability, staff performance, and expense impact on net store margins.",
    metricTag: "Profit Insights",
  },
  {
    id: "modern-ui",
    title: "Modern, user-friendly interface",
    description:
      "Responsive layout in light and dark modes with configurable keyboard shortcuts and clean permission roles.",
    metricTag: "Zero Training Friction",
  },
] as const

export const POS_OVERVIEW_PILLARS = [
  {
    id: "counter",
    title: "Unified Counter Checkout",
    description: "Run rapid billing with barcode scanning, item discounts, bill holds, and multi-payment split support.",
  },
  {
    id: "stock",
    title: "Live Stock & Branch Control",
    description: "Track product thresholds, batch expiries, adjustments, supplier POs, and inter-branch transfers.",
  },
  {
    id: "customers",
    title: "Customer Ledgers & Credit Recovery",
    description: "Manage customer profiles, loyalty points, due payment reminders, and monthly collection targets.",
  },
  {
    id: "compliance",
    title: "GST, VAT & Profit Analytics",
    description: "Built-in HSN/CGST/SGST/IGST breakdowns, expense tracking, and net profit reporting out of the box.",
  },
] as const
