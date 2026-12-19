import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { fetchExternalImageAsDataUrl } from "@/lib/admin-image-proxy"
import { getActiveAdminForRequest } from "@/lib/admin-users-server"

export const dynamic = "force-dynamic"

const scanRequestSchema = z.object({
  imageDataUrl: z.string().max(4_500_000).optional(),
  imageUrl: z.string().max(1000).optional(),
  fileName: z.string().max(260).optional(),
  proxyOnly: z.boolean().optional(),
})

export type TeamAiScanResponsePayload = {
  ok: boolean
  provider: "openai" | "gemini" | "smart-local"
  proxyDataUrl?: string
  scan: {
    hasPerson: boolean
    faceBox: { x: number; y: number; width: number; height: number } | null
    detectedName: string | null
    detectedDesignation: string | null
    detectedLinkedinUrl: string | null
    portraitQuality: "excellent" | "good" | "needs-crop" | "low-light"
    summary: string
  } | null
}

function parseAiJson(raw: string): TeamAiScanResponsePayload["scan"] {
  const cleaned = raw.trim().replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim()
  try {
    const obj = JSON.parse(cleaned) as Record<string, unknown>
    const box = obj.faceBox as Record<string, unknown> | null | undefined
    const faceBox =
      box &&
      typeof box.x === "number" &&
      typeof box.y === "number" &&
      typeof box.width === "number" &&
      typeof box.height === "number"
        ? {
            x: Math.min(1, Math.max(0, box.x)),
            y: Math.min(1, Math.max(0, box.y)),
            width: Math.min(1, Math.max(0.05, box.width)),
            height: Math.min(1, Math.max(0.05, box.height)),
          }
        : null

    const qualRaw = String(obj.portraitQuality || "good")
    const portraitQuality: "excellent" | "good" | "needs-crop" | "low-light" =
      qualRaw === "excellent" || qualRaw === "good" || qualRaw === "needs-crop" || qualRaw === "low-light"
        ? qualRaw
        : "good"

    return {
      hasPerson: Boolean(obj.hasPerson ?? true),
      faceBox,
      detectedName: typeof obj.detectedName === "string" && obj.detectedName.trim() ? obj.detectedName.trim() : null,
      detectedDesignation:
        typeof obj.detectedDesignation === "string" && obj.detectedDesignation.trim()
          ? obj.detectedDesignation.trim()
          : null,
      detectedLinkedinUrl:
        typeof obj.detectedLinkedinUrl === "string" && /^https?:\/\//i.test(obj.detectedLinkedinUrl.trim())
          ? obj.detectedLinkedinUrl.trim()
          : null,
      portraitQuality,
      summary:
        typeof obj.summary === "string" && obj.summary.trim()
          ? obj.summary.trim()
          : "AI vision scan completed and computed optimal 4:3 portrait framing.",
    }
  } catch {
    return null
  }
}

const VISION_PROMPT = `Analyze this team member photo, profile screenshot, or ID/business card for an enterprise "About Us" team section.
Return ONLY valid JSON matching this schema:
{
  "hasPerson": boolean,
  "faceBox": { "x": number, "y": number, "width": number, "height": number } | null,
  "detectedName": string | null,
  "detectedDesignation": string | null,
  "detectedLinkedinUrl": string | null,
  "portraitQuality": "excellent" | "good" | "needs-crop" | "low-light",
  "summary": string
}
Rules:
- faceBox values are normalized 0..1 relative to image width and height (top-left origin), bounding the person's head/face.
- Only fill detectedName / detectedDesignation / detectedLinkedinUrl if text/card/profile details are genuinely visible or clearly provided; otherwise null.
- Keep summary concise (under 18 words) focusing on portrait framing & lighting.`

async function tryVisionScan(dataUrl: string): Promise<{
  provider: "openai" | "gemini"
  scan: TeamAiScanResponsePayload["scan"]
} | null> {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/)
  if (!match) return null
  const mimeType = match[1]
  const base64Data = match[2]

  const openAiKey = process.env.OPENAI_API_KEY?.trim()
  if (openAiKey) {
    try {
      const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini"
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.1,
          max_tokens: 300,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: VISION_PROMPT },
                { type: "image_url", image_url: { url: dataUrl, detail: "low" } },
              ],
            },
          ],
        }),
      })
      if (res.ok) {
        const payload = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>
        }
        const raw = payload.choices?.[0]?.message?.content
        if (raw) {
          const parsed = parseAiJson(raw)
          if (parsed) return { provider: "openai", scan: parsed }
        }
      }
    } catch {
      // fall through cleanly
    }
  }

  const geminiKey = process.env.GEMINI_API_KEY?.trim()
  if (geminiKey) {
    try {
      const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.0-flash"
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  { text: VISION_PROMPT },
                  { inlineData: { mimeType, data: base64Data } },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.1,
              maxOutputTokens: 320,
              responseMimeType: "application/json",
            },
          }),
        },
      )
      if (res.ok) {
        const payload = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
        }
        const raw = payload.candidates?.[0]?.content?.parts?.[0]?.text
        if (raw) {
          const parsed = parseAiJson(raw)
          if (parsed) return { provider: "gemini", scan: parsed }
        }
      }
    } catch {
      // fall through cleanly
    }
  }

  return null
}

export async function POST(request: NextRequest) {
  const actor = await getActiveAdminForRequest(request)
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized. Please sign in as admin." }, { status: 401 })
  }
  if (!actor.permissions.team && !actor.permissions.publish) {
    return NextResponse.json(
      { error: "Forbidden. You do not have permission to edit team photos." },
      { status: 403 },
    )
  }

  try {
    const body = await request.json()
    const parsed = scanRequestSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid scan payload." }, { status: 400 })
    }

    let dataUrl = parsed.data.imageDataUrl?.startsWith("data:image/") ? parsed.data.imageDataUrl : null
    let proxyDataUrl: string | undefined

    if (!dataUrl && parsed.data.imageUrl && /^https?:\/\//i.test(parsed.data.imageUrl.trim())) {
      const fetched = await fetchExternalImageAsDataUrl(parsed.data.imageUrl.trim())
      if (fetched) {
        dataUrl = fetched
        proxyDataUrl = fetched
      }
    }

    if (parsed.data.proxyOnly) {
      return NextResponse.json({
        ok: true,
        provider: "smart-local",
        ...(proxyDataUrl ? { proxyDataUrl } : {}),
        scan: null,
      } satisfies TeamAiScanResponsePayload)
    }

    if (dataUrl) {
      const vision = await tryVisionScan(dataUrl)
      if (vision) {
        return NextResponse.json({
          ok: true,
          provider: vision.provider,
          ...(proxyDataUrl ? { proxyDataUrl } : {}),
          scan: vision.scan,
        } satisfies TeamAiScanResponsePayload)
      }
    }

    return NextResponse.json({
      ok: true,
      provider: "smart-local",
      ...(proxyDataUrl ? { proxyDataUrl } : {}),
      scan: null,
    } satisfies TeamAiScanResponsePayload)
  } catch {
    return NextResponse.json({ error: "Failed to scan image with AI." }, { status: 500 })
  }
}
