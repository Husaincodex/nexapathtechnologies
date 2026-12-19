"use client"

import { useEffect, useState, type FormEvent } from "react"
import {
  ArrowRight,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  LayoutTemplate,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RotateCcw,
  Save,
  Share2,
  Sparkles,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  defaultCtaContactConfig,
  mergeCtaContactConfig,
  sanitizeEmailAddress,
  sanitizeMapUrl,
  type CtaContactConfig,
} from "@/lib/cta-contact"
import { cn } from "@/lib/utils"

type AdminCtaContactPanelProps = {
  config: CtaContactConfig
  saving: boolean
  canManage: boolean
  onSave: (nextConfig: CtaContactConfig) => Promise<void>
}

export function AdminCtaContactPanel({
  config,
  saving,
  canManage,
  onSave,
}: AdminCtaContactPanelProps) {
  const [form, setForm] = useState<CtaContactConfig>(() => mergeCtaContactConfig(config))
  const [editorTab, setEditorTab] = useState<"contactPage" | "ctaBanner">("contactPage")
  const [previewTab, setPreviewTab] = useState<"contactPage" | "ctaBanner">("contactPage")

  useEffect(() => {
    setForm(mergeCtaContactConfig(config))
  }, [config])

  const switchSection = (tab: "contactPage" | "ctaBanner") => {
    setEditorTab(tab)
    setPreviewTab(tab)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const cleanForm: CtaContactConfig = {
      ...form,
      badgeText: form.badgeText.trim() || defaultCtaContactConfig.badgeText,
      headline: form.headline.trim() || defaultCtaContactConfig.headline,
      description: form.description.trim() || defaultCtaContactConfig.description,
      primaryButtonLabel: form.primaryButtonLabel.trim() || defaultCtaContactConfig.primaryButtonLabel,
      secondaryButtonLabel: form.secondaryButtonLabel.trim() || defaultCtaContactConfig.secondaryButtonLabel,
      secondaryButtonHref: form.secondaryButtonHref.trim() || "/contact",
      phone: form.phone.trim() || defaultCtaContactConfig.phone,
      phoneTitle: form.phoneTitle.trim() || defaultCtaContactConfig.phoneTitle,
      phoneSubtitle: form.phoneSubtitle.trim(),
      email: sanitizeEmailAddress(form.email),
      emailTitle: form.emailTitle.trim() || defaultCtaContactConfig.emailTitle,
      emailSubtitle: form.emailSubtitle.trim(),
      chatTitle: form.chatTitle.trim() || defaultCtaContactConfig.chatTitle,
      chatValue: form.chatValue.trim() || defaultCtaContactConfig.chatValue,
      chatSubtitle: form.chatSubtitle.trim(),
      chatHref: form.chatHref.trim() || "/contact",
      address: form.address.trim() || defaultCtaContactConfig.address,
      hours: form.hours.trim() || defaultCtaContactConfig.hours,
      contactHeroTitle: form.contactHeroTitle.trim() || defaultCtaContactConfig.contactHeroTitle,
      contactHeroSubtitle: form.contactHeroSubtitle.trim() || defaultCtaContactConfig.contactHeroSubtitle,
      contactPhoneTitle: form.contactPhoneTitle.trim() || defaultCtaContactConfig.contactPhoneTitle,
      contactEmailTitle: form.contactEmailTitle.trim() || defaultCtaContactConfig.contactEmailTitle,
      contactAddressTitle: form.contactAddressTitle.trim() || defaultCtaContactConfig.contactAddressTitle,
      addressSubtitle: form.addressSubtitle.trim(),
      addressMapUrl: sanitizeMapUrl(form.addressMapUrl),
      contactHoursTitle: form.contactHoursTitle.trim() || defaultCtaContactConfig.contactHoursTitle,
      hoursSubtitle: form.hoursSubtitle.trim(),
      contactSocialHeading: form.contactSocialHeading.trim() || defaultCtaContactConfig.contactSocialHeading,
      contactFormTitle: form.contactFormTitle.trim() || defaultCtaContactConfig.contactFormTitle,
      contactFormSubtitle: form.contactFormSubtitle.trim(),
      contactSuccessTitle: form.contactSuccessTitle.trim() || defaultCtaContactConfig.contactSuccessTitle,
      contactSuccessMessage:
        form.contactSuccessMessage.trim() || defaultCtaContactConfig.contactSuccessMessage,
    }
    await onSave(cleanForm)
  }

  const handleResetDefaults = async () => {
    setForm(defaultCtaContactConfig)
    await onSave(defaultCtaContactConfig)
  }

  const cleanPreviewEmail = sanitizeEmailAddress(form.email)
  const cleanPreviewMapUrl = sanitizeMapUrl(form.addressMapUrl)

  return (
    <div className="grid lg:grid-cols-12 gap-8 items-start">
      {/* Left Form: Edit Contact Us Page & Homepage CTA */}
      <Card className="lg:col-span-7 bg-white/95 dark:bg-brand-900/60 border border-teal-200/80 dark:border-white/10 shadow-md">
        <CardHeader className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle className="text-xl font-bold text-brand-950 dark:text-white flex items-center gap-2">
                <Phone className="w-5 h-5 text-teal-600 dark:text-cyan-400" />
                Contact Us Page &amp; CTA Settings
              </CardTitle>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Manage every detail on your public <code className="font-mono">/contact</code> page, synced footer info, and homepage CTA banner.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button asChild type="button" size="sm" variant="outline" className="rounded-full text-xs h-8">
                <a href="/contact" target="_blank" rel="noopener noreferrer">
                  Open /contact
                  <ExternalLink className="w-3 h-3 ml-1.5" />
                </a>
              </Button>
              {canManage && editorTab === "ctaBanner" && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={saving}
                  onClick={() => void onSave({ ...form, showSection: !form.showSection })}
                  className="rounded-full text-xs h-8"
                >
                  {form.showSection ? (
                    <>
                      <Eye className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                      CTA Visible
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5 mr-1 text-slate-400" />
                      CTA Hidden
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>

          {/* Section Switcher */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-brand-950/70 border border-slate-200/80 dark:border-white/10">
            <button
              type="button"
              onClick={() => switchSection("contactPage")}
              className={cn(
                "flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold transition-all",
                editorTab === "contactPage"
                  ? "bg-white dark:bg-brand-900 text-teal-700 dark:text-cyan-300 shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white",
              )}
            >
              <FileText className="w-3.5 h-3.5" />
              Contact Us Page (/contact)
            </button>
            <button
              type="button"
              onClick={() => switchSection("ctaBanner")}
              className={cn(
                "flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold transition-all",
                editorTab === "ctaBanner"
                  ? "bg-white dark:bg-brand-900 text-teal-700 dark:text-cyan-300 shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white",
              )}
            >
              <LayoutTemplate className="w-3.5 h-3.5" />
              Homepage CTA Banner
            </button>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            {editorTab === "contactPage" ? (
              <>
                {/* 1. Synced Business Contact Channels */}
                <div className="space-y-3.5 rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/75 dark:bg-brand-950/40 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-cyan-300">
                      1. Core Contact Details (Synced across /contact, Footer &amp; Site)
                    </p>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                        Phone Number *
                      </label>
                      <Input
                        required
                        disabled={!canManage || saving}
                        value={form.phone}
                        onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                        placeholder="+91 91736 12618"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                        Phone Availability Note
                      </label>
                      <Input
                        disabled={!canManage || saving}
                        value={form.phoneSubtitle}
                        onChange={(e) => setForm((f) => ({ ...f, phoneSubtitle: e.target.value }))}
                        placeholder="Available 24/7"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                        Public Email Address *
                      </label>
                      <Input
                        required
                        type="email"
                        disabled={!canManage || saving}
                        value={form.email}
                        onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                        placeholder="mufaddaldhansurawala@gmail.com"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                        Email Response Note
                      </label>
                      <Input
                        disabled={!canManage || saving}
                        value={form.emailSubtitle}
                        onChange={(e) => setForm((f) => ({ ...f, emailSubtitle: e.target.value }))}
                        placeholder="Quick response guaranteed"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      Office Address *
                    </label>
                    <Textarea
                      required
                      rows={2}
                      disabled={!canManage || saving}
                      value={form.address}
                      onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                      placeholder="Navratna Corporate Park, Sindhu Bhavan Road..."
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                        Address Landmark / Note (Optional)
                      </label>
                      <Input
                        disabled={!canManage || saving}
                        value={form.addressSubtitle}
                        onChange={(e) => setForm((f) => ({ ...f, addressSubtitle: e.target.value }))}
                        placeholder="e.g. Corporate Head Office"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                        Google Maps Link (Optional)
                      </label>
                      <Input
                        type="url"
                        disabled={!canManage || saving}
                        value={form.addressMapUrl}
                        onChange={(e) => setForm((f) => ({ ...f, addressMapUrl: e.target.value }))}
                        placeholder="https://maps.google.com/?q=..."
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                        Business / Support Hours *
                      </label>
                      <Input
                        required
                        disabled={!canManage || saving}
                        value={form.hours}
                        onChange={(e) => setForm((f) => ({ ...f, hours: e.target.value }))}
                        placeholder="Mon–Sat: 10 AM – 7 PM | Sun: 10 AM – 4 PM"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                        Hours Subtitle / Timezone Note (Optional)
                      </label>
                      <Input
                        disabled={!canManage || saving}
                        value={form.hoursSubtitle}
                        onChange={(e) => setForm((f) => ({ ...f, hoursSubtitle: e.target.value }))}
                        placeholder="e.g. IST (UTC +5:30)"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Contact Us Page Hero */}
                <div className="space-y-3 rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/75 dark:bg-brand-950/40 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-cyan-300">
                    2. Contact Page Hero Header
                  </p>
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      Page Title *
                    </label>
                    <Input
                      required
                      disabled={!canManage || saving}
                      value={form.contactHeroTitle}
                      onChange={(e) => setForm((f) => ({ ...f, contactHeroTitle: e.target.value }))}
                      placeholder="Contact Us"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      Hero Subtitle *
                    </label>
                    <Textarea
                      required
                      rows={2}
                      disabled={!canManage || saving}
                      value={form.contactHeroSubtitle}
                      onChange={(e) => setForm((f) => ({ ...f, contactHeroSubtitle: e.target.value }))}
                      placeholder="Get in touch with our engineering team..."
                    />
                  </div>
                </div>

                {/* 3. Contact Info Cards Visibility & Titles */}
                <div className="space-y-3 rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/75 dark:bg-brand-950/40 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-cyan-300">
                    3. Contact Cards Visibility &amp; Headings (/contact)
                  </p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-brand-900/50 p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-brand-950 dark:text-white inline-flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-teal-600" />
                          Phone Card
                        </span>
                        <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            disabled={!canManage || saving}
                            checked={form.showContactPhoneCard}
                            onChange={(e) =>
                              setForm((f) => ({ ...f, showContactPhoneCard: e.target.checked }))
                            }
                            className="rounded border-input accent-teal-600"
                          />
                          Show
                        </label>
                      </div>
                      <Input
                        disabled={!canManage || saving}
                        value={form.contactPhoneTitle}
                        onChange={(e) => setForm((f) => ({ ...f, contactPhoneTitle: e.target.value }))}
                        placeholder="Phone"
                      />
                    </div>

                    <div className="rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-brand-900/50 p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-brand-950 dark:text-white inline-flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-sky-600" />
                          Email Card
                        </span>
                        <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            disabled={!canManage || saving}
                            checked={form.showContactEmailCard}
                            onChange={(e) =>
                              setForm((f) => ({ ...f, showContactEmailCard: e.target.checked }))
                            }
                            className="rounded border-input accent-teal-600"
                          />
                          Show
                        </label>
                      </div>
                      <Input
                        disabled={!canManage || saving}
                        value={form.contactEmailTitle}
                        onChange={(e) => setForm((f) => ({ ...f, contactEmailTitle: e.target.value }))}
                        placeholder="Email"
                      />
                    </div>

                    <div className="rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-brand-900/50 p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-brand-950 dark:text-white inline-flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                          Address Card
                        </span>
                        <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            disabled={!canManage || saving}
                            checked={form.showContactAddressCard}
                            onChange={(e) =>
                              setForm((f) => ({ ...f, showContactAddressCard: e.target.checked }))
                            }
                            className="rounded border-input accent-teal-600"
                          />
                          Show
                        </label>
                      </div>
                      <Input
                        disabled={!canManage || saving}
                        value={form.contactAddressTitle}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, contactAddressTitle: e.target.value }))
                        }
                        placeholder="Address"
                      />
                    </div>

                    <div className="rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-brand-900/50 p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-brand-950 dark:text-white inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-amber-500" />
                          Hours Card
                        </span>
                        <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            disabled={!canManage || saving}
                            checked={form.showContactHoursCard}
                            onChange={(e) =>
                              setForm((f) => ({ ...f, showContactHoursCard: e.target.checked }))
                            }
                            className="rounded border-input accent-teal-600"
                          />
                          Show
                        </label>
                      </div>
                      <Input
                        disabled={!canManage || saving}
                        value={form.contactHoursTitle}
                        onChange={(e) => setForm((f) => ({ ...f, contactHoursTitle: e.target.value }))}
                        placeholder="Hours"
                      />
                    </div>
                  </div>
                </div>

                {/* 4. Social Channels & Contact Form Section */}
                <div className="space-y-3 rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/75 dark:bg-brand-950/40 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-cyan-300">
                    4. Social Media Bar &amp; Contact Form Copy
                  </p>

                  <div className="rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-brand-900/50 p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-brand-950 dark:text-white inline-flex items-center gap-1.5">
                        <Share2 className="w-3.5 h-3.5 text-teal-600" />
                        Social Media Channels Row
                      </span>
                      <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          disabled={!canManage || saving}
                          checked={form.showContactSocialBar}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, showContactSocialBar: e.target.checked }))
                          }
                          className="rounded border-input accent-teal-600"
                        />
                        Show on /contact
                      </label>
                    </div>
                    <Input
                      disabled={!canManage || saving}
                      value={form.contactSocialHeading}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, contactSocialHeading: e.target.value }))
                      }
                      placeholder="Follow & Connect"
                    />
                  </div>

                  <div className="rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-brand-900/50 p-3 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-brand-950 dark:text-white">
                        Inquiry Form Section
                      </span>
                      <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          disabled={!canManage || saving}
                          checked={form.showContactFormSection}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, showContactFormSection: e.target.checked }))
                          }
                          className="rounded border-input accent-teal-600"
                        />
                        Show Message Form
                      </label>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                          Form Heading *
                        </label>
                        <Input
                          disabled={!canManage || saving}
                          value={form.contactFormTitle}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, contactFormTitle: e.target.value }))
                          }
                          placeholder="Send us a Message"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                          Success Heading *
                        </label>
                        <Input
                          disabled={!canManage || saving}
                          value={form.contactSuccessTitle}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, contactSuccessTitle: e.target.value }))
                          }
                          placeholder="Message Sent Successfully!"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                        Form Subtitle
                      </label>
                      <Input
                        disabled={!canManage || saving}
                        value={form.contactFormSubtitle}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, contactFormSubtitle: e.target.value }))
                        }
                        placeholder="Have a project in mind or need assistance? Tell us what you're building."
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                        Post-Submit Confirmation Message
                      </label>
                      <Input
                        disabled={!canManage || saving}
                        value={form.contactSuccessMessage}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, contactSuccessMessage: e.target.value }))
                        }
                        placeholder="Thank you for contacting us. We'll get back to you within 24 hours."
                      />
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* CTA Banner Copy */}
                <div className="space-y-3 rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/75 dark:bg-brand-950/40 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-cyan-300">
                    1. CTA Banner Copy &amp; Buttons
                  </p>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                        Top Badge Label *
                      </label>
                      <Input
                        required
                        disabled={!canManage || saving}
                        value={form.badgeText}
                        onChange={(e) => setForm((f) => ({ ...f, badgeText: e.target.value }))}
                        placeholder="Let's Collaborate"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                        Headline *
                      </label>
                      <Input
                        required
                        disabled={!canManage || saving}
                        value={form.headline}
                        onChange={(e) => setForm((f) => ({ ...f, headline: e.target.value }))}
                        placeholder="Ready to Transform Your Business?"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                      Subtitle / Description *
                    </label>
                    <Textarea
                      required
                      rows={2}
                      disabled={!canManage || saving}
                      value={form.description}
                      onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                      placeholder="Get a free consultation and quote for your software project..."
                    />
                  </div>

                  <div className="grid sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                        Call Button Prefix
                      </label>
                      <Input
                        disabled={!canManage || saving}
                        value={form.primaryButtonLabel}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, primaryButtonLabel: e.target.value }))
                        }
                        placeholder="Call Now"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                        2nd Button Text
                      </label>
                      <Input
                        disabled={!canManage || saving}
                        value={form.secondaryButtonLabel}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, secondaryButtonLabel: e.target.value }))
                        }
                        placeholder="Send a Message"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase mb-1 text-slate-600 dark:text-slate-300">
                        2nd Button Route
                      </label>
                      <Input
                        disabled={!canManage || saving}
                        value={form.secondaryButtonHref}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, secondaryButtonHref: e.target.value }))
                        }
                        placeholder="/contact"
                      />
                    </div>
                  </div>
                </div>

                {/* 3 Contact Cards */}
                <div className="space-y-3 rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/75 dark:bg-brand-950/40 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-cyan-300">
                    2. CTA Cards (Synced with Contact Page &amp; Footer)
                  </p>

                  {/* Call Card */}
                  <div className="rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-brand-900/50 p-3 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-brand-950 dark:text-white inline-flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-teal-600" />
                        Call Card
                      </span>
                      <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.showCallCard}
                          onChange={(e) => setForm((f) => ({ ...f, showCallCard: e.target.checked }))}
                          className="rounded border-input accent-teal-600"
                        />
                        Show Card
                      </label>
                    </div>
                    <div className="grid sm:grid-cols-3 gap-2.5">
                      <Input
                        required
                        disabled={!canManage || saving}
                        value={form.phoneTitle}
                        onChange={(e) => setForm((f) => ({ ...f, phoneTitle: e.target.value }))}
                        placeholder="Card Title (Call Us)"
                      />
                      <Input
                        required
                        disabled={!canManage || saving}
                        value={form.phone}
                        onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                        placeholder="+91 91736 12618"
                      />
                      <Input
                        disabled={!canManage || saving}
                        value={form.phoneSubtitle}
                        onChange={(e) => setForm((f) => ({ ...f, phoneSubtitle: e.target.value }))}
                        placeholder="Available 24/7"
                      />
                    </div>
                  </div>

                  {/* Email Card */}
                  <div className="rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-brand-900/50 p-3 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-brand-950 dark:text-white inline-flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-amber-500" />
                        Email Card
                      </span>
                      <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.showEmailCard}
                          onChange={(e) => setForm((f) => ({ ...f, showEmailCard: e.target.checked }))}
                          className="rounded border-input accent-teal-600"
                        />
                        Show Card
                      </label>
                    </div>
                    <div className="grid sm:grid-cols-3 gap-2.5">
                      <Input
                        required
                        disabled={!canManage || saving}
                        value={form.emailTitle}
                        onChange={(e) => setForm((f) => ({ ...f, emailTitle: e.target.value }))}
                        placeholder="Card Title (Email Us)"
                      />
                      <Input
                        required
                        type="email"
                        disabled={!canManage || saving}
                        value={form.email}
                        onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                        placeholder="mufaddaldhansurawala@gmail.com"
                      />
                      <Input
                        disabled={!canManage || saving}
                        value={form.emailSubtitle}
                        onChange={(e) => setForm((f) => ({ ...f, emailSubtitle: e.target.value }))}
                        placeholder="Quick response guaranteed"
                      />
                    </div>
                  </div>

                  {/* Chat Card */}
                  <div className="rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-brand-900/50 p-3 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-brand-950 dark:text-white inline-flex items-center gap-1.5">
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                        Live Chat Card
                      </span>
                      <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.showChatCard}
                          onChange={(e) => setForm((f) => ({ ...f, showChatCard: e.target.checked }))}
                          className="rounded border-input accent-teal-600"
                        />
                        Show Card
                      </label>
                    </div>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      <Input
                        required
                        disabled={!canManage || saving}
                        value={form.chatTitle}
                        onChange={(e) => setForm((f) => ({ ...f, chatTitle: e.target.value }))}
                        placeholder="Live Chat"
                      />
                      <Input
                        required
                        disabled={!canManage || saving}
                        value={form.chatValue}
                        onChange={(e) => setForm((f) => ({ ...f, chatValue: e.target.value }))}
                        placeholder="Instant Support"
                      />
                      <Input
                        disabled={!canManage || saving}
                        value={form.chatSubtitle}
                        onChange={(e) => setForm((f) => ({ ...f, chatSubtitle: e.target.value }))}
                        placeholder="Chat with our experts"
                      />
                      <Input
                        disabled={!canManage || saving}
                        value={form.chatHref}
                        onChange={(e) => setForm((f) => ({ ...f, chatHref: e.target.value }))}
                        placeholder="/contact"
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            {canManage && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-full bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 text-white font-semibold h-11"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {saving ? "Saving..." : "Save Contact & CTA Settings"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={saving}
                  onClick={() => void handleResetDefaults()}
                  className="rounded-full h-11 text-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                  Reset Defaults
                </Button>
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Right Column: Live Visual Preview Switcher */}
      <div className="lg:col-span-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-lg bg-slate-100 dark:bg-brand-900/70 p-0.5 border border-slate-200 dark:border-white/10">
            <button
              type="button"
              onClick={() => setPreviewTab("contactPage")}
              className={cn(
                "px-2.5 py-1 rounded-md text-[11px] font-bold transition-all",
                previewTab === "contactPage"
                  ? "bg-white dark:bg-brand-800 text-teal-700 dark:text-cyan-300 shadow-xs"
                  : "text-slate-600 dark:text-slate-300",
              )}
            >
              /contact Page
            </button>
            <button
              type="button"
              onClick={() => setPreviewTab("ctaBanner")}
              className={cn(
                "px-2.5 py-1 rounded-md text-[11px] font-bold transition-all",
                previewTab === "ctaBanner"
                  ? "bg-white dark:bg-brand-800 text-teal-700 dark:text-cyan-300 shadow-xs"
                  : "text-slate-600 dark:text-slate-300",
              )}
            >
              CTA Banner
            </button>
          </div>
          {previewTab === "ctaBanner" ? (
            <Badge className={form.showSection ? "bg-emerald-600 text-white border-0" : "bg-slate-400 text-white border-0"}>
              {form.showSection ? "Active on Site" : "Hidden on Site"}
            </Badge>
          ) : (
            <Badge className="bg-teal-600 text-white border-0">Live /contact Preview</Badge>
          )}
        </div>

        {previewTab === "contactPage" ? (
          <Card className="overflow-hidden border border-teal-200/80 dark:border-white/10 shadow-xl bg-white dark:bg-brand-900/70">
            {/* Hero preview */}
            <div className="bg-gradient-to-br from-brand-50 via-brand-100 to-brand-200 dark:from-brand-950 dark:via-brand-900 dark:to-brand-800 px-5 py-6 text-center border-b border-teal-200/60 dark:border-white/10">
              <h4 className="text-xl font-extrabold text-brand-950 dark:text-white">
                {form.contactHeroTitle}
              </h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed line-clamp-3">
                {form.contactHeroSubtitle}
              </p>
            </div>

            <CardContent className="p-4 space-y-4">
              {/* Contact Cards Preview */}
              <div className="grid grid-cols-2 gap-2.5">
                {form.showContactPhoneCard && (
                  <div className="rounded-xl border border-teal-200/70 dark:border-white/10 bg-slate-50/70 dark:bg-brand-950/60 p-3 text-center">
                    <div className="w-7 h-7 bg-gradient-to-br from-teal-600 to-cyan-500 rounded-lg flex items-center justify-center mx-auto mb-1.5">
                      <Phone className="w-3.5 h-3.5 text-white" />
                    </div>
                    <p className="text-[11px] font-bold text-slate-900 dark:text-white">
                      {form.contactPhoneTitle}
                    </p>
                    <p className="text-[10px] font-medium text-teal-700 dark:text-cyan-300 truncate">
                      {form.phone}
                    </p>
                    {form.phoneSubtitle && (
                      <p className="text-[9px] text-slate-500 truncate">{form.phoneSubtitle}</p>
                    )}
                  </div>
                )}

                {form.showContactEmailCard && (
                  <div className="rounded-xl border border-teal-200/70 dark:border-white/10 bg-slate-50/70 dark:bg-brand-950/60 p-3 text-center">
                    <div className="w-7 h-7 bg-gradient-to-br from-cyan-600 to-sky-500 rounded-lg flex items-center justify-center mx-auto mb-1.5">
                      <Mail className="w-3.5 h-3.5 text-white" />
                    </div>
                    <p className="text-[11px] font-bold text-slate-900 dark:text-white">
                      {form.contactEmailTitle}
                    </p>
                    <p className="text-[10px] font-medium text-teal-700 dark:text-cyan-300 truncate">
                      {cleanPreviewEmail}
                    </p>
                    {form.emailSubtitle && (
                      <p className="text-[9px] text-slate-500 truncate">{form.emailSubtitle}</p>
                    )}
                  </div>
                )}

                {form.showContactAddressCard && (
                  <div className="rounded-xl border border-teal-200/70 dark:border-white/10 bg-slate-50/70 dark:bg-brand-950/60 p-3 text-center">
                    <div className="w-7 h-7 bg-gradient-to-br from-emerald-600 to-teal-500 rounded-lg flex items-center justify-center mx-auto mb-1.5">
                      <MapPin className="w-3.5 h-3.5 text-white" />
                    </div>
                    <p className="text-[11px] font-bold text-slate-900 dark:text-white">
                      {form.contactAddressTitle}
                    </p>
                    <p className="text-[10px] text-slate-600 dark:text-slate-300 line-clamp-2">
                      {form.address}
                    </p>
                    {cleanPreviewMapUrl && (
                      <span className="inline-block text-[9px] font-semibold text-teal-700 dark:text-cyan-300 mt-0.5">
                        View on Map ↗
                      </span>
                    )}
                  </div>
                )}

                {form.showContactHoursCard && (
                  <div className="rounded-xl border border-teal-200/70 dark:border-white/10 bg-slate-50/70 dark:bg-brand-950/60 p-3 text-center">
                    <div className="w-7 h-7 bg-gradient-to-br from-amber-500 to-orange-500 rounded-lg flex items-center justify-center mx-auto mb-1.5">
                      <Clock className="w-3.5 h-3.5 text-white" />
                    </div>
                    <p className="text-[11px] font-bold text-slate-900 dark:text-white">
                      {form.contactHoursTitle}
                    </p>
                    <p className="text-[10px] text-slate-600 dark:text-slate-300 line-clamp-2">
                      {form.hours}
                    </p>
                    {form.hoursSubtitle && (
                      <p className="text-[9px] text-slate-500 truncate">{form.hoursSubtitle}</p>
                    )}
                  </div>
                )}
              </div>

              {form.showContactSocialBar && (
                <div className="rounded-lg border border-dashed border-teal-300/70 dark:border-white/15 px-3 py-2 text-center text-[11px] font-semibold text-teal-700 dark:text-cyan-300">
                  {form.contactSocialHeading} · Social Icons Bar
                </div>
              )}

              {form.showContactFormSection && (
                <div className="rounded-xl border border-teal-200/70 dark:border-white/10 bg-slate-50/80 dark:bg-brand-950/50 p-3.5 text-center space-y-1">
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    {form.contactFormTitle}
                  </p>
                  {form.contactFormSubtitle && (
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      {form.contactFormSubtitle}
                    </p>
                  )}
                  <div className="pt-1.5 text-[9px] text-emerald-700 dark:text-emerald-300">
                    Thank-you: &ldquo;{form.contactSuccessTitle}&rdquo;
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card className="overflow-hidden border border-teal-400/30 shadow-xl bg-gradient-to-br from-brand-900 via-teal-800 to-cyan-900 text-white">
            <CardContent className="p-6 text-center space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[10px] font-bold uppercase tracking-widest text-teal-100">
                <Sparkles className="w-3 h-3 text-amber-300" />
                {form.badgeText}
              </div>

              <h4 className="text-xl font-extrabold leading-tight">{form.headline}</h4>
              <p className="text-xs text-teal-50/85 leading-relaxed">{form.description}</p>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-white text-brand-950 px-3.5 py-2 text-xs font-bold shadow">
                  <Phone className="w-3.5 h-3.5 text-teal-600" />
                  {form.primaryButtonLabel}: {form.phone}
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-white/10 border border-white/25 px-3.5 py-2 text-xs font-semibold">
                  {form.secondaryButtonLabel}
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                {form.showCallCard && (
                  <div className="rounded-xl bg-white/[0.08] border border-white/15 p-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-cyan-400 flex items-center justify-center mx-auto mb-1.5">
                      <Phone className="w-4 h-4 text-white" />
                    </div>
                    <p className="text-xs font-bold">{form.phoneTitle}</p>
                    <p className="text-[11px] text-teal-100 truncate">{form.phone}</p>
                    <p className="text-[10px] text-teal-200/75 truncate">{form.phoneSubtitle}</p>
                  </div>
                )}

                {form.showEmailCard && (
                  <div className="rounded-xl bg-white/[0.08] border border-white/15 p-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center mx-auto mb-1.5">
                      <Mail className="w-4 h-4 text-white" />
                    </div>
                    <p className="text-xs font-bold">{form.emailTitle}</p>
                    <p className="text-[11px] text-teal-100 truncate">{cleanPreviewEmail}</p>
                    <p className="text-[10px] text-teal-200/75 truncate">{form.emailSubtitle}</p>
                  </div>
                )}

                {form.showChatCard && (
                  <div className="rounded-xl bg-white/[0.08] border border-white/15 p-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center mx-auto mb-1.5">
                      <MessageCircle className="w-4 h-4 text-white" />
                    </div>
                    <p className="text-xs font-bold">{form.chatTitle}</p>
                    <p className="text-[11px] text-teal-100 truncate">{form.chatValue}</p>
                    <p className="text-[10px] text-teal-200/75 truncate">{form.chatSubtitle}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
