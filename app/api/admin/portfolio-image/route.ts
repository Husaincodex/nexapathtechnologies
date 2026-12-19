import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { fetchExternalImageAsDataUrl } from "@/lib/admin-image-proxy"
import { getActiveAdminForRequest } from "@/lib/admin-users-server"
import {
  derivePortfolioVisualSpecFromPrompt,
  type PortfolioVisualLayout,
  type PortfolioVisualSpec,
  type PortfolioVisualTheme,
} from "@/lib/portfolio-image-ai"

export const dynamic = "force-dynamic"

const requestSchema = z.object({
  proxyOnly: z.boolean().optional(),
  imageUrl: z.string().max(1000).optional(),
  prompt: z.string().max(500).optional(),
  title: z.string().max(150).optional(),
  category: z.string().max(80).optional(),
  tags: z.array(z.string().max(40)).max(10).optional(),
  aspectRatio: z.number().min(0.5).max(3).optional(),
})

const VALID_LAYOUTS = new Set<PortfolioVisualLayout>([
  "dashboard",
  "ai-neural",
  "mobile",
  "cloud-arch",
  "ecommerce",
  "fintech",
])

const VALID_THEMES = new Set<PortfolioVisualTheme>([
  "obsidian-teal",
  "arctic-cyan",
  "midnight-emerald",
  "amber-navy",
  "slate-minimal",
])

async function tryOpenAiImageGeneration(
  prompt: string,
  aspectRatio: number,
): Promise<{ imageDataUrl: string; provider: "openai-image" } | null> {
  const apiKey = process.env.OPENAI_API_KEY?.trim()
  if (!apiKey) return null

  const baseUrl = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, "")
  const model = process.env.OPENAI_IMAGE_MODEL?.trim() || "dall-e-3"
  const size = aspectRatio >= 1.25 ? "1792x1024" : "1024x1024"

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 18_000)
  try {
    const res = await fetch(`${baseUrl}/images/generations`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        prompt: `Clean modern SaaS technology portfolio showcase graphic, no watermark, crisp product UI / system aesthetic: ${prompt}`,
        n: 1,
        size,
        response_format: "b64_json",
      }),
    })
    if (!res.ok) return null
    const payload = (await res.json()) as {
      data?: Array<{ b64_json?: string; url?: string }>
    }
    const item = payload.data?.[0]
    if (item?.b64_json) {
      return {
        provider: "openai-image",
        imageDataUrl: `data:image/png;base64,${item.b64_json}`,
      }
    }
    if (item?.url) {
      const proxied = await fetchExternalImageAsDataUrl(item.url)
      if (proxied) return { provider: "openai-image", imageDataUrl: proxied }
    }
    return null
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

