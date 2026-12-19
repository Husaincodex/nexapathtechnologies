import { z } from "zod"

export const COUNTRY_FLAG_CODES = [
  "kw",
  "in",
  "ae",
  "sa",
  "qa",
  "bh",
  "om",
  "gb",
  "us",
  "ca",
  "sg",
  "de",
  "fr",
  "nl",
  "au",
  "jp",
  "custom",
] as const

export type CountryFlagCode = (typeof COUNTRY_FLAG_CODES)[number]

export type WorldClockItem = {
  id: string
  country: string
  city: string
  flagCode: CountryFlagCode
  customFlagUrl?: string
  timezone: string
  tzCode: string
  utcOffset: string
  enabled: boolean
}

export const worldClockSchema = z.object({
  id: z.string().min(1, "Clock ID is required"),
  country: z.string().min(1, "Country name is required").max(80),
  city: z.string().min(1, "City name is required").max(80),
  flagCode: z.enum(COUNTRY_FLAG_CODES).default("custom"),
  customFlagUrl: z.string().max(400000).optional(),
  timezone: z.string().min(1, "Timezone is required").max(100),
  tzCode: z.string().max(24).optional().default(""),
  utcOffset: z.string().max(32).optional().default(""),
  enabled: z.boolean().default(true),
})

export const COUNTRY_FLAG_OPTIONS: Array<{
  code: CountryFlagCode
  label: string
}> = [
  { code: "kw", label: "Kuwait" },
  { code: "in", label: "India" },
  { code: "ae", label: "UAE" },
  { code: "sa", label: "Saudi" },
  { code: "qa", label: "Qatar" },
  { code: "bh", label: "Bahrain" },
  { code: "om", label: "Oman" },
  { code: "gb", label: "UK" },
  { code: "us", label: "USA" },
  { code: "ca", label: "Canada" },
  { code: "sg", label: "Singapore" },
  { code: "de", label: "Germany" },
  { code: "fr", label: "France" },
  { code: "nl", label: "Netherlands" },
  { code: "au", label: "Australia" },
  { code: "jp", label: "Japan" },
  { code: "custom", label: "Custom" },
]

export type WorldClockPreset = {
  country: string
  city: string
  flagCode: CountryFlagCode
  timezone: string
  tzCode: string
  utcOffset: string
}

export const WORLD_CLOCK_PRESETS: WorldClockPreset[] = [
  { country: "Kuwait", city: "Kuwait City", flagCode: "kw", timezone: "Asia/Kuwait", tzCode: "AST", utcOffset: "UTC+3" },
  { country: "India", city: "Ahmedabad", flagCode: "in", timezone: "Asia/Kolkata", tzCode: "IST", utcOffset: "UTC+5:30" },
  { country: "UAE", city: "Dubai", flagCode: "ae", timezone: "Asia/Dubai", tzCode: "GST", utcOffset: "UTC+4" },
  { country: "Saudi Arabia", city: "Riyadh", flagCode: "sa", timezone: "Asia/Riyadh", tzCode: "AST", utcOffset: "UTC+3" },
  { country: "Qatar", city: "Doha", flagCode: "qa", timezone: "Asia/Qatar", tzCode: "AST", utcOffset: "UTC+3" },
  { country: "Bahrain", city: "Manama", flagCode: "bh", timezone: "Asia/Bahrain", tzCode: "AST", utcOffset: "UTC+3" },
  { country: "Oman", city: "Muscat", flagCode: "om", timezone: "Asia/Muscat", tzCode: "GST", utcOffset: "UTC+4" },
  { country: "United Kingdom", city: "London", flagCode: "gb", timezone: "Europe/London", tzCode: "GMT/BST", utcOffset: "UTC+0" },
  { country: "United States", city: "New York", flagCode: "us", timezone: "America/New_York", tzCode: "EST/EDT", utcOffset: "UTC-5" },
  { country: "United States", city: "Los Angeles", flagCode: "us", timezone: "America/Los_Angeles", tzCode: "PST/PDT", utcOffset: "UTC-8" },
  { country: "Canada", city: "Toronto", flagCode: "ca", timezone: "America/Toronto", tzCode: "EST/EDT", utcOffset: "UTC-5" },
  { country: "Singapore", city: "Singapore", flagCode: "sg", timezone: "Asia/Singapore", tzCode: "SGT", utcOffset: "UTC+8" },
  { country: "Germany", city: "Berlin", flagCode: "de", timezone: "Europe/Berlin", tzCode: "CET/CEST", utcOffset: "UTC+1" },
  { country: "France", city: "Paris", flagCode: "fr", timezone: "Europe/Paris", tzCode: "CET/CEST", utcOffset: "UTC+1" },
  { country: "Netherlands", city: "Amsterdam", flagCode: "nl", timezone: "Europe/Amsterdam", tzCode: "CET/CEST", utcOffset: "UTC+1" },
  { country: "Australia", city: "Sydney", flagCode: "au", timezone: "Australia/Sydney", tzCode: "AEST", utcOffset: "UTC+10" },
  { country: "Japan", city: "Tokyo", flagCode: "jp", timezone: "Asia/Tokyo", tzCode: "JST", utcOffset: "UTC+9" },
]

