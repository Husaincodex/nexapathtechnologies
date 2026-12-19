import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { getActiveAdminForRequest, recordAdminChangeLog } from "@/lib/admin-users-server"
import {
  getEffectiveEmailProviderStatus,
  resetSmtpTransporterCache,
  sendTestSmtpEmail,
} from "@/lib/email"
import {
  clearAdminSmtpConfig,
  getPublicSmtpConfigForAdmin,
  saveAdminSmtpConfig,
} from "@/lib/smtp-config-server"
import { smtpConfigInputSchema, smtpSecureModeSchema } from "@/lib/smtp-config-types"

export const dynamic = "force-dynamic"

const NO_STORE_HEADERS = { "Cache-Control": "no-store, no-cache, must-revalidate" }

function hasSmtpWriteAccess(actor: Awaited<ReturnType<typeof getActiveAdminForRequest>>) {
  if (!actor) return false
  return Boolean(
    actor.isRoot ||
      actor.permissions.publish ||
      actor.permissions.aiChat ||
      actor.permissions.users,
  )
}

const testSmtpRequestSchema = z.object({
  to: z.string().trim().email("Enter a valid destination email address for the test email."),
  override: z
    .object({
      host: z.string().trim().max(180).optional(),
      port: z.coerce.number().int().min(1).max(65535).optional(),
      secureMode: smtpSecureModeSchema.optional(),
      user: z.string().trim().max(180).optional(),
      pass: z.string().max(300).optional(),
      fromEmail: z.string().trim().max(180).optional(),
      fromName: z.string().trim().max(100).optional(),
    })
    .optional(),
})

export async function GET(request: NextRequest) {
  const actor = await getActiveAdminForRequest(request)
  if (!actor) {
    return NextResponse.json(
      { error: "Unauthorized. Please sign in as admin." },
      { status: 401, headers: NO_STORE_HEADERS },
    )
  }

  const [config, emailStatus] = await Promise.all([
    getPublicSmtpConfigForAdmin(),
    getEffectiveEmailProviderStatus(),
  ])

  return NextResponse.json(
    {
      ok: true,
      config,
      emailStatus,
    },
    { headers: NO_STORE_HEADERS },
  )
}

export async function PUT(request: NextRequest) {
  const actor = await getActiveAdminForRequest(request)
  if (!actor) {
    return NextResponse.json(
      { error: "Unauthorized. Please sign in as admin." },
      { status: 401, headers: NO_STORE_HEADERS },
    )
  }
  if (!hasSmtpWriteAccess(actor)) {
    return NextResponse.json(
      { error: "Forbidden. You do not have permission to modify SMTP settings." },
      { status: 403, headers: NO_STORE_HEADERS },
    )
  }

  const body = await request.json().catch(() => null)
  const parsed = smtpConfigInputSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid SMTP settings." },
      { status: 400, headers: NO_STORE_HEADERS },
    )
  }

  try {
    const config = await saveAdminSmtpConfig(parsed.data)
    resetSmtpTransporterCache()
    const emailStatus = await getEffectiveEmailProviderStatus()

    await recordAdminChangeLog({
      actor,
      request,
      action: "update",
      section: "Site Publish",
      summary: `Updated Admin SMTP settings (${config.host}:${config.port}, mailbox: ${config.user}, active: ${config.enabled ? "yes" : "no"})`,
    })

    return NextResponse.json(
      {
        ok: true,
        config,
        emailStatus,
      },
      { headers: NO_STORE_HEADERS },
    )
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to save SMTP settings."
    const isValidation = message.toLowerCase().includes("required")
    return NextResponse.json(
      { error: message },
      { status: isValidation ? 400 : 500, headers: NO_STORE_HEADERS },
    )
  }
}

export async function POST(request: NextRequest) {
  const actor = await getActiveAdminForRequest(request)
  if (!actor) {
    return NextResponse.json(
      { error: "Unauthorized. Please sign in as admin." },
      { status: 401, headers: NO_STORE_HEADERS },
    )
  }
  if (!hasSmtpWriteAccess(actor)) {
    return NextResponse.json(
      { error: "Forbidden. You do not have permission to test SMTP settings." },
      { status: 403, headers: NO_STORE_HEADERS },
    )
  }

  const body = await request.json().catch(() => null)
  const parsed = testSmtpRequestSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid test email request." },
      { status: 400, headers: NO_STORE_HEADERS },
    )
  }

  const o = parsed.data.override
  if (o?.fromEmail && !z.string().email().safeParse(o.fromEmail).success) {
    return NextResponse.json(
      { error: "From Email must be a valid email address." },
      { status: 400, headers: NO_STORE_HEADERS },
    )
  }

  const cleanOverride = o
    ? {
        ...(o.host ? { host: o.host } : {}),
        ...(o.port ? { port: o.port } : {}),
        ...(o.secureMode ? { secureMode: o.secureMode } : {}),
        ...(o.user ? { user: o.user } : {}),
        ...(o.pass && o.pass.trim() ? { pass: o.pass } : {}),
        ...(o.fromEmail ? { fromEmail: o.fromEmail } : {}),
        ...(o.fromName ? { fromName: o.fromName } : {}),
      }
    : undefined

  const result = await sendTestSmtpEmail({
    to: parsed.data.to,
    ...(cleanOverride && Object.keys(cleanOverride).length > 0 ? { override: cleanOverride } : {}),
  })

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error },
      { status: 400, headers: NO_STORE_HEADERS },
    )
  }

  return NextResponse.json(
    {
      ok: true,
      source: result.source,
      message: result.source.includes("port ")
        ? `Test email sent cleanly to ${parsed.data.to} via ${result.source} fallback — consider saving that port.`
        : `Test email sent cleanly to ${parsed.data.to}.`,
    },
    { headers: NO_STORE_HEADERS },
  )
}

export async function DELETE(request: NextRequest) {
  const actor = await getActiveAdminForRequest(request)
  if (!actor) {
    return NextResponse.json(
      { error: "Unauthorized. Please sign in as admin." },
      { status: 401, headers: NO_STORE_HEADERS },
    )
  }
  if (!hasSmtpWriteAccess(actor)) {
    return NextResponse.json(
      { error: "Forbidden. You do not have permission to reset SMTP settings." },
      { status: 403, headers: NO_STORE_HEADERS },
    )
  }

  try {
    const config = await clearAdminSmtpConfig()
    resetSmtpTransporterCache()
    const emailStatus = await getEffectiveEmailProviderStatus()

    await recordAdminChangeLog({
      actor,
      request,
      action: "reset",
      section: "Site Publish",
      summary: "Cleared custom Admin SMTP configuration and reverted to server environment fallback",
    })

    return NextResponse.json(
      {
        ok: true,
        config,
        emailStatus,
      },
      { headers: NO_STORE_HEADERS },
    )
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to reset SMTP configuration."
    return NextResponse.json({ error: message }, { status: 500, headers: NO_STORE_HEADERS })
  }
}
