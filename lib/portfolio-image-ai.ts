export type PortfolioVisualLayout =
  | "dashboard"
  | "ai-neural"
  | "mobile"
  | "cloud-arch"
  | "ecommerce"
  | "fintech"

export type PortfolioVisualTheme =
  | "obsidian-teal"
  | "arctic-cyan"
  | "midnight-emerald"
  | "amber-navy"
  | "slate-minimal"

export type PortfolioVisualSpec = {
  layoutVariant: PortfolioVisualLayout
  theme: PortfolioVisualTheme
  headline: string
  subtitle: string
  badge: string
  metrics: Array<{ label: string; value: string }>
  highlights: string[]
}

const THEME_PALETTES: Record<
  PortfolioVisualTheme,
  {
    bgStart: string
    bgEnd: string
    surface: string
    border: string
    accent: string
    secondary: string
    textPrimary: string
    textMuted: string
  }
> = {
  "obsidian-teal": {
    bgStart: "#041219",
    bgEnd: "#082936",
    surface: "rgba(9, 34, 46, 0.88)",
    border: "rgba(45, 212, 191, 0.28)",
    accent: "#14B8A6",
    secondary: "#22D3EE",
    textPrimary: "#F8FAFC",
    textMuted: "#94A3B8",
  },
  "arctic-cyan": {
    bgStart: "#051926",
    bgEnd: "#0C354A",
    surface: "rgba(10, 44, 62, 0.86)",
    border: "rgba(56, 189, 248, 0.30)",
    accent: "#06B6D4",
    secondary: "#38BDF8",
    textPrimary: "#F8FAFC",
    textMuted: "#BAE6FD",
  },
  "midnight-emerald": {
    bgStart: "#041612",
    bgEnd: "#0A3026",
    surface: "rgba(10, 42, 34, 0.88)",
    border: "rgba(52, 211, 153, 0.28)",
    accent: "#10B981",
    secondary: "#2DD4BF",
    textPrimary: "#F8FAFC",
    textMuted: "#A7F3D0",
  },
  "amber-navy": {
    bgStart: "#091522",
    bgEnd: "#17253B",
    surface: "rgba(18, 32, 52, 0.90)",
    border: "rgba(251, 191, 36, 0.30)",
    accent: "#F59E0B",
    secondary: "#22D3EE",
    textPrimary: "#F8FAFC",
    textMuted: "#CBD5E1",
  },
  "slate-minimal": {
    bgStart: "#0F172A",
    bgEnd: "#1E293B",
    surface: "rgba(30, 41, 59, 0.90)",
    border: "rgba(45, 212, 191, 0.25)",
    accent: "#2DD4BF",
    secondary: "#F59E0B",
    textPrimary: "#F8FAFC",
    textMuted: "#94A3B8",
  },
}

export function buildSuggestedPortfolioPrompt(input: {
  title?: string
  category?: string
  location?: string
  tags?: string
}): string {
  const parts: string[] = []
  if (input.title?.trim()) parts.push(input.title.trim())
  if (input.category?.trim()) parts.push(`${input.category.trim()} platform UI`)
  if (input.tags?.trim()) parts.push(`built with ${input.tags.trim()}`)
  if (input.location?.trim()) parts.push(`stack: ${input.location.trim()}`)
  if (parts.length === 0) {
    return "Modern enterprise AI analytics SaaS dashboard in obsidian marine and cyber teal"
  }
  return parts.join(" · ")
}

