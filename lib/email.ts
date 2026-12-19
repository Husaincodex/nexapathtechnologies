import { createHash } from "crypto"
import dns from "dns"
import nodemailer from "nodemailer"
import type SMTPTransport from "nodemailer/lib/smtp-transport"

if (typeof dns.setDefaultResultOrder === "function") {
  dns.setDefaultResultOrder("ipv4first")
}
import {
  cleanSmtpPassword,
  getEffectiveSmtpCredentials,
  getEnvSmtpSnapshot,
  type ResolvedSmtpCredentials,
} from "@/lib/smtp-config-server"

let transporter: nodemailer.Transporter<SMTPTransport.SentMessageInfo> | null = null
let cachedSmtpSignature = ""

const DEFAULT_CONTACT_EMAIL = "mufaddaldhansurawala@gmail.com"
const DEFAULT_SITE_URL = "https://www.nexapathtechnovations.com"

export function resetSmtpTransporterCache(): void {
  transporter = null
  cachedSmtpSignature = ""
}

function getConfiguredSmtpSettings() {
  return getEnvSmtpSnapshot()
}

function getEmailConfigError(): string | null {
  const { user, pass, host, port } = getConfiguredSmtpSettings()
  const missingVars: string[] = []
  if (!host) missingVars.push("SMTP_HOST")
  if (!user) missingVars.push("SMTP_USER")
  if (!pass) missingVars.push("SMTP_PASS")

  if (missingVars.length > 0) {
    return `Missing email configuration: ${missingVars.join(", ")}`
  }

  if (!Number.isFinite(port) || port <= 0) {
    return "SMTP_PORT must be a valid number"
  }

  return null
}

export function getActiveEmailProviderName(): "smtp" | "sendgrid" | "resend" | null {
  if (!getEmailConfigError()) return "smtp"
  if (process.env.SENDGRID_API_KEY?.trim()) return "sendgrid"
  if (process.env.RESEND_API_KEY?.trim()) return "resend"
  return null
}

export function isEmailTransportConfigured(): boolean {
  return (
    getActiveEmailProviderName() !== null ||
    Boolean(process.env.WEB3FORMS_ACCESS_KEY?.trim()) ||
    Boolean(process.env.CONTACT_WEBHOOK_URL?.trim())
  )
}

export async function getEffectiveEmailProviderStatus(): Promise<{
  configured: boolean
  provider: "smtp" | "sendgrid" | "resend" | null
  smtpSource: "admin" | "env" | null
  defaultRecipient: string
}> {
  const smtpCreds = await getEffectiveSmtpCredentials().catch(() => null)
  const provider: "smtp" | "sendgrid" | "resend" | null = smtpCreds
    ? "smtp"
    : process.env.SENDGRID_API_KEY?.trim()
      ? "sendgrid"
      : process.env.RESEND_API_KEY?.trim()
        ? "resend"
        : null

  const configured =
    provider !== null ||
    Boolean(process.env.WEB3FORMS_ACCESS_KEY?.trim()) ||
    Boolean(process.env.CONTACT_WEBHOOK_URL?.trim())

  return {
    configured,
    provider,
    smtpSource: smtpCreds?.source || null,
    defaultRecipient: smtpCreds?.defaultRecipient || "",
  }
}

function resolveSmtpTlsFlags(
  port: number,
  secureMode: ResolvedSmtpCredentials["secureMode"],
  invertTls = false,
): { secure: boolean; requireTLS: boolean; ignoreTLS: boolean } {
  let secure: boolean
  let requireTLS: boolean
  let ignoreTLS = secureMode === "none"

  if (port === 587) {
    // Port 587 is MSA/STARTTLS; never open implicit TLS unless explicitly inverted in fallback.
    secure = false
    requireTLS = !ignoreTLS
  } else if (port === 25 || port === 2525) {
    secure = false
    requireTLS = secureMode === "tls"
  } else if (port === 465) {
    // Port 465 is SMTPS implicit SSL/TLS unless disabled.
    secure = !ignoreTLS
    requireTLS = false
  } else {
    secure = secureMode === "ssl"
    requireTLS = secureMode === "tls"
  }

  if (invertTls) {
    return {
      secure: !secure,
      requireTLS: secure ? true : false,
      ignoreTLS: false,
    }
  }

  return { secure, requireTLS, ignoreTLS }
}

function isTlsWrongVersionError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false
  const msg = "message" in error ? String(error.message).toLowerCase() : ""
  const code = "code" in error ? String(error.code).toUpperCase() : ""
  return (
    code === "ERR_SSL_WRONG_VERSION_NUMBER" ||
    msg.includes("wrong version number") ||
    msg.includes("tls_validate_record_header") ||
    msg.includes("tlsv1 alert") ||
    msg.includes("ssl3_get_record")
  )
}

