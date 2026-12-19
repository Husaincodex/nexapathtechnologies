"use client"

import { ContactForm } from "@/components/contact-form"
import { SocialLinksBar } from "@/components/social-links-bar"
import { Card, CardContent } from "@/components/ui/card"
import { Phone, Mail, MapPin, Clock, ExternalLink } from "lucide-react"
import {
  defaultCtaContactConfig,
  formatTelHref,
  mergeCtaContactConfig,
  sanitizeEmailAddress,
  sanitizeMapUrl,
} from "@/lib/cta-contact"
import { useCmsData } from "@/lib/use-cms"

export default function ContactPage() {
  const { data } = useCmsData()
  const cfg = mergeCtaContactConfig(data.ctaContact)
  const cleanEmail = sanitizeEmailAddress(cfg.email)
  const telHref = formatTelHref(cfg.phone)
  const mapHref = sanitizeMapUrl(cfg.addressMapUrl)

  const showPhone = cfg.showContactPhoneCard !== false
  const showEmail = cfg.showContactEmailCard !== false
  const showAddress = cfg.showContactAddressCard !== false
  const showHours = cfg.showContactHoursCard !== false
  const visibleCardCount =
    Number(showPhone) + Number(showEmail) + Number(showAddress) + Number(showHours)

  const cardsGridClass =
    visibleCardCount === 1
      ? "grid grid-cols-1 max-w-md mx-auto gap-5 sm:gap-6 mb-12 sm:mb-16"
      : visibleCardCount === 2
        ? "grid grid-cols-1 sm:grid-cols-2 max-w-3xl mx-auto gap-5 sm:gap-6 mb-12 sm:mb-16"
        : visibleCardCount === 3
          ? "grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6 mb-12 sm:mb-16"
          : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 mb-12 sm:mb-16"

  return (
    <div className="min-h-screen pt-16 overflow-x-hidden">
      {/* Hero Section */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-brand-50 via-brand-100 to-brand-200 dark:from-brand-950 dark:via-brand-900 dark:to-brand-800">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
            <span className="bg-gradient-to-r from-brand-950 via-brand-800 to-brand-700 dark:from-white dark:via-brand-100 dark:to-brand-200 bg-clip-text text-transparent">
              {cfg.contactHeroTitle || defaultCtaContactConfig.contactHeroTitle}
            </span>
          </h1>
          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
            {cfg.contactHeroSubtitle || defaultCtaContactConfig.contactHeroSubtitle}
          </p>
        </div>
      </section>

      {/* Contact Information */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {visibleCardCount > 0 && (
            <div className={cardsGridClass}>
              {showPhone && (
                <Card className="text-center bg-white/75 dark:bg-brand-900/55 backdrop-blur-sm border border-teal-200/70 dark:border-white/15 hover:shadow-lg transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 bg-gradient-to-br from-teal-600 to-cyan-500 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-md">
                      <Phone className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2">
                      {cfg.contactPhoneTitle || "Phone"}
                    </h3>
                    <a
                      href={telHref}
                      className="text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-cyan-300 font-medium transition-colors"
                    >
                      {cfg.phone}
                    </a>
                    {cfg.phoneSubtitle && (
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        {cfg.phoneSubtitle}
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}

              {showEmail && (
                <Card className="text-center bg-white/75 dark:bg-brand-900/55 backdrop-blur-sm border border-teal-200/70 dark:border-white/15 hover:shadow-lg transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 bg-gradient-to-br from-cyan-600 to-sky-500 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-md">
                      <Mail className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2">
                      {cfg.contactEmailTitle || "Email"}
                    </h3>
                    <a
                      href={`mailto:${cleanEmail}`}
                      className="text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-cyan-300 break-all font-medium transition-colors"
                    >
                      {cleanEmail}
                    </a>
                    {cfg.emailSubtitle && (
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        {cfg.emailSubtitle}
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}

              {showAddress && (
                <Card className="text-center bg-white/75 dark:bg-brand-900/55 backdrop-blur-sm border border-teal-200/70 dark:border-white/15 hover:shadow-lg transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-600 to-teal-500 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-md">
                      <MapPin className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2">
                      {cfg.contactAddressTitle || "Address"}
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                      {cfg.address || defaultCtaContactConfig.address}
                    </p>
                    {cfg.addressSubtitle && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                        {cfg.addressSubtitle}
                      </p>
                    )}
                    {mapHref && (
                      <a
                        href={mapHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-cyan-300 hover:underline mt-2.5"
                      >
                        View on Map
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </CardContent>
                </Card>
              )}

              {showHours && (
                <Card className="text-center bg-white/75 dark:bg-brand-900/55 backdrop-blur-sm border border-teal-200/70 dark:border-white/15 hover:shadow-lg transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-md">
                      <Clock className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2">
                      {cfg.contactHoursTitle || "Hours"}
                    </h3>
                    <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                      {cfg.hours || defaultCtaContactConfig.hours}
                    </p>
                    {cfg.hoursSubtitle && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                        {cfg.hoursSubtitle}
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Live Admin-Managed Social Media Channels */}
          {cfg.showContactSocialBar !== false && (
            <SocialLinksBar
              variant="pill"
              heading={cfg.contactSocialHeading || "Follow & Connect"}
              className="mb-10 sm:mb-12"
            />
          )}

          {/* Contact Form */}
          {cfg.showContactFormSection !== false && (
            <div className="max-w-4xl mx-auto">
              <Card className="bg-white/80 dark:bg-brand-900/60 backdrop-blur-sm border border-teal-200/70 dark:border-white/15 shadow-xl">
                <CardContent className="p-6 sm:p-8">
                  <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                      {cfg.contactFormTitle || defaultCtaContactConfig.contactFormTitle}
                    </h2>
                    {cfg.contactFormSubtitle && (
                      <p className="text-slate-600 dark:text-slate-300">
                        {cfg.contactFormSubtitle}
                      </p>
                    )}
                  </div>
                  <ContactForm
                    successTitle={cfg.contactSuccessTitle}
                    successMessage={cfg.contactSuccessMessage}
                  />
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