function toTitleSnippet(raw: string, fallback: string, maxLen = 42): string {
  const clean = raw
    .replace(/\s+/g, " ")
    .replace(/["'`]/g, "")
    .trim()
  if (!clean) return fallback
  if (clean.length <= maxLen) return clean
  return clean.slice(0, maxLen - 1).trimEnd() + "…"
}

export function derivePortfolioVisualSpecFromPrompt(params: {
  prompt: string
  title?: string
  category?: string
  tags?: string[]
}): PortfolioVisualSpec {
  const prompt = params.prompt.trim()
  const lower = `${prompt} ${params.title || ""} ${params.category || ""}`.toLowerCase()

  let layoutVariant: PortfolioVisualLayout = "dashboard"
  if (/mobile|app|ios|android|flutter|react native|wallet/.test(lower)) {
    layoutVariant = "mobile"
  } else if (/ecommerce|e-commerce|shop|store|checkout|retail|cart/.test(lower)) {
    layoutVariant = "ecommerce"
  } else if (/fintech|bank|payment|finance|ledger|crypto|trading/.test(lower)) {
    layoutVariant = "fintech"
  } else if (/cloud|devops|kubernetes|docker|aws|azure|infra|pipeline|cluster/.test(lower)) {
    layoutVariant = "cloud-arch"
  } else if (/ai|llm|agent|neural|copilot|chatbot|rag|ml|automation|gpt/.test(lower)) {
    layoutVariant = "ai-neural"
  }

  let theme: PortfolioVisualTheme = "obsidian-teal"
  if (/gold|amber|orange|luxury|fintech/.test(lower)) {
    theme = "amber-navy"
  } else if (/emerald|green|health|med|sustain|eco/.test(lower)) {
    theme = "midnight-emerald"
  } else if (/cyan|sky|blue|arctic|cloud/.test(lower)) {
    theme = "arctic-cyan"
  } else if (/minimal|clean|slate|monochrome/.test(lower)) {
    theme = "slate-minimal"
  }

  const headline = toTitleSnippet(params.title?.trim() || prompt, "Intelligent Digital Platform", 44)
  const subtitle = toTitleSnippet(
    prompt || "High-performance cloud & AI product engineered for scale",
    "Enterprise Engineering & Product UI Showcase",
    72,
  )

  const badgeMap: Record<PortfolioVisualLayout, string> = {
    "ai-neural": "AI & AUTOMATION",
    mobile: "MOBILE APP SUITE",
    "cloud-arch": "CLOUD ARCHITECTURE",
    ecommerce: "COMMERCE ENGINE",
    fintech: "FINTECH PLATFORM",
    dashboard: "SAAS ANALYTICS",
  }

  const metricsMap: Record<PortfolioVisualLayout, Array<{ label: string; value: string }>> = {
    "ai-neural": [
      { label: "Inference Speed", value: "42ms" },
      { label: "Workflow Auto", value: "94%" },
      { label: "Accuracy", value: "99.2%" },
    ],
    mobile: [
      { label: "App Rating", value: "4.9★" },
      { label: "Cold Launch", value: "0.7s" },
      { label: "Crash-Free", value: "99.9%" },
    ],
    "cloud-arch": [
      { label: "Uptime SLA", value: "99.99%" },
      { label: "Deploy Time", value: "38s" },
      { label: "Regions", value: "Global" },
    ],
    ecommerce: [
      { label: "Conversion", value: "+38%" },
      { label: "Checkout", value: "1-Click" },
      { label: "Core Web", value: "98/100" },
    ],
    fintech: [
      { label: "Throughput", value: "12k TPS" },
      { label: "Security", value: "SOC2" },
      { label: "Latency", value: "18ms" },
    ],
    dashboard: [
      { label: "Active Users", value: "48.2K" },
      { label: "Response", value: "120ms" },
      { label: "Efficiency", value: "+64%" },
    ],
  }

  const promptWords = prompt
    .split(/[,·/|]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2 && s.length <= 20)
  const baseTags = (params.tags || []).filter(Boolean)
  const fallbackHighlights =
    layoutVariant === "ai-neural"
      ? ["LLM Agents", "RAG Pipeline", "Real-Time Telemetry"]
      : layoutVariant === "cloud-arch"
        ? ["Kubernetes", "Edge CDN", "Auto-Scaling"]
        : ["Next.js", "TypeScript", "Cloud API"]

  const highlights = Array.from(new Set([...baseTags, ...promptWords, ...fallbackHighlights])).slice(0, 4)

  return {
    layoutVariant,
    theme,
    headline,
    subtitle,
    badge: params.category?.trim().toUpperCase() || badgeMap[layoutVariant],
    metrics: metricsMap[layoutVariant],
    highlights,
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + w - radius, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius)
  ctx.lineTo(x + w, y + h - radius)
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h)
  ctx.lineTo(x + radius, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
}

export function renderPromptPortfolioGraphicDataUrl(
  spec: PortfolioVisualSpec,
  aspectRatio = 16 / 10,
  outputWidth = 1120,
): string {
  const width = outputWidth
  const height = Math.round(outputWidth / aspectRatio)
  const palette = THEME_PALETTES[spec.theme] || THEME_PALETTES["obsidian-teal"]

  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Unable to access canvas context")

  // Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, width, height)
  bgGrad.addColorStop(0, palette.bgStart)
  bgGrad.addColorStop(1, palette.bgEnd)
  ctx.fillStyle = bgGrad
  ctx.fillRect(0, 0, width, height)

  // Luminous radial accent glows
  const glow1 = ctx.createRadialGradient(width * 0.82, height * 0.18, 20, width * 0.82, height * 0.18, width * 0.42)
  glow1.addColorStop(0, `${palette.secondary}44`)
  glow1.addColorStop(1, "rgba(0,0,0,0)")
  ctx.fillStyle = glow1
  ctx.fillRect(0, 0, width, height)

  const glow2 = ctx.createRadialGradient(width * 0.18, height * 0.85, 20, width * 0.18, height * 0.85, width * 0.4)
  glow2.addColorStop(0, `${palette.accent}38`)
  glow2.addColorStop(1, "rgba(0,0,0,0)")
  ctx.fillStyle = glow2
  ctx.fillRect(0, 0, width, height)

  // Precision architectural grid
  ctx.fillStyle = "rgba(255,255,255,0.07)"
  const step = Math.round(width / 32)
  for (let gx = step; gx < width; gx += step) {
    for (let gy = step; gy < height; gy += step) {
      ctx.fillRect(gx, gy, 1.5, 1.5)
    }
  }

  const pad = Math.round(width * 0.055)
  const leftW = Math.round(width * 0.44)
  const rightX = pad + leftW + Math.round(width * 0.03)
  const rightW = width - rightX - pad

  // Badge pill
  ctx.font = `700 ${Math.round(width * 0.0125)}px Inter, system-ui, sans-serif`
  const badgeText = spec.badge.slice(0, 24)
  const badgeW = Math.min(leftW, ctx.measureText(badgeText).width + 32)
  drawRoundedRect(ctx, pad, pad, badgeW, 30, 15)
  ctx.fillStyle = `${palette.accent}28`
  ctx.fill()
  ctx.strokeStyle = palette.accent
  ctx.lineWidth = 1.2
  ctx.stroke()
  ctx.fillStyle = palette.secondary
  ctx.textBaseline = "middle"
  ctx.fillText(badgeText, pad + 16, pad + 15)

  // Headline & Subtitle (wrapped cleanly inside left column)
  ctx.textBaseline = "top"
  ctx.fillStyle = palette.textPrimary
  const titleFontSize = Math.round(width * 0.034)
  ctx.font = `800 ${titleFontSize}px Inter, system-ui, sans-serif`
  const words = spec.headline.split(" ")
  const titleLines: string[] = []
  let curr = ""
  for (const word of words) {
    const test = curr ? `${curr} ${word}` : word
    if (ctx.measureText(test).width > leftW - 8 && curr) {
      titleLines.push(curr)
      curr = word
    } else {
      curr = test
    }
  }
  if (curr) titleLines.push(curr)
  let textY = pad + 48
  titleLines.slice(0, 3).forEach((line) => {
    ctx.fillText(line, pad, textY)
    textY += Math.round(titleFontSize * 1.18)
  })

  // Subtitle
  const subFontSize = Math.round(width * 0.0155)
  ctx.font = `400 ${subFontSize}px Inter, system-ui, sans-serif`
  ctx.fillStyle = palette.textMuted
  const subWords = spec.subtitle.split(" ")
  const subLines: string[] = []
  let subCurr = ""
  for (const word of subWords) {
    const test = subCurr ? `${subCurr} ${word}` : word
    if (ctx.measureText(test).width > leftW - 10 && subCurr) {
      subLines.push(subCurr)
      subCurr = word
    } else {
      subCurr = test
    }
  }
  if (subCurr) subLines.push(subCurr)
  textY += 10
  subLines.slice(0, 2).forEach((line) => {
    ctx.fillText(line, pad, textY)
    textY += Math.round(subFontSize * 1.4)
  })

  // KPI Metrics row in left column
  const kpiY = Math.max(textY + 26, Math.round(height * 0.56))
  const cardGap = 12
  const kpiW = Math.floor((leftW - cardGap * 2) / 3)
  const kpiH = Math.round(height * 0.145)
  spec.metrics.slice(0, 3).forEach((m, idx) => {
    const mx = pad + idx * (kpiW + cardGap)
    drawRoundedRect(ctx, mx, kpiY, kpiW, kpiH, 14)
    ctx.fillStyle = palette.surface
    ctx.fill()
    ctx.strokeStyle = palette.border
    ctx.lineWidth = 1
    ctx.stroke()

    ctx.fillStyle = palette.secondary
    ctx.font = `800 ${Math.round(width * 0.02)}px Inter, system-ui, sans-serif`
    ctx.fillText(m.value, mx + 14, kpiY + 18)

    ctx.fillStyle = palette.textMuted
    ctx.font = `600 ${Math.round(width * 0.011)}px Inter, system-ui, sans-serif`
    ctx.fillText(m.label, mx + 14, kpiY + kpiH - 28)
  })

  // Tag pills at bottom-left
  let pillX = pad
  const pillY = kpiY + kpiH + 22
  ctx.font = `600 ${Math.round(width * 0.012)}px Inter, system-ui, sans-serif`
  for (const tag of spec.highlights.slice(0, 4)) {
    const label = tag.slice(0, 18)
    const tw = ctx.measureText(label).width + 24
    if (pillX + tw > pad + leftW + 20) break
    drawRoundedRect(ctx, pillX, pillY, tw, 28, 14)
    ctx.fillStyle = "rgba(255,255,255,0.08)"
    ctx.fill()
    ctx.strokeStyle = "rgba(255,255,255,0.16)"
    ctx.stroke()
    ctx.fillStyle = "#E2E8F0"
    ctx.textBaseline = "middle"
    ctx.fillText(label, pillX + 12, pillY + 14)
    pillX += tw + 8
  }
  ctx.textBaseline = "top"

  // Right Showcase Card: UI / System Visualization tailored to layoutVariant
  const cardTop = pad
  const cardH = height - pad * 2
  drawRoundedRect(ctx, rightX, cardTop, rightW, cardH, 22)
  ctx.fillStyle = palette.surface
  ctx.fill()
  ctx.strokeStyle = palette.border
  ctx.lineWidth = 1.5
  ctx.stroke()

  // Window chrome header
  ctx.fillStyle = "rgba(255,255,255,0.05)"
  drawRoundedRect(ctx, rightX, cardTop, rightW, 42, 22)
  ctx.fill()
  ;["#FB7185", "#FBBF24", "#34D399"].forEach((dotColor, i) => {
    ctx.beginPath()
    ctx.arc(rightX + 22 + i * 16, cardTop + 21, 5, 0, Math.PI * 2)
    ctx.fillStyle = dotColor
    ctx.fill()
  })

  const innerX = rightX + 24
  const innerY = cardTop + 62
  const innerW = rightW - 48
  const innerH = cardH - 86

  if (spec.layoutVariant === "mobile") {
    // Dual Mobile Device Mockups
    const phoneW = Math.round(innerW * 0.44)
    const phoneH = Math.round(innerH * 0.86)
    const phone1X = innerX + Math.round(innerW * 0.04)
    const phone2X = innerX + innerW - phoneW - Math.round(innerW * 0.04)
    ;[
      { px: phone1X, py: innerY + 8, primary: true },
      { px: phone2X, py: innerY + 32, primary: false },
    ].forEach(({ px, py, primary }) => {
      drawRoundedRect(ctx, px, py, phoneW, phoneH, 26)
      ctx.fillStyle = "#040E15"
      ctx.fill()
      ctx.strokeStyle = primary ? palette.secondary : palette.border
      ctx.lineWidth = 2
      ctx.stroke()

      drawRoundedRect(ctx, px + phoneW * 0.34, py + 12, phoneW * 0.32, 6, 3)
      ctx.fillStyle = "rgba(255,255,255,0.22)"
      ctx.fill()

      drawRoundedRect(ctx, px + 14, py + 34, phoneW - 28, Math.round(phoneH * 0.32), 14)
      ctx.fillStyle = primary ? `${palette.accent}35` : `${palette.secondary}28`
      ctx.fill()

      for (let r = 0; r < 3; r++) {
        drawRoundedRect(ctx, px + 14, py + Math.round(phoneH * 0.44) + r * 46, phoneW - 28, 34, 10)
        ctx.fillStyle = "rgba(255,255,255,0.07)"
        ctx.fill()
      }
    })
  } else if (spec.layoutVariant === "ai-neural" || spec.layoutVariant === "cloud-arch") {
    // Connected AI / Cloud Node Graph + Latency Stream
    const nodes = [
      { x: innerX + innerW * 0.16, y: innerY + innerH * 0.25, label: spec.layoutVariant === "ai-neural" ? "Input" : "Edge CDN" },
      { x: innerX + innerW * 0.5, y: innerY + innerH * 0.18, label: spec.layoutVariant === "ai-neural" ? "Agent" : "Gateway" },
      { x: innerX + innerW * 0.5, y: innerY + innerH * 0.55, label: spec.layoutVariant === "ai-neural" ? "Vector DB" : "Cluster" },
      { x: innerX + innerW * 0.84, y: innerY + innerH * 0.36, label: "Live API" },
    ]
    ctx.strokeStyle = palette.secondary
    ctx.lineWidth = 2.5
    ;[
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [1, 2],
    ].forEach(([a, b]) => {
      ctx.beginPath()
      ctx.moveTo(nodes[a].x, nodes[a].y)
      ctx.lineTo(nodes[b].x, nodes[b].y)
      ctx.stroke()
    })

    nodes.forEach((n, idx) => {
      ctx.beginPath()
      ctx.arc(n.x, n.y, idx === 1 ? 30 : 24, 0, Math.PI * 2)
      ctx.fillStyle = palette.bgStart
      ctx.fill()
      ctx.strokeStyle = idx % 2 === 0 ? palette.accent : palette.secondary
      ctx.lineWidth = 3
      ctx.stroke()

      ctx.fillStyle = palette.textPrimary
      ctx.font = `700 ${Math.round(width * 0.0115)}px Inter, system-ui, sans-serif`
      const tw = ctx.measureText(n.label).width
      ctx.fillText(n.label, n.x - tw / 2, n.y + 32)
    })

    // Telemetry Bar Panel at Bottom
    const panelY = innerY + Math.round(innerH * 0.68)
    const panelH = innerH - Math.round(innerH * 0.68)
    drawRoundedRect(ctx, innerX, panelY, innerW, panelH, 16)
    ctx.fillStyle = "rgba(0,0,0,0.3)"
    ctx.fill()
    for (let i = 0; i < 12; i++) {
      const bw = Math.floor((innerW - 48) / 12) - 6
      const bh = Math.round((panelH - 28) * (0.32 + 0.62 * Math.abs(Math.sin(i * 0.75 + 0.5))))
      const bx = innerX + 24 + i * (bw + 6)
      const by = panelY + panelH - 14 - bh
      drawRoundedRect(ctx, bx, by, bw, bh, 4)
      ctx.fillStyle = i % 3 === 0 ? palette.secondary : palette.accent
      ctx.fill()
    }
  } else {
    // SaaS / Fintech / E-Commerce Analytical Window with Smooth Line Chart + Cards
    const chartH = Math.round(innerH * 0.54)
    drawRoundedRect(ctx, innerX, innerY, innerW, chartH, 16)
    ctx.fillStyle = "rgba(0,0,0,0.28)"
    ctx.fill()

    // Smooth Growth Curve
    const pts = [0.76, 0.64, 0.68, 0.46, 0.52, 0.34, 0.24, 0.16]
    ctx.beginPath()
    pts.forEach((p, idx) => {
      const px = innerX + 24 + (idx * (innerW - 48)) / (pts.length - 1)
      const py = innerY + 20 + p * (chartH - 40)
      if (idx === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    })
    ctx.strokeStyle = palette.secondary
    ctx.lineWidth = 4
    ctx.stroke()

    pts.forEach((p, idx) => {
      const px = innerX + 24 + (idx * (innerW - 48)) / (pts.length - 1)
      const py = innerY + 20 + p * (chartH - 40)
      ctx.beginPath()
      ctx.arc(px, py, 5, 0, Math.PI * 2)
      ctx.fillStyle = palette.accent
      ctx.fill()
    })

    // Bottom Feature Sub-cards
    const rowY = innerY + chartH + 16
    const rowH = innerH - chartH - 16
    const subW = Math.floor((innerW - 14) / 2)
    ;[0, 1].forEach((idx) => {
      const sx = innerX + idx * (subW + 14)
      drawRoundedRect(ctx, sx, rowY, subW, rowH, 14)
      ctx.fillStyle = "rgba(255,255,255,0.06)"
      ctx.fill()
      drawRoundedRect(ctx, sx + 14, rowY + 16, subW * 0.55, 10, 5)
      ctx.fillStyle = idx === 0 ? palette.accent : palette.secondary
      ctx.fill()
      drawRoundedRect(ctx, sx + 14, rowY + 36, subW * 0.78, 8, 4)
      ctx.fillStyle = "rgba(255,255,255,0.2)"
      ctx.fill()
      drawRoundedRect(ctx, sx + 14, rowY + 54, subW * 0.62, 8, 4)
      ctx.fill()
    })
  }

  return canvas.toDataURL("image/jpeg", 0.9)
}
