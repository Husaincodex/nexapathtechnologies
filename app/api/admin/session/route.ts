import { type NextRequest, NextResponse } from "next/server"
import {
  ADMIN_COOKIE_NAME,
  ADMIN_SESSION_TTL_SECONDS,
  createAdminSessionToken,
  getAdminSessionCookieOptions,
} from "@/lib/admin-auth"
import { getActiveAdminForRequest } from "@/lib/admin-users-server"

export const dynamic = "force-dynamic"

const NO_STORE_HEADERS = { "Cache-Control": "no-store, no-cache, must-revalidate" }

function clearSessionCookie(response: NextResponse) {
  response.cookies.set(ADMIN_COOKIE_NAME, "", getAdminSessionCookieOptions(0))
}

export async function GET(request: NextRequest) {
  const user = await getActiveAdminForRequest(request)
  if (!user) {
    const response = NextResponse.json({ authenticated: false }, { headers: NO_STORE_HEADERS })
    if (request.cookies.has(ADMIN_COOKIE_NAME)) {
      clearSessionCookie(response)
    }
    return response
  }
  const token = createAdminSessionToken(user.id)
  const response = NextResponse.json(
    {
      authenticated: true,
      id: user.id,
      user,
      expiresInSeconds: ADMIN_SESSION_TTL_SECONDS,
    },
    { headers: NO_STORE_HEADERS },
  )
  response.cookies.set(ADMIN_COOKIE_NAME, token, getAdminSessionCookieOptions())
  return response
}

export async function POST(request: NextRequest) {
  const user = await getActiveAdminForRequest(request)
  if (!user) {
    const response = NextResponse.json(
      { authenticated: false, error: "Session expired. Please sign in again." },
      { status: 401, headers: NO_STORE_HEADERS },
    )
    if (request.cookies.has(ADMIN_COOKIE_NAME)) {
      clearSessionCookie(response)
    }
    return response
  }

  const token = createAdminSessionToken(user.id)
  const response = NextResponse.json(
    {
      authenticated: true,
      id: user.id,
      expiresInSeconds: ADMIN_SESSION_TTL_SECONDS,
    },
    { headers: NO_STORE_HEADERS },
  )
  response.cookies.set(ADMIN_COOKIE_NAME, token, getAdminSessionCookieOptions())
  return response
}