export const defaultWorldClocks: WorldClockItem[] = [
  {
    id: "clock-kuwait",
    country: "Kuwait",
    city: "Kuwait City",
    flagCode: "kw",
    timezone: "Asia/Kuwait",
    tzCode: "AST",
    utcOffset: "UTC+3",
    enabled: true,
  },
  {
    id: "clock-india",
    country: "India",
    city: "Ahmedabad",
    flagCode: "in",
    timezone: "Asia/Kolkata",
    tzCode: "IST",
    utcOffset: "UTC+5:30",
    enabled: true,
  },
]

export function isValidIanaTimeZone(timeZone: string): boolean {
  const clean = timeZone.trim()
  if (!clean) return false
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: clean })
    return true
  } catch {
    return false
  }
}

export function getUtcOffsetDisplay(timeZone: string, date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "shortOffset",
    }).formatToParts(date)
    const tzPart = parts.find((p) => p.type === "timeZoneName")?.value || ""
    if (!tzPart) return "UTC"
    if (tzPart === "GMT" || tzPart === "UTC") return "UTC+0"
    return tzPart.replace(/^GMT/i, "UTC")
  } catch {
    return "UTC"
  }
}

export type ZonedClockSnapshot = {
  hour24: number
  minute: number
  second: number
  timeMain: string
  dayPeriod: string
  dateLabel: string
  isDaytime: boolean
  liveUtcOffset: string
}

export function getZonedClockSnapshot(now: Date, timeZone: string): ZonedClockSnapshot {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour12: false,
      year: "numeric",
      month: "short",
      day: "numeric",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).formatToParts(now)

    const map = new Map<string, string>()
    for (const part of parts) {
      if (part.type !== "literal") map.set(part.type, part.value)
    }

    const hour24 = (Number(map.get("hour") ?? "0") || 0) % 24
    const minute = Number(map.get("minute") ?? "0") || 0
    const second = Number(map.get("second") ?? "0") || 0
    const weekday = map.get("weekday") || ""
    const month = map.get("month") || ""
    const day = map.get("day") || ""

    const hour12Num = hour24 % 12 === 0 ? 12 : hour24 % 12
    const pad = (n: number) => String(n).padStart(2, "0")

    return {
      hour24,
      minute,
      second,
      timeMain: `${pad(hour12Num)}:${pad(minute)}:${pad(second)}`,
      dayPeriod: hour24 >= 12 ? "PM" : "AM",
      dateLabel: [weekday, `${day} ${month}`.trim()].filter(Boolean).join(", "),
      isDaytime: hour24 >= 6 && hour24 < 18,
      liveUtcOffset: getUtcOffsetDisplay(timeZone, now),
    }
  } catch {
    return {
      hour24: 12,
      minute: 0,
      second: 0,
      timeMain: "--:--:--",
      dayPeriod: "--",
      dateLabel: "Invalid Timezone",
      isDaytime: true,
      liveUtcOffset: "UTC",
    }
  }
}

export function sanitizeCustomFlagUrl(raw?: string): string | undefined {
  const val = (raw || "").trim()
  if (!val) return undefined
  if (/^data:image\/[a-z0-9.+-]+;base64,/i.test(val)) return val
  if (/^https?:\/\//i.test(val) || val.startsWith("/")) return val
  return undefined
}
