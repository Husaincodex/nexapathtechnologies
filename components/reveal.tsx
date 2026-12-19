"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { cn } from "@/lib/utils"

/**
 * Tracks whether a DOM element has entered the viewport.
 */
export function useInView<T extends HTMLElement = HTMLDivElement>(
  options: { threshold?: number; rootMargin?: string; once?: boolean } = {},
) {
  const { threshold = 0.08, rootMargin = "0px 0px -16px 0px", once = true } = options
  const ref = useRef<T | null>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setInView(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          if (once) observer.unobserve(el)
        } else if (!once) {
          setInView(false)
        }
      },
      { threshold, rootMargin },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold, rootMargin, once])

  return { ref, inView }
}

type RevealVariant = "up" | "down" | "left" | "right" | "scale" | "fade"

const hiddenClasses: Record<RevealVariant, string> = {
  up: "opacity-0 translate-y-5",
  down: "opacity-0 -translate-y-5",
  left: "opacity-0 translate-x-6",
  right: "opacity-0 -translate-x-6",
  scale: "opacity-0 scale-[0.97]",
  fade: "opacity-0",
}

const visibleClasses = "opacity-100 translate-y-0 translate-x-0 scale-100"

/**
 * Scroll-triggered entrance wrapper with stagger support.
 */
export function Reveal({
  children,
  variant = "up",
  delay = 0,
  duration = 650,
  className,
}: {
  children: ReactNode
  variant?: RevealVariant
  delay?: number
  duration?: number
  className?: string
}) {
  const { ref, inView } = useInView<HTMLDivElement>()

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${Math.min(delay, 260)}ms`,
        transitionDuration: `${duration}ms`,
      }}
      className={cn(
        "transition-[opacity,transform] ease-[cubic-bezier(0.22,1,0.36,1)]",
        inView ? visibleClasses : cn("will-change-[opacity,transform]", hiddenClasses[variant]),
        className,
      )}
    >
      {children}
    </div>
  )
}
