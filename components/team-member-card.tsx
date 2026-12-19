import type { HTMLAttributes, ReactNode } from "react"
import Link from "next/link"
import { Mail } from "lucide-react"
import { SocialPlatformIcon } from "@/components/social-icons"
import { normalizeExternalUrl } from "@/lib/projects"
import { getTeamCardTheme, type TeamMember } from "@/lib/team"
import { cn } from "@/lib/utils"

type TeamMemberCardProps = HTMLAttributes<HTMLElement> & {
  member: Pick<TeamMember, "name" | "designation" | "bio" | "photo" | "linkedinUrl" | "cardTheme">
  index: number
  isPreview?: boolean
  disableImageDrag?: boolean
  topLeftBadge?: ReactNode
  adminFooter?: ReactNode
}

/**
 * Centered gradient-framed team member portrait card used across About/Team and Admin preview/roster.
 */
export function TeamMemberCard({
  member,
  index,
  isPreview = false,
  disableImageDrag = false,
  topLeftBadge,
  adminFooter,
  className,
  style,
  ...rest
}: TeamMemberCardProps) {
  const theme = getTeamCardTheme(index, member.cardTheme)
  const linkedinHref = normalizeExternalUrl(member.linkedinUrl)
  const hasValidLinkedin = Boolean(linkedinHref && /^https?:\/\//i.test(linkedinHref))

  const socialIconClass =
    "inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/20 hover:bg-white text-white hover:text-brand-950 border border-white/30 backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 shadow-sm"

  return (
    <article
      {...rest}
      style={{
        ...style,
        backgroundImage: theme.cardBackground,
        borderColor: theme.borderColor,
        boxShadow: `0 12px 28px -10px ${theme.shadowColor}`,
      }}
      className={cn(
        "group h-full flex flex-col rounded-[22px] overflow-hidden border-[1.5px] transition-all duration-300",
        !isPreview && !adminFooter && "hover:-translate-y-1.5",
        className,
      )}
    >
      {/* Top Studio Portrait Box with Curved Bottom Seam */}
      <div
        style={{ borderBottomColor: theme.imageBorderColor }}
        className="relative aspect-[4/4.3] w-full overflow-hidden rounded-b-[20px] bg-[#F5F7FA] dark:bg-[#071D26] border-b-[1.5px]"
      >
        <img
          src={member.photo || "/placeholder-user.jpg"}
          alt={member.name || "Team member"}
          loading="lazy"
          decoding="async"
          className={cn(
            "w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]",
            disableImageDrag && "pointer-events-none select-none",
          )}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/[0.06] to-transparent dark:from-black/25"
        />
        {topLeftBadge && <div className="absolute top-2.5 left-2.5 z-10">{topLeftBadge}</div>}
      </div>

      {/* Bottom Centered Gradient Identity Footer */}
      <div className="flex-1 flex flex-col items-center justify-between text-center px-4 sm:px-5 pt-4 pb-4 sm:pb-5 text-white">
        <div className="w-full min-w-0">
          <h3 className="text-base sm:text-[17px] font-extrabold tracking-tight text-white leading-snug truncate">
            {member.name}
          </h3>
          {member.designation?.trim() && (
            <p className="mt-0.5 text-xs sm:text-[13px] font-medium text-white/90 leading-snug line-clamp-2">
              {member.designation}
            </p>
          )}
          {member.bio?.trim() && (
            <p className="mt-1.5 text-[11px] text-white/80 leading-relaxed line-clamp-2">
              {member.bio}
            </p>
          )}
        </div>

        <div className="mt-3.5 flex items-center justify-center gap-2.5">
          {hasValidLinkedin &&
            (isPreview || adminFooter ? (
              <span
                title={linkedinHref}
                aria-label={`${member.name} LinkedIn configured`}
                className={socialIconClass}
              >
                <SocialPlatformIcon platform="linkedin" className="w-3.5 h-3.5" />
              </span>
            ) : (
              <Link
                href={linkedinHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${member.name} on LinkedIn`}
                className={socialIconClass}
              >
                <SocialPlatformIcon platform="linkedin" className="w-3.5 h-3.5" />
              </Link>
            ))}

          {isPreview || adminFooter ? (
            <span aria-hidden="true" className={socialIconClass}>
              <Mail className="w-3.5 h-3.5" />
            </span>
          ) : (
            <Link
              href="/contact"
              aria-label={`Connect with ${member.name}`}
              className={socialIconClass}
            >
              <Mail className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        {adminFooter && (
          <div className="mt-3.5 pt-3 border-t border-white/20 w-full">{adminFooter}</div>
        )}
      </div>
    </article>
  )
}
