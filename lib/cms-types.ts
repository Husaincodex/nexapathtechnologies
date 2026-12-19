import { z } from "zod"
import type { Project } from "@/lib/projects"
import type { Job } from "@/lib/careers"
import type { TeamMember } from "@/lib/team"
import { testimonials as defaultTestimonials, type Testimonial } from "@/lib/testimonials"
import { aiChatConfigSchema, defaultAiChatConfig, type AiChatConfig } from "@/lib/ai-chat"
import { defaultSystemStatus, systemStatusSchema, type SystemStatusConfig } from "@/lib/system-status"
import { defaultSocialLinks, socialLinkSchema, type SocialLinkItem } from "@/lib/social-links"
import { defaultWorldClocks, worldClockSchema, type WorldClockItem } from "@/lib/world-clocks"
import { ctaContactSchema, defaultCtaContactConfig, type CtaContactConfig } from "@/lib/cta-contact"
import {
  defaultSiteSectionsConfig,
  siteSectionsSchema,
  type SiteSectionsConfig,
} from "@/lib/site-sections"

export type CmsData = {
  projects: Project[]
  jobs: Job[]
  teamMembers: TeamMember[]
  testimonials: Testimonial[]
  aiChat: AiChatConfig
  systemStatus: SystemStatusConfig
  socialLinks: SocialLinkItem[]
  worldClocks: WorldClockItem[]
  ctaContact: CtaContactConfig
  siteSections: SiteSectionsConfig
}

export const projectSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().min(1, "Project title is required"),
  category: z.enum(["AI & Automation", "Web"]).optional().default("Web"),
  location: z.string().optional().default(""),
  date: z.string().optional(),
  image: z.string().min(1, "Project image is required"),
  description: z.string().min(1, "Project description is required"),
  tags: z.array(z.string()).default([]),
  url: z.string().optional(),
  featured: z.boolean().optional(),
  badge: z.enum(["featured", "coming-soon", "none"]).optional(),
})

export const jobSchema = z.object({
  id: z.string().min(1, "Job slug ID is required"),
  title: z.string().min(1, "Job title is required"),
  team: z.enum(["AI", "Cloud", "Web", "Design", "General"]),
  type: z.enum(["Full-time", "Internship", "Part-time", "Contract"]),
  location: z.string().min(1, "Location is required"),
  summary: z.string().min(1, "Summary is required"),
  responsibilities: z.array(z.string()).default([]),
  requirements: z.array(z.string()).default([]),
  status: z.enum(["open", "closed"]).optional().default("open"),
})

export const teamMemberSchema = z.object({
  id: z.string().min(1, "Member ID is required"),
  name: z.string().min(1, "Name is required"),
  designation: z.string().optional().default(""),
  bio: z.string().optional().default(""),
  photo: z.string().min(1, "Photo is required"),
  linkedinUrl: z.string().default(""),
  cardTheme: z.string().optional().default(""),
})

export const testimonialSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1, "Client name is required"),
  role: z.string().min(1, "Role is required"),
  location: z.string().min(1, "Location is required"),
  avatar: z.string().default("/placeholder-user.jpg"),
  rating: z.number().int().min(1).max(5).default(5),
  service: z.string().min(1, "Service label is required"),
  text: z.string().min(1, "Testimonial text is required"),
  project: z.string().min(1, "Project name is required"),
})

export const cmsDataSchema = z.object({
  projects: z.array(projectSchema),
  jobs: z.array(jobSchema),
  teamMembers: z.array(teamMemberSchema),
  testimonials: z.array(testimonialSchema).default(defaultTestimonials),
  aiChat: aiChatConfigSchema.default(defaultAiChatConfig),
  systemStatus: systemStatusSchema.default(defaultSystemStatus),
  socialLinks: z.array(socialLinkSchema).default(defaultSocialLinks),
  worldClocks: z.array(worldClockSchema).default(defaultWorldClocks),
  ctaContact: ctaContactSchema.default(defaultCtaContactConfig),
  siteSections: siteSectionsSchema.default(defaultSiteSectionsConfig),
})
