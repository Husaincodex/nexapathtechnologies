"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { CheckCircle2, Loader2, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from "@/hooks/use-toast"

const DEFAULT_POS_BUSINESS_TYPES = [
  "Retail Store",
  "Grocery Store",
  "Clothing / Boutique",
  "Electronics Store",
  "Supermarket",
  "General Merchandise",
  "Small & Medium Business",
  "Multi-Branch Business",
] as const

type ProductDemoFormProps = {
  productName?: string
  businessTypes?: readonly string[]
  messagePlaceholder?: string
  idPrefix?: string
}

/**
 * Simple Demo Request form submitting directly into Nexapath's existing /api/contact endpoint.
 */
export function ProductDemoForm({
  productName = "NexaPath POS",
  businessTypes = DEFAULT_POS_BUSINESS_TYPES,
  messagePlaceholder = "Tell us about your outlets, GST/tax setup, or what you'd like to see in the demo...",
  idPrefix = "pos-demo",
}: ProductDemoFormProps) {
  const { toast } = useToast()
  const [name, setName] = useState("")
  const [businessName, setBusinessName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [businessType, setBusinessType] = useState<string>(businessTypes[0] ?? "Retail Store")
  const [message, setMessage] = useState("")
  const [agreeToTerms, setAgreeToTerms] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submittedRef, setSubmittedRef] = useState<string | null>(null)
  const [errorText, setErrorText] = useState("")

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setErrorText("")

    const cleanName = name.trim()
    if (cleanName.length < 2) {
      setErrorText("Please enter your name (at least 2 characters).")
      return
    }
    const cleanDigits = phone.replace(/\D/g, "").length
    if (cleanDigits < 7 || cleanDigits > 15) {
      setErrorText("Please enter a valid phone number (7–15 digits).")
      return
    }
    if (!agreeToTerms) {
      setErrorText("Please agree to the Privacy Policy and Terms of Service.")
      return
    }

    const parts = cleanName.split(/\s+/)
    const firstName = parts[0].length >= 2 ? parts[0] : cleanName
    const lastName = parts.slice(1).join(" ")
    const safeLastName = lastName.length >= 2 ? lastName : "Product Lead"

    const formattedMessage = [
      `Product Inquiry: ${productName} Demo Request`,
      `Business Name: ${businessName.trim() || "Not specified"}`,
      `Business Type: ${businessType}`,
      "",
      message.trim() || `Requesting a walkthrough of ${productName} for our business.`,
    ].join("\n")

    setSubmitting(true)
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName: safeLastName,
          email: email.trim(),
          phone: phone.trim(),
          subject: `${productName} Demo — ${businessName.trim() || businessType}`.slice(0, 200),
          message: formattedMessage,
          preferredContact: "email",
          agreeToTerms: true,
          source: "contact-form",
        }),
      })

      const payload = (await response.json().catch(() => null)) as {
        referenceId?: string
        error?: string
      } | null

      if (!response.ok) {
        throw new Error(payload?.error || "Unable to submit your demo request right now.")
      }

      setSubmittedRef(payload?.referenceId || "Received")
      setName("")
      setBusinessName("")
      setPhone("")
      setEmail("")
      setMessage("")
      setAgreeToTerms(false)
      toast({
        title: "Demo request submitted!",
        description: payload?.referenceId
          ? `Reference ${payload.referenceId} · Our team will contact you within 24 hours.`
          : "Our team will reach out within 24 hours.",
      })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to send demo request."
      setErrorText(msg)
    } finally {
      setSubmitting(false)
    }
  }

  if (submittedRef) {
    return (
      <div className="rounded-2xl border border-emerald-300/80 dark:border-emerald-400/30 bg-emerald-50/75 dark:bg-emerald-950/30 p-6 sm:p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-brand-950 dark:text-white">
            Demo Request Received
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Reference: <span className="font-mono font-bold text-teal-700 dark:text-cyan-300">{submittedRef}</span> · Our engineering team will schedule your walkthrough shortly.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => setSubmittedRef(null)}
          className="rounded-xl"
        >
          Submit Another Request
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errorText && (
        <div className="rounded-xl border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300">
          {errorText}
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor={`${idPrefix}-name`}
            className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
          >
            Name *
          </label>
          <Input
            id={`${idPrefix}-name`}
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
          />
        </div>
        <div>
          <label
            htmlFor={`${idPrefix}-business`}
            className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
          >
            Business Name *
          </label>
          <Input
            id={`${idPrefix}-business`}
            required
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Company or store name"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor={`${idPrefix}-phone`}
            className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
          >
            Phone Number *
          </label>
          <Input
            id={`${idPrefix}-phone`}
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
          />
        </div>
        <div>
          <label
            htmlFor={`${idPrefix}-email`}
            className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
          >
            Email *
          </label>
          <Input
            id={`${idPrefix}-email`}
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-type`}
          className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
        >
          Business Type *
        </label>
        <select
          id={`${idPrefix}-type`}
          value={businessType}
          onChange={(e) => setBusinessType(e.target.value)}
          className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {businessTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-message`}
          className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
        >
          Message *
        </label>
        <Textarea
          id={`${idPrefix}-message`}
          required
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={messagePlaceholder}
        />
      </div>

      <div className="flex items-start gap-2.5 pt-1">
        <Checkbox
          id={`${idPrefix}-terms`}
          checked={agreeToTerms}
          onCheckedChange={(checked) => setAgreeToTerms(Boolean(checked))}
          className="mt-0.5"
        />
        <label
          htmlFor={`${idPrefix}-terms`}
          className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed cursor-pointer"
        >
          I agree to the{" "}
          <Link href="/privacy" className="text-teal-700 dark:text-cyan-300 underline font-medium">
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link href="/terms" className="text-teal-700 dark:text-cyan-300 underline font-medium">
            Terms of Service
          </Link>{" "}
          to receive demo details.
        </label>
      </div>

      <Button
        type="submit"
        disabled={submitting}
        className="w-full h-11 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold shadow-lg shadow-teal-900/15"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Submitting Request...
          </>
        ) : (
          <>
            <Send className="w-4 h-4 mr-2" />
            Request a Demo
          </>
        )}
      </Button>
    </form>
  )
}

/**
 * Convenience alias preserving existing NexaPath POS demo form usage.
 */
export function PosDemoForm() {
  return <ProductDemoForm productName="NexaPath POS" idPrefix="pos-demo" />
}
