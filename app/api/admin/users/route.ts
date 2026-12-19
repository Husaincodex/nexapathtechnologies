import { type NextRequest, NextResponse } from "next/server"
import { getActiveAdminForRequest, listAdminUsersAndLogs } from "@/lib/admin-users-server"

export const dynamic = "force-dynamic"

const NO_STORE_HEADERS = { "Cache-Control": "no-store, no-cache, must-revalidate" }

const USERS_MANAGEMENT_DISABLED_MSG =
  "User & Access management has been removed. Only primary Admin login and permanent login history are active."

export async function GET(request: NextRequest) {
  const actor = await getActiveAdminForRequest(request)
  if (!actor) {
    return NextResponse.json(
      { error: "Unauthorized. Please sign in with the primary Admin login." },
      { status: 401, headers: NO_STORE_HEADERS },
    )
  }

  const result = await listAdminUsersAndLogs(request)
  return NextResponse.json(
    {
      ok: true,
      users: result.users.filter((u) => u.isRoot),
      accessLogs: result.accessLogs,
      changeLogs: result.changeLogs,
      storage: result.storage,
    },
    { headers: NO_STORE_HEADERS },
  )
}

export async function POST(request: NextRequest) {
  const actor = await getActiveAdminForRequest(request)
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE_HEADERS })
  }
  return NextResponse.json({ error: USERS_MANAGEMENT_DISABLED_MSG }, { status: 403, headers: NO_STORE_HEADERS })
}

export async function PUT(request: NextRequest) {
  const actor = await getActiveAdminForRequest(request)
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE_HEADERS })
  }
  return NextResponse.json({ error: USERS_MANAGEMENT_DISABLED_MSG }, { status: 403, headers: NO_STORE_HEADERS })
}

export async function DELETE(request: NextRequest) {
  const actor = await getActiveAdminForRequest(request)
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE_HEADERS })
  }
  const { searchParams } = new URL(request.url)
  if (searchParams.get("logs") === "1" || searchParams.get("changeLogs") === "1") {
    return NextResponse.json(
      { error: "Login history and admin audit logs are permanently protected and cannot be deleted." },
      { status: 403, headers: NO_STORE_HEADERS },
    )
  }
  return NextResponse.json({ error: USERS_MANAGEMENT_DISABLED_MSG }, { status: 403, headers: NO_STORE_HEADERS })
}