function buildTransporterForSettings(
  settings: ResolvedSmtpCredentials,
  opts?: { invertTls?: boolean; portOverride?: number; fastTimeout?: boolean },
): nodemailer.Transporter<SMTPTransport.SentMessageInfo> {
  const cleanHost = settings.host.replace(/^(?:smtps?|https?):\/\//i, "").trim()
  const targetPort = opts?.portOverride ?? settings.port
  const { secure, requireTLS, ignoreTLS } = resolveSmtpTlsFlags(
    targetPort,
    opts?.portOverride ? "auto" : settings.secureMode,
    Boolean(opts?.invertTls),
  )

  // Connect natively via Nodemailer (with OS IPv4-first DNS order) rather than delaying
  // socket handoff behind an async connect/secureConnect Promise, which can miss the 220 banner.
  const options: SMTPTransport.Options = {
    host: cleanHost,
    port: targetPort,
    secure,
    requireTLS,
    ignoreTLS,
    auth: {
      user: settings.user,
      pass: settings.pass,
    },
    tls: {
      minVersion: "TLSv1.2",
      servername: cleanHost,
    },
    connectionTimeout: opts?.fastTimeout ? 3500 : 4500,
    greetingTimeout: opts?.fastTimeout ? 3500 : 4500,
    socketTimeout: opts?.fastTimeout ? 8000 : 12000,
  }

  return nodemailer.createTransport(options)
}

function getTransporter(settings: ResolvedSmtpCredentials): nodemailer.Transporter<SMTPTransport.SentMessageInfo> {
  const passHash = createHash("sha256").update(settings.pass).digest("hex").slice(0, 12)
  const signature = `${settings.source}:${settings.host}:${settings.port}:${settings.secureMode}:${settings.user}:${passHash}`

  if (transporter && cachedSmtpSignature === signature) {
    return transporter
  }

  cachedSmtpSignature = signature
  transporter = buildTransporterForSettings(settings)
  return transporter
}

function isGreetingOrConnectionTimeout(error: unknown): boolean {
  if (!error || typeof error !== "object") return false
  const msg = "message" in error ? String(error.message).toLowerCase() : ""
  const code = "code" in error ? String(error.code).toUpperCase() : ""
  return (
    code === "ETIMEDOUT" ||
    code === "ECONNECTION" ||
    msg.includes("greeting never received") ||
    msg.includes("connection timed out")
  )
}

function isRetryableSmtpError(error: unknown) {
  if (!error || typeof error !== "object") {
    return false
  }

  const code = "code" in error ? String(error.code) : ""
  return code === "ETIMEDOUT" || code === "ESOCKET" || code === "ECONNECTION"
}

interface EmailAttachment {
  filename: string
  content: Buffer
  contentType: string
}

async function sendViaSmtp(
  {
    to,
    subject,
    html,
    text,
    replyTo,
    attachments,
  }: {
    to: string
    subject: string
    html: string
    text: string
    replyTo?: string
    attachments?: EmailAttachment[]
  },
  smtpSettings: ResolvedSmtpCredentials,
): Promise<string> {
  const mailer = getTransporter(smtpSettings)
  const senderLabel = (smtpSettings.fromName || "Nexapath Technologies").replace(/["<>]/g, "").trim() || "Nexapath Technologies"
  // Gmail SMTP restricts From addresses to the authenticated mailbox unless alias-verified.
  const fromAddress = smtpSettings.host.toLowerCase().includes("gmail")
    ? smtpSettings.user
    : smtpSettings.fromEmail || smtpSettings.user

  const mail = {
    from: `"${senderLabel}" <${fromAddress}>`,
    replyTo: replyTo || smtpSettings.fromEmail || smtpSettings.user,
    to,
    subject,
    html,
    text,
    attachments,
  }

  try {
    await mailer.sendMail(mail)
  } catch (error) {
    if (isTlsWrongVersionError(error)) {
      const fallbackMailer = buildTransporterForSettings(smtpSettings, { invertTls: true, fastTimeout: true })
      await fallbackMailer.sendMail(mail)
    } else if (isGreetingOrConnectionTimeout(error) && (smtpSettings.port === 465 || smtpSettings.port === 587)) {
      const altPort = smtpSettings.port === 465 ? 587 : 465
      const altMailer = buildTransporterForSettings(smtpSettings, { portOverride: altPort, fastTimeout: true })
      await altMailer.sendMail(mail)
    } else if (isRetryableSmtpError(error)) {
      await mailer.sendMail(mail)
    } else {
      throw error
    }
  }
  return smtpSettings.source === "admin" ? "smtp-admin" : "smtp"
}

function parseRecipientAddresses(raw: string): string[] {
  return raw
    .split(",")
    .map((addr) => addr.trim())
    .filter(Boolean)
}

async function sendViaSendGrid({
  to,
  subject,
  html,
  text,
  replyTo,
  attachments,
}: {
  to: string
  subject: string
  html: string
  text: string
  replyTo?: string
  attachments?: EmailAttachment[]
}): Promise<string> {
  const apiKey = process.env.SENDGRID_API_KEY?.trim()
  if (!apiKey) {
    throw new Error("Missing email configuration: SENDGRID_API_KEY")
  }

  const sgMailModule = await import("@sendgrid/mail")
  const sgMail = sgMailModule.default
  sgMail.setApiKey(apiKey)

  const recipients = parseRecipientAddresses(to)
  const from = (process.env.FROM_EMAIL || process.env.CONTACT_EMAIL || DEFAULT_CONTACT_EMAIL).trim()
  await sgMail.send({
    to: recipients.length <= 1 ? recipients[0] || to : recipients,
    from: { email: from, name: "Nexapath Technologies" },
    ...(replyTo ? { replyTo } : {}),
    subject,
    text,
    html,
    ...(attachments && attachments.length > 0
      ? {
          attachments: attachments.map((att) => ({
            content: att.content.toString("base64"),
            filename: att.filename,
            type: att.contentType,
            disposition: "attachment",
          })),
        }
      : {}),
  })
  return "sendgrid"
}

async function sendViaResend({
  to,
  subject,
  html,
  text,
  replyTo,
  attachments,
}: {
  to: string
  subject: string
  html: string
  text: string
  replyTo?: string
  attachments?: EmailAttachment[]
}): Promise<string> {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  if (!apiKey) {
    throw new Error("Missing email configuration: RESEND_API_KEY")
  }

  const from = (process.env.RESEND_FROM_EMAIL || process.env.FROM_EMAIL || "Nexapath Technologies <onboarding@resend.dev>").trim()
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: parseRecipientAddresses(to),
        ...(replyTo ? { reply_to: replyTo } : {}),
        subject,
        html,
        text,
        ...(attachments && attachments.length > 0
          ? {
              attachments: attachments.map((att) => ({
                filename: att.filename,
                content: att.content.toString("base64"),
              })),
            }
          : {}),
      }),
    })

    if (!res.ok) {
      const errText = await res.text().catch(() => "")
      throw new Error(`Resend API error (${res.status}): ${errText || "Unable to send email"}`)
    }
    return "resend"
  } finally {
    clearTimeout(timer)
  }
}

