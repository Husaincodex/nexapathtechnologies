import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { getActiveAdminForRequest, recordAdminChangeLog } from "@/lib/admin-users-server"
import { getEffectiveEmailProviderStatus } from "@/lib/email"
import {
  clearContactInquiries,
  deleteContactInquiry,
  listContactInquiries,
  updateContactInquiryStatus,
} from "@/lib/inquiries-server"
import { inquiryStatusSchema } from "@/lib/inquiries-types"

export const dynamic = "force-dynamic"

const patchSchema = z.object({
  id: z.string().trim().min(1),
  status: inquiryStatusSchema,
})

function hasInquiryWriteAccess(actor: Awaited<ReturnType<typeof getActiveAdminForRequest>>) {
  if (!actor) return false
  return Boolean(
    actor.isRoot ||
      actor.permissions.publish ||
      actor.permissions.aiChat ||
      actor.permissions.projects ||
      actor.permissions.jobs ||
      actor.permissions.team ||
      actor.permissions.testimonials ||
      actor.permissions.users,
  )
}

export async function GET(request: NextRequest) {
  const actor = await getActiveAdminForRequest(request)
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized. Please sign in as admin." }, { status: 401 })
  }

  const [{ inquiries, storage }, emailStatus] = await Promise.all([
    listContactInquiries(),
    getEffectiveEmailProviderStatus(),
  ])
  return NextResponse.json(
    {
      ok: true,
      inquiries,
      storage,
      emailConfigured: emailStatus.configured,
      emailProvider: emailStatus.provider,
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } },
  )
}

export async function PATCH(request: NextRequest) {
  const actor = await getActiveAdminForRequest(request)
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized. Please sign in as admin." }, { status: 401 })
  }
  if (!hasInquiryWriteAccess(actor)) {
    return NextResponse.json(
      { error: "Forbidden. Read-only viewers cannot modify inquiries." },
      { status: 403 },
    )
  }

  try {
    const body = await request.json()
    const parsed = patchSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid inquiry update request." }, { status: 400 })
    }

    const result = await updateContactInquiryStatus(parsed.data.id, parsed.data.status)
    if (!result.found) {
      return NextResponse.json({ error: "Inquiry not found." }, { status: 404 })
    }

    await recordAdminChangeLog({
      actor,
      request,
      action: "update",
      section: "Inquiries",
      summary: `Marked contact inquiry status as "${parsed.data.status}"`,
    })

    return NextResponse.json({
      ok: true,
      inquiries: result.inquiries,
      storage: result.storage,
    })
  } catch {
    return NextResponse.json({ error: "Failed to update inquiry." }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  const actor = await getActiveAdminForRequest(request)
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized. Please sign in as admin." }, { status: 401 })
  }
  if (!hasInquiryWriteAccess(actor)) {
    return NextResponse.json(
      { error: "Forbidden. Read-only viewers cannot delete inquiries." },
      { status: 403 },
    )
  }

  const { searchParams } = new URL(request.url)
  if (searchParams.get("all") === "1") {
    const result = await clearContactInquiries()
    return NextResponse.json({ ok: true, ...result })
  }

  const id = searchParams.get("id")?.trim()
  if (!id) {
    return NextResponse.json({ error: "Inquiry id is required." }, { status: 400 })
  }

  const result = await deleteContactInquiry(id)
  return NextResponse.json({ ok: true, ...result })
}
