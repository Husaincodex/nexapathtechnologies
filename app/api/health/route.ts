import { NextResponse } from "next/server"
import { getCmsData, getCmsPublishConfig } from "@/lib/cms-server"

export const dynamic = "force-dynamic"

export async function GET() {
  const startedAt = Date.now()
  try {
    const [cms, publishConfig] = await Promise.all([getCmsData(), Promise.resolve(getCmsPublishConfig())])
    const latencyMs = Math.max(1, Date.now() - startedAt)

    return NextResponse.json(
      {
        ok: true,
        mode: cms.systemStatus.mode,
        label: cms.systemStatus.label,
        showOnSite: cms.systemStatus.showOnSite,
        aiChatOnline: cms.aiChat.enabled,
        projectsCount: cms.projects.length,
        jobsCount: cms.jobs.length,
        socialLinksCount: cms.socialLinks.filter((s) => s.enabled).length,
        kvConfigured: publishConfig.kvConfigured,
        sqlConfigured: publishConfig.sqlConfigured,
        db: publishConfig.db,
        latencyMs,
        timestamp: new Date().toISOString(),
      },
      {
        headers: { "Cache-Control": "no-store, max-age=0" },
      },
    )
  } catch {
    return NextResponse.json(
      {
        ok: false,
        mode: "degraded",
        label: "Service Check Failed",
        showOnSite: true,
        latencyMs: Math.max(1, Date.now() - startedAt),
        timestamp: new Date().toISOString(),
      },
      { status: 500, headers: { "Cache-Control": "no-store, max-age=0" } },
    )
  }
}
