import { z } from "zod"

export const aiChatConfigSchema = z.object({
  enabled: z.boolean().default(true),
  showWhenOffline: z.boolean().default(true),
  assistantName: z.string().trim().min(1).max(60).default("Nexapath AI"),
  assistantTagline: z.string().trim().min(1).max(80).default("Digital Solutions Assistant"),
  welcomeMessage: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .default(
      "Hi! Welcome to Nexapath Technologies. Ask me about our AI services, software & mobile development, recent portfolio projects, open careers, or request a quote.",
    ),
  offlineMessage: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .default(
      "Nexapath AI is currently offline. Leave your contact details below or reach us at +1 (213) 545-1265 and our team will reply promptly.",
    ),
  responseMode: z.enum(["smart", "ai-api"]).default("smart"),
  systemPrompt: z
    .string()
    .trim()
    .max(1500)
    .default(
      "You are Nexapath AI, the official assistant for Nexapath Technologies. Be concise, accurate, friendly, and guide visitors toward relevant services, live projects, open careers, or requesting a consultation/quote.",
    ),
  knowledgeNotes: z
    .string()
    .trim()
    .max(4000)
    .default(
      "Company: Nexapath Technologies — Custom software, AI agents, LLMs, cloud architecture (AWS/GCP/Azure), mobile apps (iOS/Android/Flutter/React Native), and Next.js web platforms.\nLocation: 3 Mill Ln, Southwold IP18 6HW, United Kingdom.\nPhone: +1 (213) 545-1265 | Support: 24/7 | Email: support@Nexapath Technologies.co.uk.\nPricing: Fixed-price quotes for defined scopes and monthly retainers for ongoing engineering. Full source code ownership + NDA available.",
    ),
  quickPrompts: z
    .array(z.string().trim().min(1).max(120))
    .max(8)
    .default([
      "What services do you offer?",
      "Show featured AI & web projects",
      "Are there open job positions?",
      "How long and how much does a project cost?",
      "Contact & request a quote",
    ]),
  showQuickPrompts: z.boolean().default(true),
  enableLeadCapture: z.boolean().default(true),
  allowClearChat: z.boolean().default(true),
  autoOpenDelaySeconds: z.number().int().min(0).max(60).default(0),
  position: z.enum(["bottom-right", "bottom-left"]).default("bottom-right"),
})

export type AiChatConfig = z.infer<typeof aiChatConfigSchema>

export const defaultAiChatConfig: AiChatConfig = aiChatConfigSchema.parse({})
