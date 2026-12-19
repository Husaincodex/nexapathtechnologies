function getKvConfig() {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "").trim().replace(/\/+$/, "")
  const token = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "").trim()
  return { url, token, enabled: Boolean(url && token) }
}

export function isKvConfigured(): boolean {
  return getKvConfig().enabled
}

export async function kvGetJson<T>(key: string): Promise<T | null> {
  const { url, token, enabled } = getKvConfig()
  if (!enabled) return null

  try {
    const res = await fetch(`${url}/get/${encodeURIComponent(key)}`, {
      cache: "no-store",
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!res.ok) return null
    const body = (await res.json()) as { result?: unknown }
    if (typeof body.result === "string") {
      return JSON.parse(body.result) as T
    }
    if (body.result && typeof body.result === "object") {
      return body.result as T
    }
    return null
  } catch {
    return null
  }
}

export async function kvSetJson(key: string, value: unknown): Promise<boolean> {
  const { url, token, enabled } = getKvConfig()
  if (!enabled) return false

  try {
    const res = await fetch(url, {
      method: "POST",
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(["SET", key, JSON.stringify(value)]),
    })
    return res.ok
  } catch {
    return false
  }
}
