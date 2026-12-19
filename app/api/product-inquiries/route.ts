import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { getActiveAdminForRequest, recordAdminChangeLog } from "@/lib/admin-users-server"
import {
  getEffectiveEmailProviderStatus,
  resolveProductInquiryRecipient,
  sendProductInquiryNotification,
} from "@/lib/email"
import {
  createProductInquiryWithGuards,
  deleteProductInquiry,
  extractInquiryClientIp,
  getInquiryNotificationSettings,
  hashInquiryClientIp,
  listProductInquiries,
  ProductInquiryDatabaseError,
  ProductInquiryDuplicateError,
  ProductInquiryRateLimitError,
  saveInquiryNotificationSettings,
  updateProductInquiry,
  updateProductInquiryDeliveryStatus,
} from "@/lib/product-inquiries-server"
import {
  inquiryNotificationSettingsSchema,
  productInquirySubmissionSchema,
  productInquiryUpdateSchema,
} from "@/lib/product-inquiries-types"

export const dynamic = "force-dynamic"

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
  Pragma: "no-cache",
}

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

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 })
    }

    // Honeypot anti-bot field check
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      console.warn("[product-inquiries] Blocked bot submission via honeypot.")
      return NextResponse.json({ error: "Invalid submission detected." }, { status: 400 })
    }

    const parsed = productInquirySubmissionSchema.safeParse(body)
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Please provide a valid name and mobile number."
      return NextResponse.json(
        { error: firstIssue, details: parsed.error.flatten() },
        { status: 400 },
      )
    }

    const clientIp = extractInquiryClientIp(request)
    const ipHash = hashInquiryClientIp(clientIp)

    const { inquiry, storage, duplicate } = await createProductInquiryWithGuards({
      input: parsed.data,
      ipHash,
    })

    // Exact double-click idempotent retry: return existing confirmation without duplicating email or row
    if (duplicate) {
      return NextResponse.json(
        {
          ok: true,
          saved: true,
          duplicate: true,
          referenceId: inquiry.referenceId,
          storage,
          notificationSent: inquiry.notificationSent,
          message: `Thank you for your interest in ${inquiry.product}! Our team will contact you shortly.`,
        },
        { status: 200, headers: NO_STORE_HEADERS },
      )
    }

    // Attempt email notification non-blockingly AFTER DB save succeeded
    let notificationSent = false
    let notificationError: string | undefined
    const deliveryChannels = ["database"]

    try {
      const settings = await getInquiryNotificationSettings()
      if (settings.notificationsEnabled === false) {
        notificationError = "Email alerts disabled in Admin Inquiry Settings."
      } else {
        const emailResult = await sendProductInquiryNotification(
          {
            referenceId: inquiry.referenceId,
            fullName: inquiry.fullName,
            businessName: inquiry.businessName,
            city: inquiry.city,
            mobileNumber: inquiry.mobileNumber,
            product: inquiry.product,
            source: inquiry.source,
            sourcePage: inquiry.sourcePage,
            createdAt: inquiry.createdAt,
          },
          settings.notificationEmail,
        )

        if (emailResult.success) {
          notificationSent = true
          if (emailResult.provider) {
            deliveryChannels.push(emailResult.provider)
          }
        } else {
          notificationError = emailResult.notConfigured
            ? "Email SMTP/API not configured on server (saved safely in Admin Website Inquiries)."
            : emailResult.error || "Email notification failed."
          if (!emailResult.notConfigured) {
            console.error(
              `[product-inquiries] Notification failed for ${inquiry.referenceId}:`,
              notificationError,
            )
          }
        }
      }
    } catch (emailErr) {
      notificationError =
        emailErr instanceof Error ? emailErr.message : "Unexpected email notification error."
      console.error(
        `[product-inquiries] Email dispatch threw for ${inquiry.referenceId}:`,
        notificationError,
      )
    }

    await updateProductInquiryDeliveryStatus(inquiry.id, {
      notificationSent,
      notificationError,
      deliveryChannels,
    })

    return NextResponse.json(
      {
        ok: true,
        saved: true,
        duplicate: false,
        referenceId: inquiry.referenceId,
        storage,
        notificationSent,
        message: `Thank you for your interest in ${inquiry.product}! Our team will contact you shortly.`,
      },
      { status: 200, headers: NO_STORE_HEADERS },
    )
  } catch (error) {
    if (error instanceof ProductInquiryRateLimitError) {
      return NextResponse.json(
        { error: error.message },
        { status: 429, headers: { "Retry-After": "600", ...NO_STORE_HEADERS } },
      )
    }
    if (error instanceof ProductInquiryDuplicateError) {
      return NextResponse.json(
        {
          error: error.message,
          duplicate: true,
          referenceId: error.existingReferenceId,
        },
        { status: 409, headers: NO_STORE_HEADERS },
      )
    }
    if (error instanceof ProductInquiryDatabaseError) {
      return NextResponse.json(
        { saved: false, error: error.message },
        { status: 500, headers: NO_STORE_HEADERS },
      )
    }
    console.error("[product-inquiries] Unexpected POST failure:", error)
    return NextResponse.json(
      { saved: false, error: "Unable to save your inquiry right now. Please try again." },
      { status: 500, headers: NO_STORE_HEADERS },
    )
  }
}

