import { z } from "zod"

export const contactSubmissionSchema = z.object({
  firstName: z.string().trim().min(2, "First name must be at least 2 characters").max(100),
  lastName: z.string().trim().min(2, "Last name must be at least 2 characters").max(100),
  email: z.string().trim().email("Please enter a valid email address").max(200),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number")
    .max(25, "Phone number is too long")
    .refine((value) => {
      const digits = value.replace(/\D/g, "").length
      return digits >= 7 && digits <= 15
    }, "Please enter a valid phone number (7–15 digits)"),
  subject: z.string().trim().min(3, "Subject must be at least 3 characters").max(200),
  message: z.string().trim().min(5, "Message must be at least 5 characters").max(5000),
  preferredContact: z.enum(["email", "phone", "both"]).default("email"),
  agreeToTerms: z.boolean().refine((val) => val === true, "You must agree to the terms and conditions"),
  source: z.enum(["contact-form", "ai-chat"]).optional().default("contact-form"),
})

export type ContactSubmissionInput = z.infer<typeof contactSubmissionSchema>

export const inquiryStatusSchema = z.enum(["new", "read", "replied"])
export type InquiryStatus = z.infer<typeof inquiryStatusSchema>

export const contactInquirySchema = z.object({
  id: z.string().min(1),
  referenceId: z.string().min(1),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
  phone: z.string(),
  subject: z.string(),
  message: z.string(),
  preferredContact: z.enum(["email", "phone", "both"]),
  source: z.enum(["contact-form", "ai-chat"]).default("contact-form"),
  status: inquiryStatusSchema.default("new"),
  notificationSent: z.boolean().default(false),
  confirmationSent: z.boolean().default(false),
  netlifySubmitted: z.boolean().default(false),
  deliveryChannels: z.array(z.string()).default(["inbox"]),
  deliveryNote: z.string().optional(),
  createdAt: z.string(),
})

export type ContactInquiry = z.infer<typeof contactInquirySchema>