async function tryGeminiImageGeneration(
  prompt: string,
): Promise<{ imageDataUrl: string; provider: "gemini-image" } | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim()
  if (!apiKey) return null

  const baseUrl = (
    process.env.GOOGLE_GEMINI_BASE_URL || "https://generativelanguage.googleapis.com"
  ).replace(/\/+$/, "")
  const model = process.env.GEMINI_IMAGE_MODEL?.trim() || "gemini-2.0-flash-exp-image-generation"

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 18_000)
  try {
    const res = await fetch(
      `${baseUrl}/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `Generate a clean modern software portfolio cover visual (obsidian marine teal UI aesthetic, clean layout, no distorted text): ${prompt}`,
                },
              ],
            },
          ],
          generationConfig: {
            responseModalities: ["IMAGE", "TEXT"],
          },
        }),
      },
    )
    if (!res.ok) return null
    const payload = (await res.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{ inlineData?: { mimeType?: string; data?: string } }>
        }
      }>
    }
    const imgPart = payload.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)
    if (imgPart?.inlineData?.data) {
      const mime = imgPart.inlineData.mimeType || "image/png"
      return {
        provider: "gemini-image",
        imageDataUrl: `data:${mime};base64,${imgPart.inlineData.data}`,
      }
    }
    return null
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

async function tryLlmArtDirection(
  prompt: string,
  fallback: PortfolioVisualSpec,
): Promise<PortfolioVisualSpec | null> {
  const openAiKey = process.env.OPENAI_API_KEY?.trim()
  if (!openAiKey) return null

  const baseUrl = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, "")
  const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini"

  const sysPrompt = `You design JSON visual specs for a software agency portfolio card cover.
Return ONLY valid JSON:
{
  "layoutVariant": "dashboard" | "ai-neural" | "mobile" | "cloud-arch" | "ecommerce" | "fintech",
  "theme": "obsidian-teal" | "arctic-cyan" | "midnight-emerald" | "amber-navy" | "slate-minimal",
  "headline": "max 38 chars concise title",
  "subtitle": "max 68 chars crisp description",
  "badge": "max 20 chars uppercase label",
  "metrics": [{"label":"short label","value":"short stat"},{"label":"...","value":"..."},{"label":"...","value":"..."}],
  "highlights": ["3 to 4 short tech tags"]
}`

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 7000)
  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openAiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        temperature: 0.35,
        max_tokens: 280,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: sysPrompt },
          { role: "user", content: prompt },
        ],
      }),
    })
    if (!res.ok) return null
    const payload = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>
    }
    const raw = payload.choices?.[0]?.message?.content
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<PortfolioVisualSpec>
    return {
      layoutVariant: VALID_LAYOUTS.has(parsed.layoutVariant as PortfolioVisualLayout)
        ? (parsed.layoutVariant as PortfolioVisualLayout)
        : fallback.layoutVariant,
      theme: VALID_THEMES.has(parsed.theme as PortfolioVisualTheme)
        ? (parsed.theme as PortfolioVisualTheme)
        : fallback.theme,
      headline: typeof parsed.headline === "string" && parsed.headline.trim() ? parsed.headline.trim().slice(0, 44) : fallback.headline,
      subtitle: typeof parsed.subtitle === "string" && parsed.subtitle.trim() ? parsed.subtitle.trim().slice(0, 72) : fallback.subtitle,
      badge: typeof parsed.badge === "string" && parsed.badge.trim() ? parsed.badge.trim().toUpperCase().slice(0, 22) : fallback.badge,
      metrics:
        Array.isArray(parsed.metrics) && parsed.metrics.length >= 3
          ? parsed.metrics.slice(0, 3).map((m, i) => ({
              label: String(m?.label || fallback.metrics[i].label).slice(0, 18),
              value: String(m?.value || fallback.metrics[i].value).slice(0, 10),
            }))
          : fallback.metrics,
      highlights:
        Array.isArray(parsed.highlights) && parsed.highlights.length > 0
          ? parsed.highlights.slice(0, 4).map((h) => String(h).slice(0, 18))
          : fallback.highlights,
    }
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

export async function POST(request: NextRequest) {
  const actor = await getActiveAdminForRequest(request)
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized. Please sign in as admin." }, { status: 401 })
  }
  if (!actor.permissions.projects && !actor.permissions.publish) {
    return NextResponse.json(
      { error: "Forbidden. You do not have permission to edit Portfolio projects." },
      { status: 403 },
    )
  }

  try {
    const body = await request.json()
    const parsed = requestSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid portfolio image request." }, { status: 400 })
    }

    if (parsed.data.proxyOnly) {
      const url = parsed.data.imageUrl?.trim()
      const proxyDataUrl = url && /^https?:\/\//i.test(url) ? await fetchExternalImageAsDataUrl(url) : null
      return NextResponse.json({
        ok: true,
        ...(proxyDataUrl ? { proxyDataUrl } : {}),
      })
    }

    const prompt = (parsed.data.prompt || parsed.data.title || "").trim()
    if (!prompt) {
      return NextResponse.json({ error: "Please enter a prompt to generate a portfolio image." }, { status: 400 })
    }

    const aspectRatio = parsed.data.aspectRatio || 16 / 10

    const openAiImg = await tryOpenAiImageGeneration(prompt, aspectRatio)
    if (openAiImg) {
      return NextResponse.json({
        ok: true,
        provider: openAiImg.provider,
        imageDataUrl: openAiImg.imageDataUrl,
        summary: "Generated custom portfolio cover via OpenAI Image AI.",
      })
    }

    const geminiImg = await tryGeminiImageGeneration(prompt)
    if (geminiImg) {
      return NextResponse.json({
        ok: true,
        provider: geminiImg.provider,
        imageDataUrl: geminiImg.imageDataUrl,
        summary: "Generated custom portfolio cover via Gemini Image AI.",
      })
    }

    const fallbackSpec = derivePortfolioVisualSpecFromPrompt({
      prompt,
      title: parsed.data.title,
      category: parsed.data.category,
      tags: parsed.data.tags,
    })

    const llmSpec = await tryLlmArtDirection(prompt, fallbackSpec)
    if (llmSpec) {
      return NextResponse.json({
        ok: true,
        provider: "llm-studio",
        spec: llmSpec,
        summary: "Generated AI art-directed portfolio cover visual from your prompt.",
      })
    }

    return NextResponse.json({
      ok: true,
      provider: "studio-ai",
      spec: fallbackSpec,
      summary: "Generated custom Studio AI portfolio cover visual from your prompt.",
    })
  } catch {
    return NextResponse.json({ error: "Failed to generate portfolio image." }, { status: 500 })
  }
}
