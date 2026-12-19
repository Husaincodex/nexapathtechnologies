import { z } from "zod"

export type AdminPermissionKey =
  | "projects"
  | "jobs"
  | "team"
  | "testimonials"
  | "aiChat"
  | "socialLinks"
  | "publish"
  | "users"

export type AdminPermissions = Record<AdminPermissionKey, boolean>

export type AdminRole = "Super Admin" | "Content Manager" | "Editor" | "Viewer"

export const ADMIN_ROLES: AdminRole[] = ["Super Admin", "Content Manager", "Editor", "Viewer"]

export const ADMIN_PERMISSION_META: Array<{
  key: AdminPermissionKey
  label: string
  description: string
}> = [
  { key: "projects", label: "Projects", description: "Add, edit, and delete portfolio projects" },
  { key: "jobs", label: "Jobs / Careers", description: "Manage career openings" },
  { key: "team", label: "About Us Team", description: "Manage leadership and team members" },
  { key: "testimonials", label: "Testimonials", description: "Manage customer reviews" },
  { key: "aiChat", label: "AI Chat", description: "Manage AI chat online/offline status & assistant settings" },
  { key: "socialLinks", label: "Social Media", description: "Manage website social media links, icons & visibility" },
  { key: "publish", label: "Publish Permanently", description: "Save permanently, reset, and export CMS" },
  { key: "users", label: "Users & Permissions", description: "Manage admin users, roles & login history" },
]

export const ROLE_DEFAULT_PERMISSIONS: Record<AdminRole, AdminPermissions> = {
  "Super Admin": {
    projects: true,
    jobs: true,
    team: true,
    testimonials: true,
    aiChat: true,
    socialLinks: true,
    publish: true,
    users: true,
  },
  "Content Manager": {
    projects: true,
    jobs: true,
    team: true,
    testimonials: true,
    aiChat: true,
    socialLinks: true,
    publish: true,
    users: false,
  },
  Editor: {
    projects: true,
    jobs: true,
    team: true,
    testimonials: true,
    aiChat: true,
    socialLinks: true,
    publish: false,
    users: false,
  },
  Viewer: {
    projects: false,
    jobs: false,
    team: false,
    testimonials: false,
    aiChat: false,
    socialLinks: false,
    publish: false,
    users: false,
  },
}

export const adminPermissionsSchema = z.object({
  projects: z.boolean(),
  jobs: z.boolean(),
  team: z.boolean(),
  testimonials: z.boolean(),
  aiChat: z.boolean().default(false),
  socialLinks: z.boolean().default(false),
  publish: z.boolean(),
  users: z.boolean(),
})

export const adminRoleSchema = z.enum(["Super Admin", "Content Manager", "Editor", "Viewer"])

export type PublicAdminUser = {
  id: string
  name: string
  role: AdminRole
  active: boolean
  isRoot?: boolean
  permissions: AdminPermissions
  loginCount: number
  lastLoginAt: string | null
  lastLoginLocation: string | null
  lastLoginIp: string | null
  lastLoginDevice: string | null
  createdAt: string
}

export type AdminAccessLog = {
  id: string
  userId: string
  userName: string
  role: string
  status: "success" | "failed" | "blocked"
  timestamp: string
  ip: string
  location: string
  device: string
  browser: string
  os: string
  reason?: string
}

export type AdminChangeAction = "create" | "update" | "delete" | "publish" | "reset"

export type AdminChangeSection =
  | "Projects"
  | "Jobs / Careers"
  | "About Us Team"
  | "Testimonials"
  | "AI Chat"
  | "Social Media"
  | "World Clocks"
  | "Inquiries"
  | "Site Publish"
  | "Users & Permissions"

export type AdminChangeLog = {
  id: string
  userId: string
  userName: string
  role: string
  action: AdminChangeAction
  section: AdminChangeSection
  summary: string
  details?: string
  timestamp: string
  ip: string
  location: string
  device: string
}
