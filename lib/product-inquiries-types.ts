import { z } from "zod"

export const productInquiryStatusSchema = z.enum(["New", "Contacted", "Converted", "Closed"])
export type ProductInquiryStatus = z.infer<typeof productInquiryStatusSchema>

export const PRODUCT_INQUIRY_STATUSES: ProductInquiryStatus[] = [
  "New",
  "Contacted",
  "Converted",
  "Closed",
]

export const PRODUCT_INQUIRY_STATUS_META: Record<
  ProductInquiryStatus,
  {
    value: ProductInquiryStatus
    label: string
    badgeClassName: string
    dotClassName: string
  }
> = {
  New: {
    value: "New",
    label: "New",
    badgeClassName:
      "bg-amber-500/15 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200 border border-amber-300/80 dark:border-amber-400/35",
    dotClassName: "bg-amber-500",
  },
  Contacted: {
    value: "Contacted",
    label: "Contacted",
    badgeClassName:
      "bg-sky-500/15 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200 border border-sky-300/80 dark:border-sky-400/35",
    dotClassName: "bg-sky-500",
  },
  Converted: {
    value: "Converted",
    label: "Converted",
    badgeClassName:
      "bg-emerald-500/15 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200 border border-emerald-300/80 dark:border-emerald-400/35",
    dotClassName: "bg-emerald-500",
  },
  Closed: {
    value: "Closed",
    label: "Closed",
    badgeClassName:
      "bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-300/80 dark:border-white/15",
    dotClassName: "bg-slate-500",
  },
}

/**
 * Strips control characters, HTML angle brackets, and excess whitespace from user-supplied strings.
 */
export function sanitizeInquiryText(raw: string, maxLength = 500): string {
  return raw
    .replace(/[\x00-\x1F\x7F]/g, " ")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength)
}

export function normalizeMobileNumber(raw: string): string {
  const cleaned = raw.trim()
  const hasPlus = cleaned.startsWith("+")
  const digits = cleaned.replace(/\D/g, "")
  if (!digits) return ""
  if (hasPlus) return `+${digits}`
  if (/^[6-9]\d{9}$/.test(digits)) return `+91${digits}`
  if (/^0[6-9]\d{9}$/.test(digits)) return `+91${digits.slice(1)}`
  if (/^91[6-9]\d{9}$/.test(digits)) return `+${digits}`
  return digits
}

/**
 * Validates Indian mobile numbers (10-digit starting 6-9, +91, 91, or 0 prefix)
 * as well as international E.164 phone numbers (+ followed by 8-15 digits).
 */
export function validateInquiryMobile(raw: string): { valid: boolean; normalized: string; error?: string } {
  const trimmed = raw.trim()
  if (!trimmed) {
    return { valid: false, normalized: "", error: "Please enter your mobile number." }
  }
  if (!/^[+\d\s()-]+$/.test(trimmed)) {
    return {
      valid: false,
      normalized: "",
      error: "Mobile number may only contain digits, +, spaces, hyphens, or parentheses.",
    }
  }
  if (trimmed.indexOf("+") > 0) {
    return { valid: false, normalized: "", error: "Country code '+' must appear at the start." }
  }

  const hasPlus = trimmed.startsWith("+")
  const digits = trimmed.replace(/\D/g, "")

  if (digits.length < 8 || digits.length > 15) {
    return {
      valid: false,
      normalized: "",
      error: "Please enter a valid 10-digit Indian mobile number or international number (+code).",
    }
  }

  if (/^(\d)\1+$/.test(digits)) {
    return { valid: false, normalized: "", error: "Please enter a valid active mobile number." }
  }

  // Indian format validation
  if (hasPlus) {
    if (digits.startsWith("91")) {
      const local = digits.slice(2)
      if (!/^[6-9]\d{9}$/.test(local)) {
        return {
          valid: false,
          normalized: "",
          error: "Indian +91 mobile numbers must contain 10 digits starting with 6, 7, 8, or 9.",
        }
      }
      return { valid: true, normalized: `+91${local}` }
    }
    // General international E.164 (non-+91)
    if (digits.length < 8 || digits.length > 15) {
      return {
        valid: false,
        normalized: "",
        error: "International mobile numbers must have 8 to 15 digits including country code.",
      }
    }
    return { valid: true, normalized: `+${digits}` }
  }

  // No leading '+' provided: validate Indian mobile patterns
  if (digits.length === 10) {
    if (!/^[6-9]\d{9}$/.test(digits)) {
      return {
        valid: false,
        normalized: "",
        error: "Please enter a valid 10-digit Indian mobile number (starting with 6–9) or include +country code.",
      }
    }
    return { valid: true, normalized: `+91${digits}` }
  }

  if (digits.length === 11 && digits.startsWith("0") && /^[6-9]\d{9}$/.test(digits.slice(1))) {
    return { valid: true, normalized: `+91${digits.slice(1)}` }
  }

  if (digits.length === 12 && digits.startsWith("91") && /^[6-9]\d{9}$/.test(digits.slice(2))) {
    return { valid: true, normalized: `+${digits}` }
  }

  return {
    valid: false,
    normalized: "",
    error: "For international numbers outside India, please include '+' and your country code (e.g. +971 50 123 4567).",
  }
}

