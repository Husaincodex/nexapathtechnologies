export type TeamMember = {
  id: string
  name: string
  designation: string
  bio?: string
  photo: string
  linkedinUrl: string
  cardTheme?: string
}

export type TeamCardTheme = {
  id: string
  number: number
  label: string
  swatchBackground: string
  cardBackground: string
  borderColor: string
  imageBorderColor: string
  shadowColor: string
}

export const TEAM_CARD_THEMES: readonly TeamCardTheme[] = [
  {
    id: "cyber-teal",
    number: 1,
    label: "Cyber Teal",
    swatchBackground: "linear-gradient(135deg, #0d9488 0%, #06b6d4 100%)",
    cardBackground: "linear-gradient(135deg, #0f766e 0%, #0d9488 52%, #0891b2 100%)",
    borderColor: "rgba(45, 212, 191, 0.85)",
    imageBorderColor: "rgba(94, 234, 212, 0.85)",
    shadowColor: "rgba(13, 148, 136, 0.22)",
  },
  {
    id: "amber-sunset",
    number: 2,
    label: "Amber Sunset",
    swatchBackground: "linear-gradient(135deg, #e11d48 0%, #f59e0b 100%)",
    cardBackground: "linear-gradient(135deg, #e11d48 0%, #ea580c 52%, #d97706 100%)",
    borderColor: "rgba(251, 146, 60, 0.85)",
    imageBorderColor: "rgba(253, 186, 116, 0.85)",
    shadowColor: "rgba(234, 88, 12, 0.22)",
  },
  {
    id: "obsidian-marine",
    number: 3,
    label: "Obsidian Marine",
    swatchBackground: "linear-gradient(135deg, #031015 0%, #0d9488 100%)",
    cardBackground: "linear-gradient(135deg, #031015 0%, #062129 52%, #0f766e 100%)",
    borderColor: "rgba(34, 211, 238, 0.78)",
    imageBorderColor: "rgba(34, 211, 238, 0.72)",
    shadowColor: "rgba(6, 33, 41, 0.30)",
  },
  {
    id: "emerald-mint",
    number: 4,
    label: "Emerald Mint",
    swatchBackground: "linear-gradient(135deg, #059669 0%, #14b8a6 100%)",
    cardBackground: "linear-gradient(135deg, #047857 0%, #059669 52%, #0d9488 100%)",
    borderColor: "rgba(52, 211, 153, 0.85)",
    imageBorderColor: "rgba(110, 231, 183, 0.82)",
    shadowColor: "rgba(5, 150, 105, 0.22)",
  },
  {
    id: "cobalt-ocean",
    number: 5,
    label: "Cobalt Ocean",
    swatchBackground: "linear-gradient(135deg, #1d4ed8 0%, #06b6d4 100%)",
    cardBackground: "linear-gradient(135deg, #1e40af 0%, #1d4ed8 52%, #0891b2 100%)",
    borderColor: "rgba(96, 165, 250, 0.85)",
    imageBorderColor: "rgba(147, 197, 253, 0.82)",
    shadowColor: "rgba(29, 78, 216, 0.24)",
  },
  {
    id: "crimson-rose",
    number: 6,
    label: "Crimson Rose",
    swatchBackground: "linear-gradient(135deg, #e11d48 0%, #ec4899 100%)",
    cardBackground: "linear-gradient(135deg, #be123c 0%, #e11d48 52%, #db2777 100%)",
    borderColor: "rgba(251, 113, 133, 0.85)",
    imageBorderColor: "rgba(253, 164, 175, 0.82)",
    shadowColor: "rgba(225, 29, 72, 0.22)",
  },
  {
    id: "arctic-sky",
    number: 7,
    label: "Arctic Sky",
    swatchBackground: "linear-gradient(135deg, #0284c7 0%, #22d3ee 100%)",
    cardBackground: "linear-gradient(135deg, #0369a1 0%, #0284c7 52%, #0891b2 100%)",
    borderColor: "rgba(56, 189, 248, 0.85)",
    imageBorderColor: "rgba(125, 211, 252, 0.85)",
    shadowColor: "rgba(2, 132, 199, 0.22)",
  },
  {
    id: "golden-bronze",
    number: 8,
    label: "Golden Bronze",
    swatchBackground: "linear-gradient(135deg, #b45309 0%, #eab308 100%)",
    cardBackground: "linear-gradient(135deg, #92400e 0%, #b45309 52%, #ca8a04 100%)",
    borderColor: "rgba(251, 191, 36, 0.85)",
    imageBorderColor: "rgba(252, 211, 77, 0.82)",
    shadowColor: "rgba(180, 83, 9, 0.24)",
  },
  {
    id: "forest-jade",
    number: 9,
    label: "Forest Jade",
    swatchBackground: "linear-gradient(135deg, #15803d 0%, #10b981 100%)",
    cardBackground: "linear-gradient(135deg, #166534 0%, #047857 52%, #0f766e 100%)",
    borderColor: "rgba(74, 222, 128, 0.82)",
    imageBorderColor: "rgba(134, 239, 172, 0.80)",
    shadowColor: "rgba(21, 128, 61, 0.22)",
  },
  {
    id: "coral-flame",
    number: 10,
    label: "Coral Flame",
    swatchBackground: "linear-gradient(135deg, #dc2626 0%, #f97316 100%)",
    cardBackground: "linear-gradient(135deg, #b91c1c 0%, #ea580c 52%, #e11d48 100%)",
    borderColor: "rgba(248, 113, 113, 0.85)",
    imageBorderColor: "rgba(252, 165, 165, 0.82)",
    shadowColor: "rgba(220, 38, 38, 0.22)",
  },
  {
    id: "midnight-slate",
    number: 11,
    label: "Midnight Slate",
    swatchBackground: "linear-gradient(135deg, #0f172a 0%, #0e7490 100%)",
    cardBackground: "linear-gradient(135deg, #0f172a 0%, #1e293b 52%, #155e75 100%)",
    borderColor: "rgba(148, 163, 184, 0.78)",
    imageBorderColor: "rgba(203, 213, 225, 0.72)",
    shadowColor: "rgba(15, 23, 42, 0.28)",
  },
  {
    id: "electric-aqua",
    number: 12,
    label: "Electric Aqua",
    swatchBackground: "linear-gradient(135deg, #0891b2 0%, #2dd4bf 100%)",
    cardBackground: "linear-gradient(135deg, #0e7490 0%, #0284c7 52%, #0d9488 100%)",
    borderColor: "rgba(34, 211, 238, 0.85)",
    imageBorderColor: "rgba(103, 232, 249, 0.85)",
    shadowColor: "rgba(8, 145, 178, 0.22)",
  },
  {
    id: "ruby-berry",
    number: 13,
    label: "Ruby Berry",
    swatchBackground: "linear-gradient(135deg, #db2777 0%, #ef4444 100%)",
    cardBackground: "linear-gradient(135deg, #be185d 0%, #e11d48 52%, #dc2626 100%)",
    borderColor: "rgba(244, 114, 182, 0.85)",
    imageBorderColor: "rgba(249, 168, 212, 0.82)",
    shadowColor: "rgba(219, 39, 119, 0.22)",
  },
  {
    id: "copper-terracotta",
    number: 14,
    label: "Copper Terracotta",
    swatchBackground: "linear-gradient(135deg, #c2410c 0%, #f59e0b 100%)",
    cardBackground: "linear-gradient(135deg, #9a3412 0%, #c2410c 52%, #d97706 100%)",
    borderColor: "rgba(251, 146, 60, 0.85)",
    imageBorderColor: "rgba(253, 186, 116, 0.82)",
    shadowColor: "rgba(194, 65, 12, 0.24)",
  },
  {
    id: "sapphire-wave",
    number: 15,
    label: "Sapphire Wave",
    swatchBackground: "linear-gradient(135deg, #172554 0%, #0d9488 100%)",
    cardBackground: "linear-gradient(135deg, #172554 0%, #075985 52%, #0f766e 100%)",
    borderColor: "rgba(56, 189, 248, 0.78)",
    imageBorderColor: "rgba(125, 211, 252, 0.75)",
    shadowColor: "rgba(23, 37, 84, 0.28)",
  },
] as const

