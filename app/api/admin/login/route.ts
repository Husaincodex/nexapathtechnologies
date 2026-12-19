import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import {
  ADMIN_COOKIE_NAME,
  ADMIN_SESSION_TTL_SECONDS,
  createAdminSessionToken,
  getAdminSessionCookieOptions,
} from "@/lib/admin-auth"
import { attachAuditSyncCookie, attachUsersSyncCookie, authenticateAdminLogin } from "@/lib/admin-users-server"

export const dynamic = "force-dynamic"

const loginSchema = z.object({
  id: z.string().min(1),
  password: z.string().min(1),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, password } = loginSchema.parse(body)

    const auth = await authenticateAdminLogin(id, password, request)
    if (!auth.ok) {
      const errRes = NextResponse.json({ error: auth.error }, { status: auth.status })
      if (auth.syncStore) {
        attachAuditSyncCookie(errRes, auth.syncStore)
      }
      return errRes
    }

    const token = createAdminSessionToken(auth.user.id)
    const response = NextResponse.json({
      ok: true,
      id: auth.user.id,
      user: auth.user,
      expiresInSeconds: ADMIN_SESSION_TTL_SECONDS,
    })
    response.cookies.set(ADMIN_COOKIE_NAME, token, getAdminSessionCookieOptions())
    attachUsersSyncCookie(response, auth.syncStore)
    return response
  } catch {
    return NextResponse.json({ error: "Please enter both User Name and Password" }, { status: 400 })
  }
}
