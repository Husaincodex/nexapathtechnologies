import { z } from "zod"

export const systemStatusSchema = z.object({
  mode: z.enum(["operational", "maintenance", "degraded"]).default("operational"),
  label: z.string().trim().min(1).max(60).default("99.98% SLA Uptime"),
  showOnSite: z.boolean().default(true),
})

export type SystemStatusConfig = z.infer<typeof systemStatusSchema>

export const defaultSystemStatus: SystemStatusConfig = systemStatusSchema.parse({})
