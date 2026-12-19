import { NextResponse } from "next/server"
import { ADMIN_COOKIE_NAME, getAdminSessionCookieOptions } from "@/lib/admin-auth"

export const dynamic = "force-dynamic"

export async function POST() {
  const response = NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } },
  )
  response.cookies.set(ADMIN_COOKIE_NAME, "", getAdminSessionCookieOptions(0))
  return response
}
