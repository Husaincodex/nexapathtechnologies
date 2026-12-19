import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { buildSystemContextPrompt, generateSmartChatReply, type ChatHistoryItem } from "@/lib/ai-chat-engine"
import { getCmsData } from "@/lib/cms-server"

export const dynamic = "force-dynamic"

const chatRequestSchema = z.object({
  message: z.string().trim().min(1, "Please type a message.").max(1200),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(1200),
      }),
    )
    .max(12)
    .optional()
    .default([]),
})

async function tryExternalLlm(
  message: string,
  history: ChatHistoryItem[],
  systemContext: string,
): Promise<{ reply: string; provider: "openai" | "gemini" } | null> {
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
          temperature: 0.4,
          max_tokens: 450,
          messages: [
            { role: "system", content: systemContext },
            ...history.slice(-8),
            { role: "user", content: message },
          ],
        }),
      })
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>
        }
        const reply = data.choices?.[0]?.message?.content?.trim()
        if (reply) return { reply, provider: "openai" }
      }
    } catch {
      // Fall back to built-in smart engine
    }
  }

  const geminiKey = process.env.GEMINI_API_KEY?.trim()
  if (geminiKey) {
    try {
      const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.0-flash"
      const contents = [
        ...history.slice(-8).map((item) => ({
          role: item.role === "assistant" ? "model" : "user",
          parts: [{ text: item.content }],
        })),
        { role: "user", parts: [{ text: message }] },
      ]
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemContext }] },
            contents,
            generationConfig: { temperature: 0.4, maxOutputTokens: 450 },
          }),
        },
      )
      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
        }
        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
        if (reply) return { reply, provider: "gemini" }
      }
    } catch {
      // Fall back to built-in smart engine
    }
  }

  return null
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = chatRequestSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid chat request." },
        { status: 400 },
      )
    }

    const cms = await getCmsData()
    const { aiChat } = cms

    if (!aiChat.enabled) {
      return NextResponse.json({
        ok: true,
        online: false,
        mode: "offline",
        reply: aiChat.offlineMessage,
        actions: [{ label: "Contact Team", href: "/contact" }],
        suggestLeadCapture: aiChat.enableLeadCapture,
      })
    }

    if (aiChat.responseMode === "ai-api") {
      const systemContext = buildSystemContextPrompt(cms)
      const external = await tryExternalLlm(parsed.data.message, parsed.data.history, systemContext)
      if (external) {
        return NextResponse.json({
          ok: true,
          online: true,
          mode: external.provider,
          reply: external.reply,
          suggestLeadCapture: aiChat.enableLeadCapture && /\b(quote|contact|call|hire|price)\b/i.test(parsed.data.message),
        })
      }
    }

    const smart = generateSmartChatReply(parsed.data.message, cms)
    return NextResponse.json({
      ok: true,
      online: true,
      mode: "smart",
      reply: smart.reply,
      actions: smart.actions || [],
      suggestLeadCapture: Boolean(smart.suggestLeadCapture),
    })
  } catch {
    return NextResponse.json({ error: "Unable to process chat request right now." }, { status: 500 })
  }
}
