"use client"

import { SocialPlatformIcon } from "@/components/social-icons"
import { defaultSocialLinks, sanitizeSocialHref, type SocialLinkItem } from "@/lib/social-links"
import { useCmsData } from "@/lib/use-cms"
import { cn } from "@/lib/utils"

type SocialLinksBarProps = {
  variant?: "icon" | "pill"
  heading?: string
  items?: SocialLinkItem[]
  className?: string
  linkClassName?: string
}

export function SocialLinksBar({
  variant = "icon",
  heading,
  items,
  className,
  linkClassName,
}: SocialLinksBarProps) {
  const { data } = useCmsData()
  const source = items ?? data.socialLinks ?? defaultSocialLinks
  const activeLinks = source
    .map((item) => ({
      ...item,
      safeHref: sanitizeSocialHref(item.url),
    }))
    .filter((item) => item.enabled && Boolean(item.safeHref))

  if (activeLinks.length === 0) {
    return null
  }

  return (
    <div className={className}>
      {heading && (
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-700 dark:text-cyan-400 mb-3 text-center">
          {heading}
        </p>
      )}
      <div
        className={cn(
          "flex flex-wrap items-center gap-2.5",
          variant === "pill" && "justify-center",
        )}
      >
        {activeLinks.map((item) =>
          variant === "pill" ? (
            <a
              key={item.id}
              href={item.safeHref}
              target={item.safeHref.startsWith("http") ? "_blank" : undefined}
              rel={item.safeHref.startsWith("http") ? "noopener noreferrer" : undefined}
              aria-label={`Nexapath Technologies on ${item.label}`}
              className={cn(
                "group inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/90 dark:bg-brand-900/65 border border-teal-200/80 dark:border-white/15 hover:bg-gradient-to-r hover:from-teal-600 hover:to-cyan-500 hover:border-transparent text-xs sm:text-sm font-semibold text-teal-800 dark:text-teal-200 hover:text-white transition-all duration-300 hover:-translate-y-0.5 shadow-sm",
                linkClassName,
              )}
            >
              <SocialPlatformIcon platform={item.platform} className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </a>
          ) : (
            <a
              key={item.id}
              href={item.safeHref}
              target={item.safeHref.startsWith("http") ? "_blank" : undefined}
              rel={item.safeHref.startsWith("http") ? "noopener noreferrer" : undefined}
              title={item.label}
              aria-label={`Nexapath Technologies on ${item.label}`}
              className={cn(
                "w-10 h-10 rounded-xl bg-white/90 dark:bg-white/[0.06] border border-teal-200/80 dark:border-white/15 hover:bg-gradient-to-br hover:from-teal-600 hover:to-cyan-500 hover:border-transparent flex items-center justify-center text-teal-700 dark:text-teal-200 hover:text-white transition-all duration-300 hover:-translate-y-0.5 shadow-sm",
                linkClassName,
              )}
            >
              <SocialPlatformIcon platform={item.platform} className="w-4 h-4" />
            </a>
          ),
        )}
      </div>
    </div>
  )
}
