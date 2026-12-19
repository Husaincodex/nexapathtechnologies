import { revalidatePath } from "next/cache"
import { type NextRequest, NextResponse } from "next/server"
import {
  getActiveAdminForRequest,
  getPermanentAuditSnapshot,
  recordAdminChangeLog,
} from "@/lib/admin-users-server"
import { cmsDataSchema } from "@/lib/cms-types"
import {
  getCmsPublishConfig,
  publishAuditSnapshotPermanently,
  publishCmsPermanently,
} from "@/lib/cms-server"

export const dynamic = "force-dynamic"

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
  "CDN-Cache-Control": "no-store",
  "Netlify-CDN-Cache-Control": "no-store",
}

export async function GET(request: NextRequest) {
  const actor = await getActiveAdminForRequest(request)
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized. Please sign in as admin." }, { status: 401 })
  }
  if (!actor.permissions.publish) {
    return NextResponse.json(
      { error: "Forbidden. You do not have permission to publish permanently." },
      { status: 403 },
    )
  }

  return NextResponse.json({
    ok: true,
    ...getCmsPublishConfig(),
  })
}

export async function POST(request: NextRequest) {
  const actor = await getActiveAdminForRequest(request)
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized. Please sign in as admin." }, { status: 401 })
  }

  try {
    const body = (await request.json()) as {
      cms?: unknown
      auditOnly?: boolean
      githubToken?: string
      repo?: string
      branch?: string
    }
    const tokenOverride = typeof body?.githubToken === "string" ? body.githubToken : undefined
    const repoOverride = typeof body?.repo === "string" ? body.repo : undefined
    const branchOverride = typeof body?.branch === "string" ? body.branch : undefined

    if (body?.auditOnly) {
      if (!actor.permissions.publish) {
        return NextResponse.json(
          { error: "Forbidden. You do not have permission to save audit history permanently." },
          { status: 403 },
        )
      }

      const snapshot = await getPermanentAuditSnapshot(request)
      const auditResult = await publishAuditSnapshotPermanently(snapshot, {
        githubToken: tokenOverride,
        repo: repoOverride,
        branch: branchOverride,
      })

      if (!auditResult.ok) {
        return NextResponse.json(auditResult, { status: auditResult.status })
      }

      await recordAdminChangeLog({
        actor,
        request,
        action: "publish",
        section: "Site Publish",
        summary:
          auditResult.mode === "github"
            ? `Saved ${snapshot.accessLogs.length} login logs permanently to GitHub`
            : `Confirmed permanent audit retention in ${auditResult.db?.engineLabel || "Database"}`,
        details:
          auditResult.mode === "github"
            ? `${auditResult.repo} (${auditResult.branch})${auditResult.commitSha ? ` · ${auditResult.commitSha.slice(0, 7)}` : ""}`
            : auditResult.db?.engineLabel || "Direct Database",
      })

      return NextResponse.json(auditResult, { headers: NO_STORE_HEADERS })
    }

    if (!actor.permissions.publish) {
      return NextResponse.json(
        { error: "Forbidden. You do not have permission to publish changes permanently to the site." },
        { status: 403 },
      )
    }

    const candidate = body?.cms ?? body
    const parsed = cmsDataSchema.safeParse(candidate)

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 },
      )
    }

    const auditSnapshot = await getPermanentAuditSnapshot(request)
    const result = await publishCmsPermanently(parsed.data, {
      githubToken: tokenOverride,
      repo: repoOverride,
      branch: branchOverride,
      auditSnapshot,
    })

    if (!result.ok) {
      return NextResponse.json(result, { status: result.status })
    }

    await recordAdminChangeLog({
      actor,
      request,
      action: "publish",
      section: "Site Publish",
      summary:
        result.mode === "github"
          ? "Published permanent changes to GitHub repository"
          : `Saved permanent changes directly to ${result.db?.engineLabel || "Database"}`,
      details:
        result.mode === "github"
          ? `${result.repo} (${result.branch})${result.commitSha ? ` · ${result.commitSha.slice(0, 7)}` : ""}`
          : result.db?.engineLabel || "Direct Database",
    })

    try {
      revalidatePath("/", "layout")
    } catch {
      // ignore
    }

    return NextResponse.json(result, { headers: NO_STORE_HEADERS })
  } catch {
    return NextResponse.json(
      { error: "Failed to publish permanent CMS changes." },
      { status: 500, headers: NO_STORE_HEADERS },
    )
  }
}
