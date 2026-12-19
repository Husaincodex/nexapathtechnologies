import { revalidatePath } from "next/cache"
import { type NextRequest, NextResponse } from "next/server"
import {
  getActiveAdminForRequest,
  recordAdminChangeLog,
  recordCmsChangeDiffs,
} from "@/lib/admin-users-server"
import { cmsDataSchema } from "@/lib/cms-types"
import { getCmsData, getCmsDataWithMeta, getDefaultCmsData, saveCmsData } from "@/lib/cms-server"

export const dynamic = "force-dynamic"

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
  "CDN-Cache-Control": "no-store",
  "Netlify-CDN-Cache-Control": "no-store",
  Pragma: "no-cache",
}

function revalidatePublicSitePaths() {
  for (const p of ["/", "/portfolio", "/about", "/services", "/careers", "/contact", "/admin"]) {
    try {
      revalidatePath(p)
    } catch {
      // ignore if invoked outside request lifecycle
    }
  }
  try {
    revalidatePath("/", "layout")
  } catch {
    // ignore
  }
}

export async function GET() {
  const { data, storage, updatedAt } = await getCmsDataWithMeta()
  return NextResponse.json(data, {
    headers: {
      ...NO_STORE_HEADERS,
      "X-Nexapath-Cms-Storage": storage,
      "X-Nexapath-Cms-UpdatedAt": String(updatedAt || 0),
    },
  })
}

export async function PUT(request: NextRequest) {
  const actor = await getActiveAdminForRequest(request)
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized. Please sign in as admin." }, { status: 401 })
  }

  try {
    const body = await request.json()
    const parsed = cmsDataSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 },
      )
    }

    const current = await getCmsData()
    const next = parsed.data

    if (JSON.stringify(next.projects) !== JSON.stringify(current.projects) && !actor.permissions.projects) {
      return NextResponse.json({ error: "Forbidden. You do not have permission to edit Projects." }, { status: 403 })
    }
    if (JSON.stringify(next.jobs) !== JSON.stringify(current.jobs) && !actor.permissions.jobs) {
      return NextResponse.json(
        { error: "Forbidden. You do not have permission to edit Jobs / Careers." },
        { status: 403 },
      )
    }
    if (JSON.stringify(next.teamMembers) !== JSON.stringify(current.teamMembers) && !actor.permissions.team) {
      return NextResponse.json(
        { error: "Forbidden. You do not have permission to edit About Us Team." },
        { status: 403 },
      )
    }
    if (
      JSON.stringify(next.testimonials) !== JSON.stringify(current.testimonials) &&
      !actor.permissions.testimonials
    ) {
      return NextResponse.json(
        { error: "Forbidden. You do not have permission to edit Testimonials." },
        { status: 403 },
      )
    }
    if (JSON.stringify(next.aiChat) !== JSON.stringify(current.aiChat) && !actor.permissions.aiChat) {
      return NextResponse.json(
        { error: "Forbidden. You do not have permission to manage AI Chat settings." },
        { status: 403 },
      )
    }
    if (
      JSON.stringify(next.systemStatus) !== JSON.stringify(current.systemStatus) &&
      !actor.permissions.publish &&
      !actor.permissions.aiChat
    ) {
      return NextResponse.json(
        { error: "Forbidden. You do not have permission to change Live System Status." },
        { status: 403 },
      )
    }
    if (
      JSON.stringify(next.socialLinks) !== JSON.stringify(current.socialLinks) &&
      !actor.permissions.socialLinks &&
      !actor.permissions.publish
    ) {
      return NextResponse.json(
        { error: "Forbidden. You do not have permission to edit Social Media links." },
        { status: 403 },
      )
    }
    if (
      JSON.stringify(next.worldClocks) !== JSON.stringify(current.worldClocks) &&
      !actor.permissions.socialLinks &&
      !actor.permissions.publish
    ) {
      return NextResponse.json(
        { error: "Forbidden. You do not have permission to edit Footer World Clocks." },
        { status: 403 },
      )
    }
    if (
      JSON.stringify(next.ctaContact) !== JSON.stringify(current.ctaContact) &&
      !actor.permissions.socialLinks &&
      !actor.permissions.publish &&
      !actor.permissions.aiChat
    ) {
      return NextResponse.json(
        { error: "Forbidden. You do not have permission to edit CTA & Contact settings." },
        { status: 403 },
      )
    }
    if (
      JSON.stringify(next.siteSections) !== JSON.stringify(current.siteSections) &&
      !actor.permissions.publish &&
      !actor.permissions.projects &&
      !actor.permissions.socialLinks &&
      !actor.permissions.aiChat
    ) {
      return NextResponse.json(
        { error: "Forbidden. You do not have permission to edit Site Sections." },
        { status: 403 },
      )
    }

    const result = await saveCmsData(next)
    revalidatePublicSitePaths()
    await recordCmsChangeDiffs(actor, request, current, next)
    return NextResponse.json(
      { ok: true, data: next, storage: result.storage, updatedAt: result.updatedAt, db: result.db },
      { headers: NO_STORE_HEADERS },
    )
  } catch {
    return NextResponse.json({ error: "Failed to save CMS data" }, { status: 500, headers: NO_STORE_HEADERS })
  }
}

export async function DELETE(request: NextRequest) {
  const actor = await getActiveAdminForRequest(request)
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized. Please sign in as admin." }, { status: 401 })
  }
  if (!actor.permissions.publish) {
    return NextResponse.json(
      { error: "Forbidden. You do not have permission to reset default content." },
      { status: 403 },
    )
  }

  const defaults = getDefaultCmsData()
  const result = await saveCmsData(defaults)
  revalidatePublicSitePaths()
  await recordAdminChangeLog({
    actor,
    request,
    action: "reset",
    section: "Site Publish",
    summary: "Reset Projects, Jobs, Team Members, Social Media, and Testimonials to default values",
  })
  return NextResponse.json(
    { ok: true, data: defaults, storage: result.storage, updatedAt: result.updatedAt, db: result.db },
    { headers: NO_STORE_HEADERS },
  )
}