async function sendEmail(params: {
  to: string
  subject: string
  html: string
  text: string
  replyTo?: string
  attachments?: EmailAttachment[]
}): Promise<string> {
  const effectiveSmtp = await getEffectiveSmtpCredentials().catch(() => null)
  if (effectiveSmtp) {
    return sendViaSmtp(params, effectiveSmtp)
  }

  if (process.env.SENDGRID_API_KEY?.trim()) {
    return sendViaSendGrid(params)
  }

  if (process.env.RESEND_API_KEY?.trim()) {
    return sendViaResend(params)
  }

  const smtpError = getEmailConfigError()
  throw new Error(smtpError || "Missing email configuration: SMTP_HOST, SMTP_USER, SMTP_PASS")
}

export async function sendTestSmtpEmail(params: {
  to: string
  override?: Partial<{
    host: string
    port: number
    secureMode: "auto" | "ssl" | "tls" | "none"
    user: string
    pass: string
    fromEmail: string
    fromName: string
  }>
}): Promise<{ ok: true; source: string } | { ok: false; error: string }> {
  try {
    const storedOrEnv = await getEffectiveSmtpCredentials({ includeDisabledAdmin: true }).catch(() => null)
    const o = params.override

    const host = (o?.host ?? storedOrEnv?.host ?? "").trim()
    const port = Number(o?.port ?? storedOrEnv?.port ?? 465) || 465
    const secureMode = o?.secureMode ?? storedOrEnv?.secureMode ?? "auto"
    const user = (o?.user ?? storedOrEnv?.user ?? "").trim()
    const rawPass = o?.pass?.trim() ? cleanSmtpPassword(host, o.pass) : storedOrEnv?.pass || ""
    const fromEmail = (o?.fromEmail || storedOrEnv?.fromEmail || user).trim()
    const fromName = (o?.fromName || storedOrEnv?.fromName || "Nexapath Technologies")
      .replace(/["<>]/g, "")
      .trim() || "Nexapath Technologies"

    if (!host || !user || !rawPass) {
      return {
        ok: false,
        error: "SMTP host, username, and password are required to run a test email.",
      }
    }

    const testSettings: ResolvedSmtpCredentials = {
      source: o?.host ? "admin" : storedOrEnv?.source || "admin",
      host,
      port,
      secureMode,
      user,
      pass: rawPass,
      fromEmail,
      fromName,
      defaultRecipient: params.to,
    }

    let activeMailer = buildTransporterForSettings(testSettings)
    let activePortUsed = port
    try {
      await activeMailer.verify()
    } catch (verifyError) {
      if (isTlsWrongVersionError(verifyError)) {
        activeMailer = buildTransporterForSettings(testSettings, { invertTls: true, fastTimeout: true })
        await activeMailer.verify()
      } else if (isGreetingOrConnectionTimeout(verifyError) && (port === 465 || port === 587)) {
        const altPort = port === 465 ? 587 : 465
        activeMailer = buildTransporterForSettings(testSettings, {
          portOverride: altPort,
          fastTimeout: true,
        })
        await activeMailer.verify()
        activePortUsed = altPort
      } else {
        throw verifyError
      }
    }

    const senderAddr = host.toLowerCase().includes("gmail") ? user : fromEmail || user
    const nowText = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    })

    await activeMailer.sendMail({
      from: `"${fromName}" <${senderAddr}>`,
      to: params.to,
      subject: "Nexapath Technologies – SMTP Test Email Successful",
      text: `Your SMTP configuration is working.\nHost: ${host}:${activePortUsed}\nUser: ${user}\nTested at: ${nowText} IST`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
          <div style="background: linear-gradient(135deg, #062129, #0f766e); color: #ffffff; padding: 24px;">
            <h2 style="margin: 0 0 6px;">SMTP Connection Verified</h2>
            <p style="margin: 0; color: #ccfbf1; font-size: 13px;">Nexapath Technologies Admin Email Test</p>
          </div>
          <div style="padding: 24px; background: #ffffff; color: #0f172a;">
            <p style="margin: 0 0 12px;">Your SMTP settings verified and delivered this test message cleanly.</p>
            <p style="margin: 0 0 6px; font-size: 13px;"><strong>SMTP Host:</strong> ${escapeHtml(host)}:${activePortUsed} (${escapeHtml(secureMode.toUpperCase())})</p>
            <p style="margin: 0 0 6px; font-size: 13px;"><strong>Authenticated User:</strong> ${escapeHtml(user)}</p>
            <p style="margin: 0; font-size: 13px;"><strong>Tested At:</strong> ${escapeHtml(nowText)} IST</p>
          </div>
        </div>
      `,
    })

    return {
      ok: true,
      source: activePortUsed !== port ? `${testSettings.source} (port ${activePortUsed})` : testSettings.source,
    }
  } catch (error) {
    const rawMsg = error instanceof Error ? error.message : "SMTP test failed."
    const friendlyMsg = isGreetingOrConnectionTimeout(error)
      ? `${rawMsg} — Your SMTP server did not send a welcome banner in time. Confirm your SMTP host, try switching between Port 465 (SSL/TLS) and Port 587 (STARTTLS), and ensure outbound SMTP ports aren't blocked by firewall.`
      : rawMsg
    console.error("[admin-smtp-test] Verification failed:", rawMsg)
    return { ok: false, error: friendlyMsg }
  }
}

export interface EmailResult {
  success: boolean
  error?: string
  provider?: string
  notConfigured?: boolean
}

export interface ContactData {
  firstName: string
  lastName: string
  email: string
  phone: string
  subject: string
  message: string
  preferredContact: string
  referenceId?: string
}

interface QuoteData {
  firstName: string
  lastName: string
  email: string
  phone: string
  projectType: string
  glassType: string
  serviceNeeded: string[]
  projectLocation: string
  dimensions: {
    length: string
    width: string
    height?: string
    unit: string
  }
  urgency: string
  budget: string
  projectDescription: string
  preferredDate?: string
}

function getContactRecipient(): string {
  return (process.env.CONTACT_EMAIL || process.env.SMTP_USER || DEFAULT_CONTACT_EMAIL).trim()
}

function getSalesRecipient(): string {
  return (process.env.SALES_EMAIL || getContactRecipient()).trim()
}

function getCareersRecipient(): string {
  return (process.env.CAREERS_EMAIL || getContactRecipient()).trim()
}

function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, "")
}

