import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import {
  sendContactConfirmation,
  sendContactNotification,
  sendContactWebhook,
} from "@/lib/email"
import {
  createContactInquiry,
  generateInquiryReferenceId,
} from "@/lib/inquiries-server"
import { contactSubmissionSchema, type ContactSubmissionInput } from "@/lib/inquiries-types"

export const dynamic = "force-dynamic"

async function submitToNetlifyForms(
  request: NextRequest,
  data: ContactSubmissionInput,
  referenceId: string,
): Promise<boolean> {
  const isNetlify = Boolean(
    process.env.NETLIFY || process.env.URL || process.env.DEPLOY_PRIME_URL,
  )
  if (!isNetlify) return false

  const baseUrl = (
    process.env.DEPLOY_PRIME_URL ||
    process.env.URL ||
    request.nextUrl.origin
  )
    .trim()
    .replace(/\/+$/, "")

  if (!baseUrl.startsWith("http")) return false

  const params = new URLSearchParams({
    "form-name": "contact",
    "bot-field": "",
    referenceId,
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    phone: data.phone,
    subject: data.subject,
    message: data.message,
    preferredContact: data.preferredContact,
    source: data.source || "contact-form",
    agreeToTerms: "true",
  })

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 3500)

  try {
    const res = await fetch(`${baseUrl}/__forms.html`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    })
    return res.ok
  } catch {
    return false
  } finally {
    clearTimeout(timer)
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = contactSubmissionSchema.parse(body)
    const referenceId = generateInquiryReferenceId()

    const [notificationResult, webhookResult, netlifySubmitted] = await Promise.all([
      sendContactNotification({ ...validatedData, referenceId }),
      sendContactWebhook(validatedData, referenceId),
      submitToNetlifyForms(request, validatedData, referenceId),
    ])

    let confirmationSent = false
    if (notificationResult.success) {
      const confirmationResult = await sendContactConfirmation(
        validatedData.email,
        validatedData.firstName,
      )
      confirmationSent = confirmationResult.success
      if (!confirmationResult.success && !confirmationResult.notConfigured) {
        console.warn("Failed to send confirmation email:", confirmationResult.error)
      }
    }

    const deliveryChannels: string[] = ["inbox"]
    if (notificationResult.success && notificationResult.provider) {
      deliveryChannels.push(notificationResult.provider)
    }
    for (const ch of webhookResult.channels) {
      if (!deliveryChannels.includes(ch)) deliveryChannels.push(ch)
    }
    if (netlifySubmitted) {
      deliveryChannels.push("netlify-forms")
    }

    const deliveryNote =
      !notificationResult.success && notificationResult.error
        ? notificationResult.notConfigured
          ? "Stored in Admin Inbox (email SMTP/API env not configured)."
          : `Email delivery warning: ${notificationResult.error}`
        : undefined

    const { storage } = await createContactInquiry({
      data: validatedData,
      referenceId,
      notificationSent: notificationResult.success || webhookResult.sent,
      confirmationSent,
      netlifySubmitted,
      deliveryChannels,
      deliveryNote,
    })

    return NextResponse.json(
      {
        ok: true,
        message: "Thank you! Your message has been received and our team will get back to you within 24 hours.",
        referenceId,
        saved: true,
        storage,
        notificationSent: notificationResult.success || webhookResult.sent,
        confirmationSent,
        netlifySubmitted,
        deliveryChannels,
      },
      { status: 200 },
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: error.issues[0]?.message || "Invalid form data",
          details: error.issues,
        },
        { status: 400 },
      )
    }

    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 })
    }

    console.error("Contact form error:", error)
    return NextResponse.json({ error: "Unable to process contact submission right now." }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json(
    { error: "GET method not allowed. Please use POST to submit the contact form." },
    { status: 405 },
  )
}
