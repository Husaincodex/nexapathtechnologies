import { z } from "zod"

export const smtpSecureModeSchema = z.enum(["auto", "ssl", "tls", "none"])
export type SmtpSecureMode = z.infer<typeof smtpSecureModeSchema>

export const SMTP_PROVIDER_PRESETS = [
  {
    id: "gmail",
    label: "Gmail / Workspace",
    host: "smtp.gmail.com",
    port: 465,
    secureMode: "ssl" as SmtpSecureMode,
    hint: "Use a 16-character Google App Password (requires 2-Step Verification enabled).",
  },
  {
    id: "outlook",
    label: "Outlook / 365",
    host: "smtp.office365.com",
    port: 587,
    secureMode: "tls" as SmtpSecureMode,
    hint: "Uses port 587 with STARTTLS.",
  },
  {
    id: "zoho",
    label: "Zoho Mail",
    host: "smtp.zoho.com",
    port: 465,
    secureMode: "ssl" as SmtpSecureMode,
    hint: "For India accounts use smtp.zoho.in if smtp.zoho.com rejects login.",
  },
  {
    id: "hostinger",
    label: "Hostinger / cPanel",
    host: "smtp.hostinger.com",
    port: 465,
    secureMode: "ssl" as SmtpSecureMode,
    hint: "Standard SSL SMTP on port 465.",
  },
] as const

export const smtpConfigInputSchema = z.object({
  enabled: z.boolean().default(true),
  host: z
    .string()
    .trim()
    .min(1, "SMTP host is required (e.g. smtp.gmail.com).")
    .max(180, "SMTP host is too long.")
    .refine((v) => !/\s/.test(v), "SMTP host cannot contain spaces."),
  port: z.coerce
    .number()
    .int("SMTP port must be a whole number.")
    .min(1, "SMTP port must be between 1 and 65535.")
    .max(65535, "SMTP port must be between 1 and 65535."),
  secureMode: smtpSecureModeSchema.default("auto"),
  user: z
    .string()
    .trim()
    .min(1, "SMTP username / email is required.")
    .max(180, "SMTP username is too long."),
  pass: z.string().max(300).optional().default(""),
  fromEmail: z
    .string()
    .trim()
    .max(180)
    .optional()
    .default("")
    .superRefine((val, ctx) => {
      if (!val) return
      if (!z.string().email().safeParse(val).success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "From Email must be a valid email address.",
        })
      }
    }),
  fromName: z
    .string()
    .trim()
    .max(100)
    .optional()
    .default("Nexapath Technologies"),
  defaultRecipient: z
    .string()
    .trim()
    .max(250)
    .optional()
    .default("")
    .superRefine((val, ctx) => {
      if (!val) return
      const emails = val
        .split(",")
        .map((e) => e.trim())
        .filter(Boolean)
      for (const email of emails) {
        if (!z.string().email().safeParse(email).success) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Invalid recipient email address: ${email}`,
          })
          return
        }
      }
    }),
})

export type SmtpConfigInput = z.infer<typeof smtpConfigInputSchema>

export type PublicSmtpConfig = {
  enabled: boolean
  host: string
  port: number
  secureMode: SmtpSecureMode
  user: string
  fromEmail: string
  fromName: string
  defaultRecipient: string
  hasPassword: boolean
  updatedAt: string | null
  activeSource: "admin" | "env" | "none"
  envConfigured: boolean
  envHost: string
  envUser: string
  envPort: number
}