export async function sendContactWebhook(
  data: ContactData,
  referenceId: string,
): Promise<{ sent: boolean; channels: string[] }> {
  const channels: string[] = []

  const webhookUrl = process.env.CONTACT_WEBHOOK_URL?.trim()
  if (webhookUrl) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 5000)
    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "contact_inquiry",
          referenceId,
          ...data,
          submittedAt: new Date().toISOString(),
        }),
      })
      if (res.ok) channels.push("webhook")
    } catch {
      // Non-blocking external webhook
    } finally {
      clearTimeout(timer)
    }
  }

  const web3FormsKey = process.env.WEB3FORMS_ACCESS_KEY?.trim()
  if (web3FormsKey) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 5000)
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: web3FormsKey,
          subject: `[Nexapath Contact · ${referenceId}] ${data.subject}`,
          from_name: `${data.firstName} ${data.lastName}`,
          replyto: data.email,
          name: `${data.firstName} ${data.lastName}`,
          email: data.email,
          phone: data.phone,
          preferredContact: data.preferredContact,
          referenceId,
          message: data.message,
        }),
      })
      if (res.ok) channels.push("web3forms")
    } catch {
      // Non-blocking Web3Forms notification
    } finally {
      clearTimeout(timer)
    }
  }

  return { sent: channels.length > 0, channels }
}

export async function sendContactNotification(data: ContactData): Promise<EmailResult> {
  try {
    const smtpCreds = await getEffectiveSmtpCredentials().catch(() => null)
    const toRecipient = smtpCreds?.defaultRecipient?.trim() || getContactRecipient()
    const provider = await sendEmail({
      to: toRecipient,
      replyTo: data.email,
      subject: `New Contact Form Submission${data.referenceId ? ` (${data.referenceId})` : ""}: ${data.subject}`,
      html: generateContactNotificationHTML(data),
      text: generateContactNotificationText(data),
    })
    return { success: true, provider }
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error"
    const notConfigured = msg.includes("Missing email configuration")
    if (!notConfigured) {
      console.error("Error sending contact notification:", error)
    }
    return { success: false, error: msg, notConfigured }
  }
}

export async function sendContactConfirmation(email: string, firstName: string): Promise<EmailResult> {
  try {
    const provider = await sendEmail({
      to: email,
      subject: "Thank you for contacting Nexapath Technologies",
      html: generateContactConfirmationHTML(firstName),
      text: generateContactConfirmationText(firstName),
    })
    return { success: true, provider }
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error"
    const notConfigured = msg.includes("Missing email configuration")
    if (!notConfigured) {
      console.error("Error sending contact confirmation:", error)
    }
    return { success: false, error: msg, notConfigured }
  }
}

export async function sendQuoteNotification(data: QuoteData, files: any[], quoteId: string): Promise<EmailResult> {
  try {
    const provider = await sendEmail({
      to: getSalesRecipient(),
      replyTo: data.email,
      subject: `${data.urgency === "emergency" ? "🚨 URGENT " : data.urgency === "urgent" ? "⚡ PRIORITY " : ""}New Quote Request: ${quoteId}`,
      html: generateQuoteNotificationHTML(data, files, quoteId),
      text: generateQuoteNotificationText(data, files, quoteId),
    })
    return { success: true, provider }
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error"
    console.error("Error sending quote notification:", error)
    return { success: false, error: msg, notConfigured: msg.includes("Missing email configuration") }
  }
}

export async function sendQuoteConfirmation(email: string, firstName: string, quoteId: string): Promise<EmailResult> {
  try {
    const provider = await sendEmail({
      to: email,
      subject: "Quote Request Received - Nexapath Technologies",
      html: generateQuoteConfirmationHTML(firstName, quoteId),
      text: generateQuoteConfirmationText(firstName, quoteId),
    })
    return { success: true, provider }
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error"
    console.error("Error sending quote confirmation:", error)
    return { success: false, error: msg, notConfigured: msg.includes("Missing email configuration") }
  }
}

export interface ApplicationData {
  jobTitle: string
  fullName: string
  email: string
  phone: string
  technicalSkills: string
  availability: string
  disability: string
  resumeFileName: string
}

export function resolveProductInquiryRecipient(customRecipient?: string): string {
  const custom = (customRecipient || "").trim()
  if (custom) return custom
  return (
    process.env.PRODUCT_INQUIRY_EMAIL ||
    process.env.SALES_EMAIL ||
    process.env.CONTACT_EMAIL ||
    process.env.SMTP_USER ||
    DEFAULT_CONTACT_EMAIL
  ).trim()
}

export interface ProductInquiryEmailData {
  referenceId: string
  fullName: string
  businessName?: string
  city?: string
  mobileNumber: string
  product: string
  source: string
  sourcePage: string
  createdAt: string
}

