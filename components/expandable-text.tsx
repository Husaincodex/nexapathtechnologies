"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronDown, ChevronUp } from "lucide-react"
import { cn } from "@/lib/utils"

type ExpandableTextProps = {
  text: string
  className?: string
  buttonClassName?: string
}

/**
 * Clamps text to 2 lines and displays an inline "More" / "Show less" button
 * only when the rendered content actually overflows two lines.
 */
export function ExpandableText({ text, className, buttonClassName }: ExpandableTextProps) {
  const textRef = useRef<HTMLParagraphElement | null>(null)
  const [expanded, setExpanded] = useState(false)
  const [isOverflowing, setIsOverflowing] = useState(false)

  useEffect(() => {
    setExpanded(false)
  }, [text])

  useEffect(() => {
    const el = textRef.current
    if (!el) return

    const measure = () => {
      if (expanded) return
      setIsOverflowing(el.scrollHeight > el.clientHeight + 2)
    }

    measure()
    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [text, expanded])

  return (
    <div>
      <p ref={textRef} className={cn(!expanded && "line-clamp-2", className)}>
        {text}
      </p>
      {(isOverflowing || expanded) && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            setExpanded((prev) => !prev)
          }}
          aria-expanded={expanded}
          className={cn(
            "mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800 dark:text-cyan-300 dark:hover:text-cyan-200 transition-colors",
            buttonClassName,
          )}
        >
          <span>{expanded ? "Show less" : "More"}</span>
          {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      )}
    </div>
  )
}