export async function GET(request: NextRequest) {
  const actor = await getActiveAdminForRequest(request)
  if (!actor) {
    return NextResponse.json(
      { error: "Unauthorized. Please sign in as admin." },
      { status: 401, headers: NO_STORE_HEADERS },
    )
  }

  try {
    const [{ inquiries, storage }, settings, emailStatus] = await Promise.all([
      listProductInquiries(),
      getInquiryNotificationSettings(),
      getEffectiveEmailProviderStatus(),
    ])
    return NextResponse.json(
      {
        ok: true,
        inquiries,
        storage,
        settings,
        defaultEnvRecipient: emailStatus.defaultRecipient || resolveProductInquiryRecipient(),
        emailConfigured: emailStatus.configured,
        emailProvider: emailStatus.provider,
      },
      { headers: NO_STORE_HEADERS },
    )
  } catch (error) {
    console.error("[product-inquiries] Admin GET failed:", error)
    return NextResponse.json(
      { error: "Failed to load website inquiries from database." },
      { status: 500, headers: NO_STORE_HEADERS },
    )
  }
}

export async function PATCH(request: NextRequest) {
  const actor = await getActiveAdminForRequest(request)
  if (!actor) {
    return NextResponse.json(
      { error: "Unauthorized. Please sign in as admin." },
      { status: 401, headers: NO_STORE_HEADERS },
    )
  }
  if (!hasInquiryWriteAccess(actor)) {
    return NextResponse.json(
      { error: "Forbidden. You do not have permission to manage inquiries." },
      { status: 403, headers: NO_STORE_HEADERS },
    )
  }

  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 })
    }

    if (body.action === "update-settings") {
      const parsedSettings = inquiryNotificationSettingsSchema.safeParse({
        notificationEmail: body.notificationEmail ?? "",
        notificationsEnabled: body.notificationsEnabled ?? true,
      })
      if (!parsedSettings.success) {
        return NextResponse.json(
          { error: parsedSettings.error.issues[0]?.message || "Invalid notification settings." },
          { status: 400 },
        )
      }

      const savedSettings = await saveInquiryNotificationSettings(parsedSettings.data)
      const emailStatus = await getEffectiveEmailProviderStatus()
      await recordAdminChangeLog({
        actor,
        request,
        action: "update",
        section: "Inquiries",
        summary: `Updated Website Inquiry email alerts (${savedSettings.notificationsEnabled ? "Enabled" : "Paused"}${savedSettings.notificationEmail ? ` -> ${savedSettings.notificationEmail}` : ""})`,
      })

      return NextResponse.json(
        {
          ok: true,
          settings: savedSettings,
          defaultEnvRecipient: emailStatus.defaultRecipient || resolveProductInquiryRecipient(),
          emailConfigured: emailStatus.configured,
          emailProvider: emailStatus.provider,
        },
        { headers: NO_STORE_HEADERS },
      )
    }

    const parsedUpdate = productInquiryUpdateSchema.safeParse(body)
    if (!parsedUpdate.success) {
      return NextResponse.json(
        { error: parsedUpdate.error.issues[0]?.message || "Invalid inquiry update request." },
        { status: 400 },
      )
    }

    const result = await updateProductInquiry(parsedUpdate.data)
    if (!result.found) {
      return NextResponse.json({ error: "Inquiry not found." }, { status: 404 })
    }

    await recordAdminChangeLog({
      actor,
      request,
      action: "update",
      section: "Inquiries",
      summary: `Updated Website Inquiry ${result.updated?.referenceId || parsedUpdate.data.id} (${result.updated?.fullName || "Lead"} -> ${result.updated?.status || "Updated"})`,
    })

    return NextResponse.json(
      {
        ok: true,
        inquiries: result.inquiries,
        storage: result.storage,
        updated: result.updated,
      },
      { headers: NO_STORE_HEADERS },
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message || "Invalid input." }, { status: 400 })
    }
    console.error("[product-inquiries] Admin PATCH failed:", error)
    return NextResponse.json(
      { error: "Failed to update website inquiry." },
      { status: 500, headers: NO_STORE_HEADERS },
    )
  }
}

export async function DELETE(request: NextRequest) {
  const actor = await getActiveAdminForRequest(request)
  if (!actor) {
    return NextResponse.json(
      { error: "Unauthorized. Please sign in as admin." },
      { status: 401, headers: NO_STORE_HEADERS },
    )
  }
  if (!hasInquiryWriteAccess(actor)) {
    return NextResponse.json(
      { error: "Forbidden. You do not have permission to delete inquiries." },
      { status: 403, headers: NO_STORE_HEADERS },
    )
  }

  const { searchParams } = new URL(request.url)
  const id = searchParams.get("id")?.trim()
  if (!id) {
    return NextResponse.json({ error: "Inquiry id is required." }, { status: 400 })
  }

  try {
    const result = await deleteProductInquiry(id)
    await recordAdminChangeLog({
      actor,
      request,
      action: "delete",
      section: "Inquiries",
      summary: `Deleted Website Inquiry (${id})`,
    })
    return NextResponse.json(
      { ok: true, inquiries: result.inquiries, storage: result.storage },
      { headers: NO_STORE_HEADERS },
    )
  } catch (error) {
    console.error("[product-inquiries] Admin DELETE failed:", error)
    return NextResponse.json(
      { error: "Failed to delete website inquiry." },
      { status: 500, headers: NO_STORE_HEADERS },
    )
  }
}