export async function sendProductInquiryNotification(
  data: ProductInquiryEmailData,
  recipientOverride?: string,
): Promise<EmailResult> {
  const smtpCreds = await getEffectiveSmtpCredentials().catch(() => null)
  const recipient = resolveProductInquiryRecipient(
    recipientOverride?.trim() || smtpCreds?.defaultRecipient?.trim(),
  )
  try {
    const provider = await sendEmail({
      to: recipient,
      subject: `New ${data.product} Website Inquiry – ${data.fullName}`,
      html: generateProductInquiryNotificationHTML(data),
      text: generateProductInquiryNotificationText(data),
    })
    return { success: true, provider }
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error"
    const notConfigured = msg.includes("Missing email configuration")
    if (!notConfigured) {
      console.error("[product-inquiry-email] Failed to send email notification:", msg)
    }
    return { success: false, error: msg, notConfigured }
  }
}

export async function sendApplicationNotification(
  data: ApplicationData,
  resume: EmailAttachment,
): Promise<EmailResult> {
  try {
    const provider = await sendEmail({
      to: getCareersRecipient(),
      replyTo: data.email,
      subject: `New Application: ${data.jobTitle} - ${data.fullName}`,
      html: generateApplicationNotificationHTML(data),
      text: generateApplicationNotificationText(data),
      attachments: [resume],
    })
    return { success: true, provider }
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error"
    console.error("Error sending application notification:", error)
    return { success: false, error: msg, notConfigured: msg.includes("Missing email configuration") }
  }
}