export const productInquirySubmissionSchema = z.object({
  fullName: z
    .string()
    .transform((v) => sanitizeInquiryText(v, 100))
    .refine((v) => v.length >= 2, "Please enter your full name (at least 2 characters).")
    .refine((v) => v.length <= 100, "Full name must be under 100 characters."),
  businessName: z
    .string()
    .optional()
    .default("")
    .transform((v) => sanitizeInquiryText(v || "", 120)),
  city: z
    .string()
    .optional()
    .default("")
    .transform((v) => sanitizeInquiryText(v || "", 100)),
  mobileNumber: z
    .string()
    .trim()
    .min(6, "Please enter a valid mobile number.")
    .max(24, "Mobile number is too long.")
    .superRefine((val, ctx) => {
      const check = validateInquiryMobile(val)
      if (!check.valid) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: check.error || "Please enter a valid mobile number.",
        })
      }
    }),
  product: z
    .string()
    .optional()
    .default("NexaPOS")
    .transform((v) => sanitizeInquiryText(v || "NexaPOS", 80) || "NexaPOS"),
  source: z
    .string()
    .optional()
    .default("Website Popup")
    .transform((v) => sanitizeInquiryText(v || "Website Popup", 80) || "Website Popup"),
  sourcePage: z
    .string()
    .optional()
    .default("/")
    .transform((v) => sanitizeInquiryText(v || "/", 180) || "/"),
  submissionToken: z
    .string()
    .max(80)
    .optional()
    .transform((v) => (v ? v.trim().slice(0, 80) : undefined)),
  website: z.string().max(200).optional(),
})

export type ProductInquirySubmissionInput = z.infer<typeof productInquirySubmissionSchema>

export const productInquirySchema = z.object({
  id: z.string().min(1),
  referenceId: z.string().min(1),
  fullName: z.string().min(1),
  businessName: z.string().optional().default(""),
  city: z.string().optional().default(""),
  mobileNumber: z.string().min(1),
  normalizedMobile: z.string().min(1),
  product: z.string().default("NexaPOS"),
  source: z.string().default("Website Popup"),
  sourcePage: z.string().default("/"),
  status: productInquiryStatusSchema.default("New"),
  assignedTo: z.string().default(""),
  notes: z.string().default(""),
  followUpDate: z.string().optional(),
  notificationSent: z.boolean().default(false),
  notificationError: z.string().optional(),
  deliveryChannels: z.array(z.string()).default(["database"]),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export type ProductInquiry = z.infer<typeof productInquirySchema>

export const productInquiryUpdateSchema = z.object({
  id: z.string().trim().min(1),
  status: productInquiryStatusSchema.optional(),
  assignedTo: z
    .string()
    .max(100)
    .optional()
    .transform((v) => (v === undefined ? undefined : sanitizeInquiryText(v, 100))),
  notes: z
    .string()
    .max(2000)
    .optional()
    .transform((v) => (v === undefined ? undefined : v.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "").trim().slice(0, 2000))),
  followUpDate: z
    .string()
    .max(30)
    .optional()
    .transform((v) => {
      if (v === undefined) return undefined
      const trimmed = v.trim()
      if (!trimmed) return ""
      return /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? trimmed : ""
    }),
})

export type ProductInquiryUpdateInput = z.infer<typeof productInquiryUpdateSchema>

export const inquiryNotificationSettingsSchema = z.object({
  notificationEmail: z
    .string()
    .trim()
    .max(250)
    .default("")
    .superRefine((val, ctx) => {
      if (!val) return
      const emails = val
        .split(",")
        .map((e) => e.trim())
        .filter(Boolean)
      if (emails.length === 0 || emails.length > 5) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Provide up to 5 valid email addresses separated by commas.",
        })
        return
      }
      for (const email of emails) {
        if (!z.string().email().safeParse(email).success) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Invalid notification email address: ${email}`,
          })
          return
        }
      }
    }),
  notificationsEnabled: z.boolean().default(true),
})

export type InquiryNotificationSettings = z.infer<typeof inquiryNotificationSettingsSchema>
