"use client"

import { useEffect, useState, type FormEvent } from "react"
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  RotateCcw,
  Save,
  Send,
  Server,
  ShieldCheck,
  Sparkles,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  SMTP_PROVIDER_PRESETS,
  type PublicSmtpConfig,
  type SmtpSecureMode,
} from "@/lib/smtp-config-types"
import { cn } from "@/lib/utils"

type EmailStatusUpdate = {
  configured: boolean
  provider: string | null
  smtpSource?: "admin" | "env" | null
}

type AdminSmtpPanelProps = {
  config: PublicSmtpConfig | null
  loading: boolean
  canManage: boolean
  onConfigUpdated: (nextConfig: PublicSmtpConfig, emailStatus?: EmailStatusUpdate) => void
  onReload?: () => Promise<void>
}

export function AdminSmtpPanel({
  config,
  loading,
  canManage,
  onConfigUpdated,
  onReload,
}: AdminSmtpPanelProps) {
  const [enabled, setEnabled] = useState(true)
  const [host, setHost] = useState("smtp.gmail.com")
  const [port, setPort] = useState("465")
  const [secureMode, setSecureMode] = useState<SmtpSecureMode>("auto")
  const [user, setUser] = useState("")
  const [pass, setPass] = useState("")
  const [showPass, setShowPass] = useState(false)
  const [fromName, setFromName] = useState("Nexapath Technologies")
  const [fromEmail, setFromEmail] = useState("")
  const [defaultRecipient, setDefaultRecipient] = useState("")

  const [selectedPresetHint, setSelectedPresetHint] = useState<string>(
    SMTP_PROVIDER_PRESETS[0].hint,
  )

  const [saving, setSaving] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [saveFeedback, setSaveFeedback] = useState<{
    type: "success" | "error"
    message: string
  } | null>(null)

  const [testToEmail, setTestToEmail] = useState("")
  const [testing, setTesting] = useState(false)
  const [testFeedback, setTestFeedback] = useState<{
    type: "success" | "error"
    message: string
  } | null>(null)

  useEffect(() => {
    if (!config) return
    setEnabled(config.updatedAt ? config.enabled : true)
    setHost(config.host || "smtp.gmail.com")
    setPort(String(config.port || 465))
    setSecureMode(config.secureMode || "auto")
    setUser(config.user || "")
    setPass("")
    setFromName(config.fromName || "Nexapath Technologies")
    setFromEmail(config.fromEmail || config.user || "")
    setDefaultRecipient(config.defaultRecipient || "")

    const matchedPreset = SMTP_PROVIDER_PRESETS.find(
      (p) => p.host.toLowerCase() === (config.host || "").toLowerCase(),
    )
    setSelectedPresetHint(matchedPreset?.hint || "")

    setTestToEmail((prev) => {
      if (prev.trim()) return prev
      const firstDefault = (config.defaultRecipient || "")
        .split(",")
        .map((e) => e.trim())
        .filter(Boolean)[0]
      return firstDefault || config.user || "mufaddaldhansurawala@gmail.com"
    })
  }, [config])

  const activePresetId =
    SMTP_PROVIDER_PRESETS.find((p) => p.host.toLowerCase() === host.trim().toLowerCase())?.id ||
    "custom"

  const applyPreset = (presetId: string) => {
    const preset = SMTP_PROVIDER_PRESETS.find((p) => p.id === presetId)
    if (!preset) {
      setSelectedPresetHint("Enter your mail provider SMTP host, port, and TLS settings.")
      return
    }
    setHost(preset.host)
    setPort(String(preset.port))
    setSecureMode(preset.secureMode)
    setSelectedPresetHint(preset.hint)
    setSaveFeedback(null)
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    if (!canManage) return

    setSaving(true)
    setSaveFeedback(null)
    setConfirmReset(false)

    try {
      const res = await fetch("/api/admin/smtp", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled,
          host: host.trim(),
          port: Number(port) || 465,
          secureMode,
          user: user.trim(),
          pass,
          fromName: fromName.trim() || "Nexapath Technologies",
          fromEmail: fromEmail.trim(),
          defaultRecipient: defaultRecipient.trim(),
        }),
      })
      const payload = (await res.json()) as {
        ok?: boolean
        config?: PublicSmtpConfig
        emailStatus?: EmailStatusUpdate
        error?: string
      }

      if (!res.ok || !payload.ok || !payload.config) {
        setSaveFeedback({
          type: "error",
          message: payload.error || "Unable to save SMTP configuration.",
        })
        return
      }

      setPass("")
      onConfigUpdated(payload.config, payload.emailStatus)
      setSaveFeedback({
        type: "success",
        message: payload.config.enabled
          ? "SMTP configuration encrypted & saved. Outgoing emails now use these settings."
          : "Admin SMTP settings saved (disabled — server environment variables will be used if configured).",
      })
    } catch {
      setSaveFeedback({
        type: "error",
        message: "Network error while saving SMTP settings.",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleResetToEnv = async () => {
    if (!canManage) return
    setResetting(true)
    setSaveFeedback(null)
    try {
      const res = await fetch("/api/admin/smtp", { method: "DELETE" })
      const payload = (await res.json()) as {
        ok?: boolean
        config?: PublicSmtpConfig
        emailStatus?: EmailStatusUpdate
        error?: string
      }
      if (!res.ok || !payload.ok || !payload.config) {
        setSaveFeedback({
          type: "error",
          message: payload.error || "Failed to clear custom SMTP configuration.",
        })
        return
      }
      setPass("")
      setConfirmReset(false)
      onConfigUpdated(payload.config, payload.emailStatus)
      setSaveFeedback({
        type: "success",
        message: payload.config.envConfigured
          ? "Custom Admin SMTP cleared. Reverted to server environment SMTP credentials."
          : "Custom Admin SMTP configuration cleared.",
      })
    } catch {
      setSaveFeedback({
        type: "error",
        message: "Network error while resetting SMTP configuration.",
      })
    } finally {
      setResetting(false)
    }
  }

  const handleSendTest = async (e: FormEvent) => {
    e.preventDefault()
    if (!canManage) return

    setTesting(true)
    setTestFeedback(null)
    try {
      const res = await fetch("/api/admin/smtp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: testToEmail.trim(),
          override: {
            host: host.trim(),
            port: Number(port) || undefined,
            secureMode,
            user: user.trim(),
            ...(pass.trim() ? { pass } : {}),
            ...(fromEmail.trim() ? { fromEmail: fromEmail.trim() } : {}),
            ...(fromName.trim() ? { fromName: fromName.trim() } : {}),
          },
        }),
      })
      const payload = (await res.json()) as {
        ok?: boolean
        source?: string
        message?: string
        error?: string
      }

      if (!res.ok || !payload.ok) {
        setTestFeedback({
          type: "error",
          message: payload.error || "SMTP verification failed. Double-check host, port, and App Password.",
        })
        return
      }

      setTestFeedback({
        type: "success",
        message:
          payload.message ||
          `SMTP verified & test message delivered to ${testToEmail.trim()}.`,
      })
    } catch {
      setTestFeedback({
        type: "error",
        message: "Network error while sending SMTP test email.",
      })
    } finally {
      setTesting(false)
    }
  }

  const activeSource = config?.activeSource || "none"
  const formattedUpdated = config?.updatedAt
    ? new Date(config.updatedAt).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : null

  return (
    <div className="space-y-6">
      {/* Live Mail Delivery Status Banner */}
      <Card className="bg-white dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
        <CardContent className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={cn(
                "w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border",
                activeSource === "admin"
                  ? "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-700/50 text-emerald-700 dark:text-emerald-300"
                  : activeSource === "env"
                    ? "bg-teal-50 dark:bg-teal-950/60 border-teal-200 dark:border-teal-700/50 text-teal-700 dark:text-teal-300"
                    : "bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-700/50 text-amber-700 dark:text-amber-300",
              )}
            >
              <Mail className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  SMTP &amp; Email Delivery
                </h2>
                {activeSource === "admin" && (
                  <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    Active · Admin SMTP
                  </Badge>
                )}
                {activeSource === "env" && (
                  <Badge className="bg-teal-100 text-teal-800 dark:bg-teal-950/80 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
                    Active · Server Env Fallback
                  </Badge>
                )}
                {activeSource === "none" && (
                  <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                    Setup Required
                  </Badge>
                )}
                {config?.hasPassword && (
                  <Badge
                    variant="outline"
                    className="gap-1 text-[11px] border-teal-300 dark:border-teal-700 text-teal-700 dark:text-teal-300"
                  >
                    <Lock className="w-3 h-3" />
                    Password Encrypted (AES-256)
                  </Badge>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Configure outgoing SMTP credentials used for Contact Messages, Quote Requests, Job Applications, and Product Inquiry lead alerts.
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                {config?.envConfigured && (
                  <span>
                    Server Env Fallback:{" "}
                    <code className="font-mono text-slate-700 dark:text-slate-200">
                      {config.envUser} @ {config.envHost}:{config.envPort}
                    </code>
                  </span>
                )}
                {formattedUpdated && <span>Last saved: {formattedUpdated}</span>}
              </div>
            </div>
          </div>

          {onReload && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={loading}
              onClick={() => void onReload()}
              className="gap-1.5 shrink-0 self-start lg:self-center"
            >
              <RefreshCw className={cn("w-3.5 h-3.5", loading && "animate-spin")} />
              Refresh Status
            </Button>
          )}
        </CardContent>
      </Card>

      <div className="grid xl:grid-cols-12 gap-6 items-start">
        {/* Left: Main SMTP Credentials Form */}
        <Card className="xl:col-span-8 bg-white dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
          <CardHeader className="pb-4 border-b border-slate-100 dark:border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-base font-bold flex items-center gap-2 text-slate-900 dark:text-white">
                <Server className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                Mail Server Credentials
              </CardTitle>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Never exposed to public browser code
              </span>
            </div>
          </CardHeader>

          <CardContent className="p-4 sm:p-6 space-y-5">
            {/* Quick Provider Presets */}
            <div className="space-y-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Quick Provider Presets
              </label>
              <div className="flex flex-wrap gap-2">
                {SMTP_PROVIDER_PRESETS.map((preset) => {
                  const isActive = activePresetId === preset.id
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset.id)}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all",
                        isActive
                          ? "bg-teal-50 dark:bg-teal-950/70 border-teal-500 text-teal-800 dark:text-teal-200 shadow-xs"
                          : "bg-slate-50 dark:bg-brand-950/60 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-teal-400",
                      )}
                    >
                      {preset.label}
                    </button>
                  )
                })}
                <button
                  type="button"
                  onClick={() => applyPreset("custom")}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all",
                    activePresetId === "custom"
                      ? "bg-teal-50 dark:bg-teal-950/70 border-teal-500 text-teal-800 dark:text-teal-200 shadow-xs"
                      : "bg-slate-50 dark:bg-brand-950/60 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-teal-400",
                  )}
                >
                  Custom SMTP
                </button>
              </div>
              {selectedPresetHint && (
                <p className="text-xs text-teal-700 dark:text-teal-300 bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200/70 dark:border-teal-800/60 rounded-lg px-3 py-2 flex items-start gap-2">
                  <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{selectedPresetHint}</span>
                </p>
              )}
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {/* Enable toggle */}
              <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-brand-950/50 px-3.5 py-2.5">
                <div>
                  <label htmlFor="smtp-enabled-toggle" className="text-sm font-semibold text-slate-800 dark:text-white cursor-pointer">
                    Enable Custom Admin SMTP
                  </label>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    When enabled, emails use these Admin credentials instead of host environment variables.
                  </p>
                </div>
                <input
                  id="smtp-enabled-toggle"
                  type="checkbox"
                  checked={enabled}
                  onChange={(e) => setEnabled(e.target.checked)}
                  disabled={!canManage}
                  className="h-4 w-4 rounded accent-teal-600 cursor-pointer"
                />
              </div>

              <div className="grid sm:grid-cols-12 gap-3.5">
                <div className="sm:col-span-6 space-y-1.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    SMTP Host *
                  </label>
                  <Input
                    value={host}
                    onChange={(e) => setHost(e.target.value)}
                    placeholder="smtp.gmail.com"
                    required
                    disabled={!canManage}
                    className="h-10 font-mono text-xs"
                  />
                </div>

                <div className="sm:col-span-3 space-y-1.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Port *
                  </label>
                  <Input
                    type="number"
                    min={1}
                    max={65535}
                    value={port}
                    onChange={(e) => {
                      const nextPortStr = e.target.value
                      setPort(nextPortStr)
                      const numPort = Number(nextPortStr)
                      if (numPort === 587 || numPort === 25 || numPort === 2525) {
                        setSecureMode("tls")
                      } else if (numPort === 465 && secureMode === "tls") {
                        setSecureMode("ssl")
                      }
                    }}
                    placeholder="465"
                    required
                    disabled={!canManage}
                    className="h-10 font-mono text-xs"
                  />
                </div>

                <div className="sm:col-span-3 space-y-1.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Encryption
                  </label>
                  <select
                    value={secureMode}
                    onChange={(e) => {
                      const nextMode = e.target.value as SmtpSecureMode
                      setSecureMode(nextMode)
                      const numPort = Number(port)
                      if (nextMode === "ssl" && (numPort === 587 || numPort === 25 || numPort === 2525)) {
                        setPort("465")
                      } else if (nextMode === "tls" && numPort === 465) {
                        setPort("587")
                      }
                    }}
                    disabled={!canManage}
                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="auto">Auto (465 SSL / 587 TLS)</option>
                    <option value="ssl">SSL / TLS (Port 465)</option>
                    <option value="tls">STARTTLS (Port 587)</option>
                    <option value="none">Plain / None</option>
                  </select>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Port <strong>465</strong> uses implicit <strong>SSL/TLS</strong>; port <strong>587</strong> uses <strong>STARTTLS</strong>. Changing either field syncs them automatically to prevent TLS version mismatch errors.
              </p>

              <div className="grid sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    SMTP Username / Mailbox Email *
                  </label>
                  <Input
                    type="text"
                    value={user}
                    onChange={(e) => setUser(e.target.value)}
                    placeholder="you@gmail.com"
                    required
                    autoComplete="off"
                    disabled={!canManage}
                    className="h-10 text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    SMTP Password / App Password {config?.hasPassword ? "(Saved)" : "*"}
                  </label>
                  <div className="relative">
                    <Input
                      type={showPass ? "text" : "password"}
                      value={pass}
                      onChange={(e) => setPass(e.target.value)}
                      placeholder={
                        config?.hasPassword
                          ? "Leave blank to keep encrypted saved password"
                          : "Enter 16-char App Password or SMTP password"
                      }
                      autoComplete="new-password"
                      disabled={!canManage}
                      className="h-10 pr-10 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      aria-label={showPass ? "Hide SMTP password" : "Show SMTP password"}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <KeyRound className="w-3 h-3 shrink-0" />
                    {config?.hasPassword
                      ? "Encrypted password is stored on the server. Type a new password only to replace it."
                      : "Spaces inside Gmail App Passwords are trimmed automatically."}
                  </p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Sender Display Name
                  </label>
                  <Input
                    value={fromName}
                    onChange={(e) => setFromName(e.target.value)}
                    placeholder="Nexapath Technologies"
                    disabled={!canManage}
                    className="h-10 text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    From / Reply-To Email
                  </label>
                  <Input
                    type="email"
                    value={fromEmail}
                    onChange={(e) => setFromEmail(e.target.value)}
                    placeholder="Defaults to SMTP username"
                    disabled={!canManage}
                    className="h-10 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Default Notification Recipient(s)
                </label>
                <Input
                  value={defaultRecipient}
                  onChange={(e) => setDefaultRecipient(e.target.value)}
                  placeholder="Optional comma-separated inbox email(s), e.g. sales@nexapath.com"
                  disabled={!canManage}
                  className="h-10 text-sm"
                />
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Used as fallback recipient for website contact messages &amp; lead notifications when no custom per-module email is set.
                </p>
              </div>

              {saveFeedback && (
                <div
                  className={cn(
                    "rounded-xl px-3.5 py-2.5 text-xs font-medium border flex items-start gap-2",
                    saveFeedback.type === "success"
                      ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200"
                      : "bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200",
                  )}
                >
                  {saveFeedback.type === "success" ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>{saveFeedback.message}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-white/10">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="submit"
                    disabled={saving || !canManage}
                    className="bg-gradient-to-r from-[#14b8a6] to-[#0284c7] text-white border-0 gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    {saving ? "Saving SMTP..." : "Save SMTP Configuration"}
                  </Button>
                </div>

                {!confirmReset ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={resetting || !canManage}
                    onClick={() => setConfirmReset(true)}
                    className="gap-1.5 text-slate-600 dark:text-slate-300"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset to Server Env
                  </Button>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-rose-600 dark:text-rose-400 font-medium">
                      Remove custom SMTP?
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      disabled={resetting}
                      onClick={() => void handleResetToEnv()}
                    >
                      {resetting ? "Clearing..." : "Confirm Reset"}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setConfirmReset(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Right: Verify & Send Test Email Card */}
        <Card className="xl:col-span-4 bg-white dark:bg-brand-900/60 border border-slate-200 dark:border-white/10 shadow-sm">
          <CardHeader className="pb-4 border-b border-slate-100 dark:border-white/10">
            <CardTitle className="text-base font-bold flex items-center gap-2 text-slate-900 dark:text-white">
              <Send className="w-4 h-4 text-sky-600 dark:text-cyan-400" />
              Test SMTP Connection
            </CardTitle>
          </CardHeader>

          <CardContent className="p-4 sm:p-5 space-y-4">
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Verify live SMTP authentication and deliver a sample email using the settings entered on the left (or your encrypted saved password if left blank).
            </p>

            <form onSubmit={handleSendTest} className="space-y-3.5">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Send Test Email To *
                </label>
                <Input
                  type="email"
                  value={testToEmail}
                  onChange={(e) => setTestToEmail(e.target.value)}
                  placeholder="your-email@example.com"
                  required
                  disabled={!canManage}
                  className="h-10 text-sm"
                />
              </div>

              <Button
                type="submit"
                disabled={testing || !canManage}
                variant="outline"
                className="w-full h-10 gap-2 border-teal-500/60 text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/60 font-semibold"
              >
                <Send className={cn("w-4 h-4", testing && "animate-pulse")} />
                {testing ? "Verifying & Sending..." : "Verify & Send Test Email"}
              </Button>
            </form>

            {testFeedback && (
              <div
                className={cn(
                  "rounded-xl p-3 text-xs leading-relaxed border flex items-start gap-2",
                  testFeedback.type === "success"
                    ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200"
                    : "bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200",
                )}
              >
                {testFeedback.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span className="break-words">{testFeedback.message}</span>
              </div>
            )}

            <div className="rounded-xl bg-slate-50 dark:bg-brand-950/60 border border-slate-200/80 dark:border-white/10 p-3.5 space-y-2 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
              <p className="font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                Security &amp; Gmail Quick Tips
              </p>
              <ul className="list-disc pl-4 space-y-1">
                <li>
                  Your SMTP password is encrypted with <strong>AES-256-GCM</strong> before saving to database storage and is never sent back to the frontend.
                </li>
                <li>
                  For Gmail / Google Workspace, enable <strong>2-Step Verification</strong> and generate an{" "}
                  <strong>App Password</strong> instead of your regular Google login password.
                </li>
                <li>
                  Port <strong>465</strong> uses SSL/TLS; port <strong>587</strong> uses STARTTLS.
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
