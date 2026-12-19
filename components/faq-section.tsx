"use client"

import { useState } from "react"
import { ChevronDown, HelpCircle } from "lucide-react"
import { Reveal } from "@/components/reveal"
import { mergeSiteSectionsConfig } from "@/lib/site-sections"
import { useCmsData } from "@/lib/use-cms"
import { cn } from "@/lib/utils"

export function FaqSection() {
  const [open, setOpen] = useState<number | null>(0)
  const { data } = useCmsData()
  const faqCfg = mergeSiteSectionsConfig(data.siteSections).faq

  if (faqCfg.showSection === false || faqCfg.items.length === 0) {
    return null
  }

  const faqs = faqCfg.items

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  }

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white via-slate-50 to-teal-50/40 px-4 py-24 dark:from-[#071B24] dark:via-brand-950 dark:to-[#06161E] sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="pointer-events-none absolute left-0 top-20 h-80 w-80 rounded-full bg-teal-500/10 blur-3xl" />

      <div className="relative mx-auto max-w-3xl">
        <Reveal className="mb-12 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1.5 dark:border-teal-400/25 dark:bg-brand-900">
            <HelpCircle className="h-3.5 w-3.5 text-teal-600 dark:text-cyan-400" />
            <span className="text-xs font-bold uppercase tracking-widest text-teal-700 dark:text-teal-300">
              {faqCfg.badgeText}
            </span>
          </div>
          <h2 className="mb-3 text-3xl font-extrabold tracking-tight md:text-4xl lg:text-5xl">
            <span className="bg-gradient-to-r from-brand-950 via-teal-800 to-cyan-600 bg-clip-text text-transparent dark:from-white dark:via-teal-200 dark:to-cyan-400">
              {faqCfg.title}
            </span>
          </h2>
          {faqCfg.subtitle && (
            <p className="text-lg text-slate-600 dark:text-slate-300">
              {faqCfg.subtitle}
            </p>
          )}
        </Reveal>

        <div className="space-y-3">
          {faqs.map((item, i) => {
            const isOpen = open === i
            return (
              <Reveal key={item.id} delay={i * 60}>
                <div
                  className={cn(
                    "overflow-hidden rounded-2xl border bg-white/90 backdrop-blur-md transition-all duration-300 dark:bg-brand-900/50",
                    isOpen
                      ? "border-teal-400/60 shadow-lg shadow-teal-600/10 dark:border-cyan-400/50"
                      : "border-slate-200/80 hover:border-teal-300 dark:border-white/10",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                  >
                    <span className="text-base font-bold text-brand-950 dark:text-white sm:text-lg">
                      {item.q}
                    </span>
                    <span
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-300",
                        isOpen
                          ? "rotate-180 bg-gradient-to-r from-teal-600 to-cyan-500 text-white"
                          : "bg-teal-50 text-teal-700 dark:bg-white/10 dark:text-teal-300",
                      )}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </span>
                  </button>

                  <div
                    className={cn(
                      "grid transition-all duration-300 ease-out",
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                    )}
                  >
                    <div className="overflow-hidden">
                      <p className="px-5 pb-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:px-6 sm:text-base">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
