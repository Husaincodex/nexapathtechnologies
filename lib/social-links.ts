import { z } from "zod"

export const socialPlatformEnum = z.enum([
  "linkedin",
  "instagram",
  "facebook",
  "x",
  "youtube",
  "github",
  "whatsapp",
  "telegram",
  "discord",
  "tiktok",
  "threads",
  "behance",
  "dribbble",
  "website",
])

export type SocialPlatform = z.infer<typeof socialPlatformEnum>

export const SOCIAL_PLATFORMS: Array<{
  id: SocialPlatform
  label: string
  placeholder: string
}> = [
  {
    id: "linkedin",
    label: "LinkedIn",
    placeholder: "https://www.linkedin.com/company/nexapath-technologies",
  },
  {
    id: "instagram",
    label: "Instagram",
    placeholder: "https://www.instagram.com/nexapathtechnologies/",
  },
  {
    id: "facebook",
    label: "Facebook",
    placeholder: "https://www.facebook.com/nexapathtechnologies",
  },
  {
    id: "x",
    label: "X (Twitter)",
    placeholder: "https://x.com/nexapathtech",
  },
  {
    id: "youtube",
    label: "YouTube",
    placeholder: "https://www.youtube.com/@nexapathtechnologies",
  },
  {
    id: "github",
    label: "GitHub",
    placeholder: "https://github.com/nexapath-technologies",
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    placeholder: "https://wa.me/12135451265",
  },
  {
    id: "telegram",
    label: "Telegram",
    placeholder: "https://t.me/nexapathtechnologies",
  },
  {
    id: "discord",
    label: "Discord",
    placeholder: "https://discord.gg/nexapath",
  },
  {
    id: "tiktok",
    label: "TikTok",
    placeholder: "https://www.tiktok.com/@nexapathtechnologies",
  },
  {
    id: "threads",
    label: "Threads",
    placeholder: "https://www.threads.net/@nexapathtechnologies",
  },
  {
    id: "behance",
    label: "Behance",
    placeholder: "https://www.behance.net/nexapathtechnologies",
  },
  {
    id: "dribbble",
    label: "Dribbble",
    placeholder: "https://dribbble.com/nexapathtechnologies",
  },
  {
    id: "website",
    label: "Website / Blog",
    placeholder: "https://www.nexapathtechnologies.com",
  },
]

export const socialLinkSchema = z.object({
  id: z.string().trim().min(1, "ID is required"),
  platform: socialPlatformEnum,
  label: z.string().trim().min(1, "Label is required").max(50, "Label is too long"),
  url: z
    .string()
    .trim()
    .min(1, "URL is required")
    .refine(
      (val) => /^(https?:\/\/|mailto:|tel:)/i.test(val),
      "URL must start with https://, http://, mailto:, or tel:",
    ),
  enabled: z.boolean().default(true),
})

export type SocialLinkItem = z.infer<typeof socialLinkSchema>

export const defaultSocialLinks: SocialLinkItem[] = [
  {
    id: "social-linkedin",
    platform: "linkedin",
    label: "LinkedIn",
    url: "https://www.linkedin.com/company/nexapath-technologies",
    enabled: true,
  },
]

export function getSocialPlatformMeta(platform: SocialPlatform) {
  return SOCIAL_PLATFORMS.find((item) => item.id === platform) || SOCIAL_PLATFORMS[0]
}

export function sanitizeSocialHref(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ""
  if (/^(https?:\/\/|mailto:|tel:)/i.test(trimmed)) return trimmed
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(trimmed)) {
    return `https://${trimmed}`
  }
  return ""
}