/**
 * Resolves an explicit cardTheme preset ID or falls back to the slot index cycle.
 */
export function getTeamCardTheme(index: number, cardTheme?: string): TeamCardTheme {
  const trimmed = (cardTheme || "").trim()
  if (trimmed && trimmed !== "auto") {
    const matched = TEAM_CARD_THEMES.find((item) => item.id === trimmed)
    if (matched) return matched
  }
  const safeIdx = ((index % TEAM_CARD_THEMES.length) + TEAM_CARD_THEMES.length) % TEAM_CARD_THEMES.length
  return TEAM_CARD_THEMES[safeIdx]
}

export const teamMembers: TeamMember[] = [
  {
    id: "team-1",
    name: "Aarav Patel",
    designation: "Founder & CEO",
    bio: "Product-led engineering founder setting long-term vision and delivery standards.",
    photo: "/placeholder-user.jpg",
    linkedinUrl: "https://www.linkedin.com/company/nexapath-technologies",
  },
  {
    id: "team-2",
    name: "Maya Sharma",
    designation: "Chief Technology Officer",
    bio: "Systems architecture, AI stack direction, and mission-critical technical calls.",
    photo: "/placeholder-user.jpg",
    linkedinUrl: "https://www.linkedin.com/company/nexapath-technologies",
  },
  {
    id: "team-3",
    name: "Rohan Verma",
    designation: "Lead AI & Automation Engineer",
    bio: "Production LLMs, agent workflows, and real-time enterprise automation pipelines.",
    photo: "/placeholder-user.jpg",
    linkedinUrl: "https://www.linkedin.com/company/nexapath-technologies",
  },
  {
    id: "team-4",
    name: "Elena Brooks",
    designation: "Lead Cloud & Web Architect",
    bio: "Scalable Next.js platforms, cloud infrastructure, and global delivery quality.",
    photo: "/placeholder-user.jpg",
    linkedinUrl: "https://www.linkedin.com/company/nexapath-technologies",
  },
]
