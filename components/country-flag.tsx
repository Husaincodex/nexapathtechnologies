"use client"

import { Globe } from "lucide-react"
import { sanitizeCustomFlagUrl, type CountryFlagCode } from "@/lib/world-clocks"
import { cn } from "@/lib/utils"

function StarDot({ cx, cy, r = 0.85, fill = "#FFFFFF" }: { cx: number; cy: number; r?: number; fill?: string }) {
  return <circle cx={cx} cy={cy} r={r} fill={fill} />
}

export function CountryFlag({
  flagCode,
  customFlagUrl,
  label = "Country flag",
  className,
}: {
  flagCode: CountryFlagCode
  customFlagUrl?: string
  label?: string
  className?: string
}) {
  const frameClass = cn(
    "w-7 h-[18px] rounded-[4px] overflow-hidden ring-1 ring-black/15 dark:ring-white/20 shadow-xs shrink-0",
    className,
  )

  if (flagCode === "custom") {
    const safeSrc = sanitizeCustomFlagUrl(customFlagUrl)
    if (safeSrc) {
      return (
        <img
          src={safeSrc}
          alt={label}
          className={cn(frameClass, "object-cover bg-white dark:bg-brand-950")}
        />
      )
    }
    return (
      <span
        aria-hidden="true"
        className={cn(
          frameClass,
          "inline-flex items-center justify-center bg-gradient-to-br from-teal-600 to-cyan-500 text-white",
        )}
      >
        <Globe className="w-3 h-3" />
      </span>
    )
  }

  switch (flagCode) {
    case "kw":
      return (
        <svg viewBox="0 0 36 24" aria-hidden="true" className={frameClass}>
          <rect width="36" height="8" y="0" fill="#007A3D" />
          <rect width="36" height="8" y="8" fill="#FFFFFF" />
          <rect width="36" height="8" y="16" fill="#CE1126" />
          <polygon points="0,0 10.5,8 10.5,16 0,24" fill="#111111" />
        </svg>
      )

    case "in":
      return (
        <svg viewBox="0 0 36 24" aria-hidden="true" className={frameClass}>
          <rect width="36" height="8" y="0" fill="#FF9933" />
          <rect width="36" height="8" y="8" fill="#FFFFFF" />
          <rect width="36" height="8" y="16" fill="#138808" />
          <circle cx="18" cy="12" r="3" fill="none" stroke="#000080" strokeWidth="0.85" />
          <circle cx="18" cy="12" r="0.65" fill="#000080" />
          {Array.from({ length: 12 }, (_, idx) => {
            const angle = (idx * 30 * Math.PI) / 180
            return (
              <line
                key={idx}
                x1="18"
                y1="12"
                x2={(18 + Math.cos(angle) * 2.75).toFixed(2)}
                y2={(12 + Math.sin(angle) * 2.75).toFixed(2)}
                stroke="#000080"
                strokeWidth="0.4"
              />
            )
          })}
        </svg>
      )

    case "ae":
      return (
        <svg viewBox="0 0 36 24" aria-hidden="true" className={frameClass}>
          <rect width="9" height="24" x="0" y="0" fill="#FF0000" />
          <rect width="27" height="8" x="9" y="0" fill="#00732F" />
          <rect width="27" height="8" x="9" y="8" fill="#FFFFFF" />
          <rect width="27" height="8" x="9" y="16" fill="#111111" />
        </svg>
      )

    case "sa":
      return (
        <svg viewBox="0 0 36 24" aria-hidden="true" className={frameClass}>
          <rect width="36" height="24" fill="#006C35" />
          <rect x="9" y="8" width="18" height="2.4" rx="1" fill="#FFFFFF" opacity="0.92" />
          <rect x="11" y="11.5" width="14" height="1.6" rx="0.8" fill="#FFFFFF" opacity="0.85" />
          <rect x="9" y="15.5" width="18" height="1.4" rx="0.7" fill="#FFFFFF" />
          <polygon points="9,15.5 7.5,16.2 9,16.9" fill="#FFFFFF" />
        </svg>
      )

    case "qa":
      return (
        <svg viewBox="0 0 36 24" aria-hidden="true" className={frameClass}>
          <rect width="36" height="24" fill="#8A1538" />
          <polygon
            points="0,0 11,0 14,1.5 11,3 14,4.5 11,6 14,7.5 11,9 14,10.5 11,12 14,13.5 11,15 14,16.5 11,18 14,19.5 11,21 14,22.5 11,24 0,24"
            fill="#FFFFFF"
          />
        </svg>
      )

    case "bh":
      return (
        <svg viewBox="0 0 36 24" aria-hidden="true" className={frameClass}>
          <rect width="36" height="24" fill="#CE1126" />
          <polygon
            points="0,0 10,0 13.5,2.4 10,4.8 13.5,7.2 10,9.6 13.5,12 10,14.4 13.5,16.8 10,19.2 13.5,21.6 10,24 0,24"
            fill="#FFFFFF"
          />
        </svg>
      )

    case "om":
      return (
        <svg viewBox="0 0 36 24" aria-hidden="true" className={frameClass}>
          <rect width="36" height="8" y="0" fill="#FFFFFF" />
          <rect width="36" height="8" y="8" fill="#DB161B" />
          <rect width="36" height="8" y="16" fill="#008000" />
          <rect width="9" height="24" x="0" y="0" fill="#DB161B" />
          <circle cx="4.5" cy="5.5" r="2.1" fill="none" stroke="#FFFFFF" strokeWidth="0.9" />
          <line x1="2.7" y1="7.3" x2="6.3" y2="3.7" stroke="#FFFFFF" strokeWidth="0.8" />
          <line x1="2.7" y1="3.7" x2="6.3" y2="7.3" stroke="#FFFFFF" strokeWidth="0.8" />
        </svg>
      )

    case "gb":
      return (
        <svg viewBox="0 0 36 24" aria-hidden="true" className={frameClass}>
          <rect width="36" height="24" fill="#012169" />
          <line x1="0" y1="0" x2="36" y2="24" stroke="#FFFFFF" strokeWidth="4.4" />
          <line x1="36" y1="0" x2="0" y2="24" stroke="#FFFFFF" strokeWidth="4.4" />
          <line x1="0" y1="0" x2="36" y2="24" stroke="#C8102E" strokeWidth="2.1" />
          <line x1="36" y1="0" x2="0" y2="24" stroke="#C8102E" strokeWidth="2.1" />
          <rect x="14.5" y="0" width="7" height="24" fill="#FFFFFF" />
          <rect x="0" y="8.5" width="36" height="7" fill="#FFFFFF" />
          <rect x="15.7" y="0" width="4.6" height="24" fill="#C8102E" />
          <rect x="0" y="9.7" width="36" height="4.6" fill="#C8102E" />
        </svg>
      )

    case "us":
      return (
        <svg viewBox="0 0 36 24" aria-hidden="true" className={frameClass}>
          <rect width="36" height="24" fill="#FFFFFF" />
          {[0, 4, 8, 12, 16, 20].map((yPos) => (
            <rect key={yPos} width="36" height="2.2" y={yPos} fill="#B22234" />
          ))}
          <rect width="16" height="13.2" x="0" y="0" fill="#3C3B6E" />
          <StarDot cx={3} cy={3} />
          <StarDot cx={7.5} cy={3} />
          <StarDot cx={12} cy={3} />
          <StarDot cx={5.2} cy={6.5} />
          <StarDot cx={9.8} cy={6.5} />
          <StarDot cx={3} cy={10} />
          <StarDot cx={7.5} cy={10} />
          <StarDot cx={12} cy={10} />
        </svg>
      )

    case "ca":
      return (
        <svg viewBox="0 0 36 24" aria-hidden="true" className={frameClass}>
          <rect width="9" height="24" x="0" fill="#D80621" />
          <rect width="18" height="24" x="9" fill="#FFFFFF" />
          <rect width="9" height="24" x="27" fill="#D80621" />
          <polygon
            points="18,4.5 19.6,8.5 22.8,7.8 21.4,11 23.6,12.4 20.4,14.5 20.9,16.5 18.6,15.8 18.6,19.5 17.4,19.5 17.4,15.8 15.1,16.5 15.6,14.5 12.4,12.4 14.6,11 13.2,7.8 16.4,8.5"
            fill="#D80621"
          />
        </svg>
      )

    case "sg":
      return (
        <svg viewBox="0 0 36 24" aria-hidden="true" className={frameClass}>
          <rect width="36" height="12" y="0" fill="#EF3340" />
          <rect width="36" height="12" y="12" fill="#FFFFFF" />
          <circle cx="8" cy="6" r="4" fill="#FFFFFF" />
          <circle cx="9.6" cy="6" r="3.4" fill="#EF3340" />
          <StarDot cx={12.5} cy={4} r={0.75} />
          <StarDot cx={14.5} cy={5.8} r={0.75} />
          <StarDot cx={13.5} cy={8.1} r={0.75} />
          <StarDot cx={11} cy={8.1} r={0.75} />
        </svg>
      )

    case "de":
      return (
        <svg viewBox="0 0 36 24" aria-hidden="true" className={frameClass}>
          <rect width="36" height="8" y="0" fill="#111111" />
          <rect width="36" height="8" y="8" fill="#DD0000" />
          <rect width="36" height="8" y="16" fill="#FFCE00" />
        </svg>
      )

    case "fr":
      return (
        <svg viewBox="0 0 36 24" aria-hidden="true" className={frameClass}>
          <rect width="12" height="24" x="0" fill="#0055A4" />
          <rect width="12" height="24" x="12" fill="#FFFFFF" />
          <rect width="12" height="24" x="24" fill="#EF4135" />
        </svg>
      )

    case "nl":
      return (
        <svg viewBox="0 0 36 24" aria-hidden="true" className={frameClass}>
          <rect width="36" height="8" y="0" fill="#AE1C28" />
          <rect width="36" height="8" y="8" fill="#FFFFFF" />
          <rect width="36" height="8" y="16" fill="#21468B" />
        </svg>
      )

    case "au":
      return (
        <svg viewBox="0 0 36 24" aria-hidden="true" className={frameClass}>
          <rect width="36" height="24" fill="#00008B" />
          <rect width="16" height="12" fill="#012169" />
          <line x1="0" y1="0" x2="16" y2="12" stroke="#FFFFFF" strokeWidth="2.2" />
          <line x1="16" y1="0" x2="0" y2="12" stroke="#FFFFFF" strokeWidth="2.2" />
          <rect x="6.6" y="0" width="2.8" height="12" fill="#FFFFFF" />
          <rect x="0" y="4.6" width="16" height="2.8" fill="#FFFFFF" />
          <rect x="7.2" y="0" width="1.6" height="12" fill="#C8102E" />
          <rect x="0" y="5.2" width="16" height="1.6" fill="#C8102E" />
          <StarDot cx={8} cy={18} r={1.8} />
          <StarDot cx={27} cy={6} r={1.1} />
          <StarDot cx={31} cy={10} r={1.1} />
          <StarDot cx={24} cy={11} r={1.1} />
          <StarDot cx={28} cy={17} r={1.2} />
        </svg>
      )

    case "jp":
      return (
        <svg viewBox="0 0 36 24" aria-hidden="true" className={frameClass}>
          <rect width="36" height="24" fill="#FFFFFF" />
          <circle cx="18" cy="12" r="6" fill="#BC002D" />
        </svg>
      )
  }
}