export async function sendApplicationConfirmation(data: ApplicationData): Promise<EmailResult> {
  try {
    const provider = await sendEmail({
      to: data.email,
      subject: `We received your application for ${data.jobTitle} - Nexapath Technologies`,
      html: generateApplicationConfirmationHTML(data),
      text: generateApplicationConfirmationText(data),
    })
    return { success: true, provider }
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error"
    console.error("Error sending application confirmation:", error)
    return { success: false, error: msg, notConfigured: msg.includes("Missing email configuration") }
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

function generateApplicationNotificationHTML(data: ApplicationData): string {
  const field = (label: string, value: string) => `
    <div class="info-item">
      <div class="label">${label}</div>
      <div class="value">${escapeHtml(value).replace(/\n/g, "<br>")}</div>
    </div>`

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Job Application</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #0a3a44, #0d9488); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f8fafc; padding: 30px; border-radius: 0 0 8px 8px; }
        .info-item { background: white; padding: 15px; border-radius: 6px; border-left: 4px solid #0d9488; margin-bottom: 12px; }
        .label { font-weight: bold; color: #1e293b; margin-bottom: 5px; }
        .value { color: #475569; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📄 New Job Application</h1>
          <p>${escapeHtml(data.jobTitle)}</p>
        </div>
        <div class="content">
          ${field("👤 Full Name", data.fullName)}
          ${field("📧 Email", data.email)}
          ${field("📱 Phone", data.phone)}
          ${field("🛠️ Technical Skills", data.technicalSkills)}
          ${field("📅 Availability", data.availability)}
          ${field("♿ Disability (voluntary self-identification)", data.disability)}
          <p style="text-align: center; color: #64748b;">The resume (${escapeHtml(data.resumeFileName)}) is attached to this email.</p>
          <p style="text-align: center; margin-top: 24px; color: #64748b;">
            <strong>⏰ Received:</strong> ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST
          </p>
        </div>
      </div>
    </body>
    </html>
  `
}

function generateApplicationConfirmationHTML(data: ApplicationData): string {
  const firstName = escapeHtml(data.fullName.trim().split(/\s+/)[0])
  const jobTitle = escapeHtml(data.jobTitle)
  const siteUrl = getSiteUrl()
  const contactEmail = escapeHtml(getContactRecipient())

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Application Received - Nexapath Technologies</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #0a3a44, #0d9488); color: white; padding: 40px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f8fafc; padding: 40px; border-radius: 0 0 8px 8px; }
        .cta-button { display: inline-block; background: #0d9488; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .contact-info { background: white; padding: 20px; border-radius: 6px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Application Received!</h1>
          <p>Thank you for applying to Nexapath Technologies</p>
        </div>
        <div class="content">
          <p>Dear ${firstName},</p>

          <p>Thank you for applying for the <strong>${jobTitle}</strong> position at Nexapath Technologies. We have received your application and resume, and our team will review them carefully.</p>

          <p><strong>What happens next?</strong></p>
          <ul>
            <li>📋 We review every application, usually within 5 working days</li>
            <li>📞 If your profile is a fit, we'll invite you to a 30-minute intro call</li>
            <li>💻 Next comes a practical exercise or a walkthrough of something you've built</li>
            <li>🎯 We decide quickly and let you know either way</li>
          </ul>

          <div class="contact-info">
            <h3>Questions about your application?</h3>
            <p>Just reply to this email or write to <strong>${contactEmail}</strong>.</p>
          </div>

          <p>Best regards,<br>
          <strong>The Nexapath Technologies Team</strong></p>

          <p style="text-align: center; margin-top: 30px;">
            <a href="${siteUrl}/careers" class="cta-button">View Careers</a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `
}

function generateApplicationNotificationText(data: ApplicationData): string {
  return `
New Job Application - ${data.jobTitle}

Full Name: ${data.fullName}
Email: ${data.email}
Phone: ${data.phone}
Availability: ${data.availability}
Disability (voluntary self-identification): ${data.disability}

Technical Skills:
${data.technicalSkills}

Resume: ${data.resumeFileName} (attached)

Received: ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST
  `
}

function generateApplicationConfirmationText(data: ApplicationData): string {
  const firstName = data.fullName.trim().split(/\s+/)[0]
  const siteUrl = getSiteUrl()
  const contactEmail = getContactRecipient()

  return `
Dear ${firstName},

Thank you for applying for the ${data.jobTitle} position at Nexapath Technologies. We have received your application and resume, and our team will review them carefully.

What happens next?
- We review every application, usually within 5 working days
- If your profile is a fit, we'll invite you to a 30-minute intro call
- Next comes a practical exercise or a walkthrough of something you've built
- We decide quickly and let you know either way

Questions about your application? Just reply to this email or write to ${contactEmail}.

Best regards,
The Nexapath Technologies Team
${siteUrl}/careers
  `
}

// HTML Email Templates
function generateContactNotificationHTML(data: ContactData): string {
  const safeFirst = escapeHtml(data.firstName)
  const safeLast = escapeHtml(data.lastName)
  const safeEmail = escapeHtml(data.email)
  const safePhone = escapeHtml(data.phone)
  const safePreferred = escapeHtml(data.preferredContact)
  const safeSubject = escapeHtml(data.subject)
  const safeMessage = escapeHtml(data.message).replace(/\n/g, "<br>")
  const safeRef = data.referenceId ? escapeHtml(data.referenceId) : ""

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Contact Form Submission</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #062129, #0d9488); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f8fafc; padding: 30px; border-radius: 0 0 8px 8px; }
        .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 20px 0; }
        .info-item { background: white; padding: 15px; border-radius: 6px; border-left: 4px solid #0d9488; }
        .label { font-weight: bold; color: #1e293b; margin-bottom: 5px; font-size: 13px; }
        .value { color: #475569; word-break: break-word; }
        .message-box { background: white; padding: 20px; border-radius: 6px; margin: 20px 0; border: 1px solid #e2e8f0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🔔 New Contact Form Submission</h1>
          <p>Nexapath Technologies - Customer Inquiry${safeRef ? ` · ${safeRef}` : ""}</p>
        </div>
        <div class="content">
          <div class="info-grid">
            <div class="info-item">
              <div class="label">👤 Customer Name</div>
              <div class="value">${safeFirst} ${safeLast}</div>
            </div>
            <div class="info-item">
              <div class="label">📧 Email Address</div>
              <div class="value">${safeEmail}</div>
            </div>
            <div class="info-item">
              <div class="label">📱 Phone Number</div>
              <div class="value">${safePhone}</div>
            </div>
            <div class="info-item">
              <div class="label">💬 Preferred Contact</div>
              <div class="value">${safePreferred}</div>
            </div>
          </div>

          <div class="info-item">
            <div class="label">📋 Subject</div>
            <div class="value">${safeSubject}</div>
          </div>

          <div class="message-box">
            <div class="label">💭 Message</div>
            <div class="value">${safeMessage}</div>
          </div>

          <p style="text-align: center; margin-top: 30px; color: #64748b;">
            <strong>⏰ Received:</strong> ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST
          </p>
        </div>
      </div>
    </body>
    </html>
  `
}

function generateContactConfirmationHTML(firstName: string): string {
  const safeName = escapeHtml(firstName)
  const siteUrl = getSiteUrl()
  const contactEmail = escapeHtml(getContactRecipient())

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Thank you for contacting Nexapath Technologies</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #062129, #0d9488); color: white; padding: 40px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f8fafc; padding: 40px; border-radius: 0 0 8px 8px; }
        .cta-button { display: inline-block; background: #0d9488; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .contact-info { background: white; padding: 20px; border-radius: 6px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Message Received!</h1>
          <p>Thank you for contacting Nexapath Technologies</p>
        </div>
        <div class="content">
          <p>Dear ${safeName},</p>

          <p>Thank you for reaching out to Nexapath Technologies! We have successfully received your message and our team will review it shortly.</p>

          <p><strong>What happens next?</strong></p>
          <ul>
            <li>📧 Our team will review your inquiry within 24 hours</li>
            <li>📞 We'll contact you using your preferred method</li>
            <li>🎯 We'll provide personalized solutions for your needs</li>
          </ul>

          <div class="contact-info">
            <h3>Need immediate assistance?</h3>
            <p><strong>📱 Call us:</strong> +91 9173612618</p>
            <p><strong>📧 Email:</strong> ${contactEmail}</p>
            <p><strong>🕒 Hours:</strong> 24/7 Support</p>
          </div>

          <p>Best regards,<br>
          <strong>The Nexapath Technologies Team</strong></p>

          <p style="text-align: center; margin-top: 30px;">
            <a href="${siteUrl}" class="cta-button">Visit Our Website</a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `
}

function generateQuoteNotificationHTML(data: QuoteData, files: any[], quoteId: string): string {
  const urgencyColor = data.urgency === "emergency" ? "#dc2626" : data.urgency === "urgent" ? "#f59e0b" : "#3b82f6"
  const urgencyBg = data.urgency === "emergency" ? "#fef2f2" : data.urgency === "urgent" ? "#fef3c7" : "#eff6ff"

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Quote Request - ${escapeHtml(quoteId)}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 700px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, ${urgencyColor}, #0284c7); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f8fafc; padding: 30px; border-radius: 0 0 8px 8px; }
        .urgency-badge { background: ${urgencyBg}; color: ${urgencyColor}; padding: 8px 16px; border-radius: 20px; font-weight: bold; display: inline-block; margin-bottom: 20px; }
        .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin: 20px 0; }
        .info-item { background: white; padding: 15px; border-radius: 6px; border-left: 4px solid ${urgencyColor}; }
        .label { font-weight: bold; color: #1e293b; margin-bottom: 5px; }
        .value { color: #475569; }
        .full-width { grid-column: 1 / -1; }
        .services-list { display: flex; flex-wrap: wrap; gap: 8px; }
        .service-tag { background: #e0f2fe; color: #0369a1; padding: 4px 8px; border-radius: 4px; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>💼 New Quote Request</h1>
          <p>Quote ID: ${escapeHtml(quoteId)}</p>
        </div>
        <div class="content">
          <div class="urgency-badge">
            ${data.urgency === "emergency" ? "🚨 EMERGENCY" : data.urgency === "urgent" ? "⚡ URGENT" : "📋 STANDARD"} REQUEST
          </div>

          <h3>👤 Customer Information</h3>
          <div class="info-grid">
            <div class="info-item">
              <div class="label">Name</div>
              <div class="value">${escapeHtml(data.firstName)} ${escapeHtml(data.lastName)}</div>
            </div>
            <div class="info-item">
              <div class="label">Email</div>
              <div class="value">${escapeHtml(data.email)}</div>
            </div>
            <div class="info-item">
              <div class="label">Phone</div>
              <div class="value">${escapeHtml(data.phone)}</div>
            </div>
            <div class="info-item">
              <div class="label">Location</div>
              <div class="value">${escapeHtml(data.projectLocation)}</div>
            </div>
          </div>

          <h3>🏗️ Project Details</h3>
          <div class="info-grid">
            <div class="info-item">
              <div class="label">Project Type</div>
              <div class="value">${escapeHtml(data.projectType)}</div>
            </div>
            <div class="info-item">
              <div class="label">Glass Type</div>
              <div class="value">${escapeHtml(data.glassType)}</div>
            </div>
            <div class="info-item">
              <div class="label">Budget Range</div>
              <div class="value">${escapeHtml(data.budget)}</div>
            </div>
            <div class="info-item">
              <div class="label">Preferred Date</div>
              <div class="value">${escapeHtml(data.preferredDate || "Not specified")}</div>
            </div>
            <div class="info-item full-width">
              <div class="label">Services Needed</div>
              <div class="services-list">
                ${data.serviceNeeded.map((service) => `<span class="service-tag">${escapeHtml(service)}</span>`).join("")}
              </div>
            </div>
          </div>

          <h3>📏 Dimensions</h3>
          <div class="info-item">
            <div class="value">
              <strong>Length:</strong> ${escapeHtml(data.dimensions.length)} ${escapeHtml(data.dimensions.unit)} |
              <strong>Width:</strong> ${escapeHtml(data.dimensions.width)} ${escapeHtml(data.dimensions.unit)}
              ${data.dimensions.height ? ` | <strong>Height:</strong> ${escapeHtml(data.dimensions.height)} ${escapeHtml(data.dimensions.unit)}` : ""}
            </div>
          </div>

          <h3>📝 Project Description</h3>
          <div class="info-item">
            <div class="value">${escapeHtml(data.projectDescription).replace(/\n/g, "<br>")}</div>
          </div>

          ${
            files.length > 0
              ? `
          <h3>📎 Attached Files</h3>
          <div class="info-item">
            <div class="value">
              ${files.map((file) => `<div>📄 ${escapeHtml(String(file.name || ""))} (${escapeHtml(String(file.type || ""))})</div>`).join("")}
            </div>
          </div>
          `
              : ""
          }

          <p style="text-align: center; margin-top: 30px; color: #64748b;">
            <strong>⏰ Received:</strong> ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST
          </p>
        </div>
      </div>
    </body>
    </html>
  `
}

function generateQuoteConfirmationHTML(firstName: string, quoteId: string): string {
  const safeName = escapeHtml(firstName)
  const safeQuoteId = escapeHtml(quoteId)
  const contactEmail = escapeHtml(getContactRecipient())

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Quote Request Confirmation - ${safeQuoteId}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #0a3a44, #0d9488); color: white; padding: 40px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f8fafc; padding: 40px; border-radius: 0 0 8px 8px; }
        .quote-id { background: white; padding: 15px; border-radius: 6px; text-align: center; margin: 20px 0; border: 2px solid #0d9488; }
        .timeline { background: white; padding: 20px; border-radius: 6px; margin: 20px 0; }
        .timeline-item { display: flex; align-items: center; margin: 10px 0; }
        .timeline-icon { background: #0d9488; color: white; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-right: 15px; font-size: 12px; }
        .contact-info { background: white; padding: 20px; border-radius: 6px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Quote Request Received!</h1>
          <p>We're preparing your custom quote</p>
        </div>
        <div class="content">
          <p>Dear ${safeName},</p>

          <p>Thank you for your quote request! We have successfully received your project details and our team is already working on preparing a comprehensive quote for you.</p>

          <div class="quote-id">
            <strong>📋 Your Quote Reference ID:</strong><br>
            <span style="font-size: 18px; color: #3b82f6; font-weight: bold;">${safeQuoteId}</span>
          </div>

          <div class="timeline">
            <h3>📅 What happens next?</h3>
            <div class="timeline-item">
              <div class="timeline-icon">1</div>
              <div><strong>Review (0-2 hours):</strong> Our experts review your requirements</div>
            </div>
            <div class="timeline-item">
              <div class="timeline-icon">2</div>
              <div><strong>Analysis (2-24 hours):</strong> We analyze dimensions, materials, and complexity</div>
            </div>
            <div class="timeline-item">
              <div class="timeline-icon">3</div>
              <div><strong>Quote Preparation (24-48 hours):</strong> Detailed quote with pricing and timeline</div>
            </div>
            <div class="timeline-item">
              <div class="timeline-icon">4</div>
              <div><strong>Delivery:</strong> You receive your comprehensive quote via email</div>
            </div>
          </div>

          <div class="contact-info">
            <h3>Questions or urgent requirements?</h3>
            <p><strong>📱 Call us:</strong> +91 9173612618</p>
            <p><strong>📧 Email:</strong> ${contactEmail}</p>
            <p><strong>💬 Reference:</strong> Quote ID ${safeQuoteId}</p>
          </div>

          <p>We appreciate your interest in Nexapath Technologies and look forward to working with you!</p>

          <p>Best regards,<br>
          <strong>The Nexapath Technologies Sales Team</strong></p>
        </div>
      </div>
    </body>
    </html>
  `
}

// Text versions for email clients that don't support HTML
function generateContactNotificationText(data: ContactData): string {
  return `
New Contact Form Submission - Nexapath Technologies${data.referenceId ? ` (${data.referenceId})` : ""}

Customer: ${data.firstName} ${data.lastName}
Email: ${data.email}
Phone: ${data.phone}
Preferred Contact: ${data.preferredContact}

Subject: ${data.subject}

Message:
${data.message}

Received: ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST
  `
}

function generateContactConfirmationText(firstName: string): string {
  const contactEmail = getContactRecipient()
  return `
Thank you for contacting Nexapath Technologies!

Dear ${firstName},

We have received your message and will get back to you within 24 hours.

For immediate assistance:
Phone: +91 9173612618
Email: ${contactEmail}

Best regards,
The Nexapath Technologies Team
  `
}

function generateQuoteNotificationText(data: QuoteData, files: any[], quoteId: string): string {
  return `
${data.urgency === "emergency" ? "URGENT " : ""}New Quote Request: ${quoteId}

Customer: ${data.firstName} ${data.lastName}
Email: ${data.email}
Phone: ${data.phone}
Location: ${data.projectLocation}

Project Details:
- Type: ${data.projectType}
- Glass Type: ${data.glassType}
- Services: ${data.serviceNeeded.join(", ")}
- Dimensions: ${data.dimensions.length} x ${data.dimensions.width}${data.dimensions.height ? ` x ${data.dimensions.height}` : ""} ${data.dimensions.unit}
- Urgency: ${data.urgency}
- Budget: ${data.budget}
- Preferred Date: ${data.preferredDate || "Not specified"}

Description:
${data.projectDescription}

Attached Files: ${files.length}
${files.map((f) => `- ${f.name} (${f.type})`).join("\n")}

Received: ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST
  `
}

function generateQuoteConfirmationText(firstName: string, quoteId: string): string {
  const contactEmail = getContactRecipient()
  return `
Quote Request Received - Nexapath Technologies

Dear ${firstName},

Your quote request has been received successfully!

Quote Reference ID: ${quoteId}

Timeline:
1. Review (0-2 hours): Our experts review your requirements
2. Analysis (2-24 hours): We analyze dimensions, materials, and complexity
3. Quote Preparation (24-48 hours): Detailed quote with pricing and timeline
4. Delivery: You receive your comprehensive quote via email

Questions? Contact us:
Phone: +91 9173612618
Email: ${contactEmail}
Reference: Quote ID ${quoteId}

Best regards,
The Nexapath Technologies Sales Team
  `
}

function generateProductInquiryNotificationHTML(data: ProductInquiryEmailData): string {
  const siteUrl = getSiteUrl()
  const formattedIst = new Date(data.createdAt || Date.now()).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  })
  const cleanTelHref = `tel:${data.mobileNumber.replace(/[^\d+]/g, "")}`

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New ${escapeHtml(data.product)} Website Inquiry – ${escapeHtml(data.fullName)}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #0f172a; margin: 0; padding: 0; background: #f1f5f9; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #062129, #0f766e); color: #ffffff; padding: 28px 24px; border-radius: 12px 12px 0 0; }
        .badge { display: inline-block; background: rgba(255,255,255,0.16); color: #ccfbf1; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: bold; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 10px; }
        .content { background: #ffffff; padding: 24px; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0; border-top: 0; }
        .row { background: #f8fafc; padding: 14px 16px; border-radius: 8px; border-left: 4px solid #0f766e; margin-bottom: 12px; }
        .label { font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.06em; color: #64748b; margin-bottom: 4px; }
        .value { font-size: 15px; font-weight: 600; color: #0f172a; }
        .cta { display: inline-block; background: #0f766e; color: #ffffff !important; padding: 11px 22px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px; margin-top: 8px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="badge">Website Product Lead</div>
          <h1 style="margin: 0 0 6px; font-size: 22px;">New ${escapeHtml(data.product)} Website Inquiry</h1>
          <p style="margin: 0; color: #cbd5e1; font-size: 13px;">Inquiry ID: ${escapeHtml(data.referenceId)}</p>
        </div>
        <div class="content">
          <div class="row">
            <div class="label">Customer Name</div>
            <div class="value">${escapeHtml(data.fullName)}</div>
          </div>
          ${
            data.businessName
              ? `<div class="row">
            <div class="label">Business Name</div>
            <div class="value">${escapeHtml(data.businessName)}</div>
          </div>`
              : ""
          }
          <div class="row">
            <div class="label">Mobile Number</div>
            <div class="value"><a href="${cleanTelHref}" style="color: #0f766e; text-decoration: none;">${escapeHtml(data.mobileNumber)}</a></div>
          </div>
          ${
            data.city
              ? `<div class="row">
            <div class="label">City</div>
            <div class="value">${escapeHtml(data.city)}</div>
          </div>`
              : ""
          }
          <div class="row">
            <div class="label">Product Interested In</div>
            <div class="value">${escapeHtml(data.product)}</div>
          </div>
          <div class="row">
            <div class="label">Inquiry Date &amp; Time</div>
            <div class="value">${escapeHtml(formattedIst)} IST</div>
          </div>
          <div class="row">
            <div class="label">Website Source</div>
            <div class="value">${escapeHtml(data.source)} (${escapeHtml(data.sourcePage)})</div>
          </div>
          <p style="text-align: center; margin-top: 20px;">
            <a href="${siteUrl}/admin" class="cta">Open Website Inquiries in Admin</a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `
}

function generateProductInquiryNotificationText(data: ProductInquiryEmailData): string {
  const formattedIst = new Date(data.createdAt || Date.now()).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  })

  return [
    `New ${data.product} Website Inquiry – ${data.fullName}`,
    `Inquiry ID: ${data.referenceId}`,
    `Customer Name: ${data.fullName}`,
    ...(data.businessName ? [`Business Name: ${data.businessName}`] : []),
    `Mobile Number: ${data.mobileNumber}`,
    ...(data.city ? [`City: ${data.city}`] : []),
    `Product Interested In: ${data.product}`,
    `Inquiry Date and Time: ${formattedIst} IST (${data.createdAt})`,
    `Website Source: ${data.source} (${data.sourcePage})`,
  ].join("\n")
}
