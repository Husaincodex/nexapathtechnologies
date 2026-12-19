import { z } from "zod"

export const ctaContactSchema = z.object({
  // Homepage CTA Banner settings
  showSection: z.boolean().default(true),
  badgeText: z.string().trim().min(1).max(60).default("Let's Collaborate"),
  headline: z.string().trim().min(1).max(120).default("Ready to Transform Your Business?"),
  description: z
    .string()
    .trim()
    .min(1)
    .max(400)
    .default(
      "Get a free consultation and quote for your software project. Our experts are ready to bring your vision to life with premium software solutions.",
    ),
  primaryButtonLabel: z.string().trim().min(1).max(60).default("Call Now"),
  secondaryButtonLabel: z.string().trim().min(1).max(60).default("Send a Message"),
  secondaryButtonHref: z.string().trim().min(1).max(200).default("/contact"),

  // Shared core business contact channels (CTA Banner, Footer, Contact Us Page, About & Careers)
  phone: z.string().trim().min(4).max(40).default("+91 91736 12618"),
  phoneTitle: z.string().trim().min(1).max(40).default("Call Us"),
  phoneSubtitle: z.string().trim().max(80).default("Available 24/7"),
  email: z.string().trim().min(3).max(160).default("mufaddaldhansurawala@gmail.com"),
  emailTitle: z.string().trim().min(1).max(40).default("Email Us"),
  emailSubtitle: z.string().trim().max(80).default("Quick response guaranteed"),
  chatTitle: z.string().trim().min(1).max(40).default("Live Chat"),
  chatValue: z.string().trim().min(1).max(60).default("Instant Support"),
  chatSubtitle: z.string().trim().max(80).default("Chat with our experts"),
  chatHref: z.string().trim().min(1).max(200).default("/contact"),
  showCallCard: z.boolean().default(true),
  showEmailCard: z.boolean().default(true),
  showChatCard: z.boolean().default(true),
  address: z
    .string()
    .trim()
    .max(250)
    .default("Navratna Corporate Park, Sindhu Bhavan Road, Bodakdev, Ahmedabad, Gujarat 380059, India"),
  hours: z.string().trim().max(120).default("Mon–Sat: 10 AM – 7 PM | Sun: 10 AM – 4 PM"),

  // Dedicated Contact Us Details Page (/contact) settings
  contactHeroTitle: z.string().trim().min(1).max(80).default("Contact Us"),
  contactHeroSubtitle: z
    .string()
    .trim()
    .min(1)
    .max(320)
    .default(
      "Get in touch with our engineering team for consultations, project scoping, or questions about our AI, software, cloud, and app services.",
    ),
  showContactPhoneCard: z.boolean().default(true),
  contactPhoneTitle: z.string().trim().min(1).max(40).default("Phone"),
  showContactEmailCard: z.boolean().default(true),
  contactEmailTitle: z.string().trim().min(1).max(40).default("Email"),
  showContactAddressCard: z.boolean().default(true),
  contactAddressTitle: z.string().trim().min(1).max(40).default("Address"),
  addressSubtitle: z.string().trim().max(120).default(""),
  addressMapUrl: z.string().trim().max(350).default(""),
  showContactHoursCard: z.boolean().default(true),
  contactHoursTitle: z.string().trim().min(1).max(40).default("Hours"),
  hoursSubtitle: z.string().trim().max(120).default(""),
  showContactSocialBar: z.boolean().default(true),
  contactSocialHeading: z.string().trim().min(1).max(60).default("Follow & Connect"),
  showContactFormSection: z.boolean().default(true),
  contactFormTitle: z.string().trim().min(1).max(80).default("Send us a Message"),
  contactFormSubtitle: z
    .string()
    .trim()
    .max(240)
    .default("Have a project in mind or need assistance? Tell us what you're building."),
  contactSuccessTitle: z.string().trim().min(1).max(80).default("Message Sent Successfully!"),
  contactSuccessMessage: z
    .string()
    .trim()
    .max(240)
    .default("Thank you for contacting us. We'll get back to you within 24 hours."),
})

export type CtaContactConfig = z.infer<typeof ctaContactSchema>

export const defaultCtaContactConfig: CtaContactConfig = ctaContactSchema.parse({})

export function mergeCtaContactConfig(partial?: Partial<CtaContactConfig> | null): CtaContactConfig {
  return {
    ...defaultCtaContactConfig,
    ...(partial || {}),
  }
}

export function sanitizeEmailAddress(raw?: string | null): string {
  const cleaned = (raw || "").replace(/\s+/g, "").trim()
  return cleaned || defaultCtaContactConfig.email
}

export function formatTelHref(raw?: string | null): string {
  const digits = (raw || defaultCtaContactConfig.phone).replace(/[^\d+]/g, "")
  return `tel:${digits || "+919173612618"}`
}

export function sanitizeMapUrl(raw?: string | null): string {
  const trimmed = (raw || "").trim()
  if (!trimmed) return ""
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString()
    }
  } catch {
    // ignore invalid URLs
  }
  return ""
}
