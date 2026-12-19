"use client"

import { useEffect, useState } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  MessageSquareQuote,
  Quote,
  Sparkles,
  Star,
} from "lucide-react"
import { Reveal } from "@/components/reveal"
import { useCmsData } from "@/lib/use-cms"
import { cn } from "@/lib/utils"

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("")
}

export function TestimonialsSection() {
  const { data } = useCmsData()
  const testimonials = data.testimonials
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  useEffect(() => {
    if (isPaused || testimonials.length <= 1) return
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length)
    }, 5500)
    return () => clearInterval(timer)
  }, [isPaused, testimonials.length])

  if (testimonials.length === 0) {
    return null
  }

  const safeIndex = currentIndex % testimonials.length
  const current = testimonials[safeIndex]

  const nextTestimonial = () => setCurrentIndex((prev) => (prev + 1) % testimonials.length)
  const prevTestimonial = () =>
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length)

  return (
    <section className="relative py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden bg-gradient-to-b from-slate-50 via-teal-50/45 to-white dark:from-[#040E14] dark:via-[#061820] dark:to-[#040E14] border-y border-teal-100/70 dark:border-white/10">
      {/* Soft architectural dot grid & ambient glows */}
      <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-35 dark:opacity-25" />
      <div className="pointer-events-none absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-teal-400/15 dark:bg-teal-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-1/4 w-96 h-96 rounded-full bg-cyan-400/15 dark:bg-cyan-500/10 blur-3xl" />

      <div className="relative max-w-6xl mx-auto">
        {/* Section Heading Row */}
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6 mb-8 sm:mb-12">
          <div className="text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 dark:bg-brand-900 border border-teal-200 dark:border-teal-400/25 mb-4">
              <MessageSquareQuote className="w-3.5 h-3.5 text-teal-600 dark:text-cyan-400" />
              <span className="text-xs font-bold uppercase tracking-widest text-teal-700 dark:text-teal-300">
                Client Stories
              </span>
            </div>

            <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight mb-3">
              <span className="bg-gradient-to-r from-brand-950 via-teal-800 to-cyan-600 dark:from-white dark:via-teal-200 dark:to-cyan-400 bg-clip-text text-transparent">
                What Our Clients Say
              </span>
            </h2>
            <p className="text-sm sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto md:mx-0">
              Trusted by founders, CTOs, and engineering leaders across AI, cloud, web, and automation.
            </p>
          </div>

          {/* Rating Summary Pill */}
          <div className="self-center md:self-auto w-full max-w-[260px] sm:w-auto sm:max-w-none inline-flex items-center justify-center gap-3.5 rounded-2xl bg-white/90 dark:bg-brand-900/75 border border-teal-200/80 dark:border-teal-400/20 px-4 py-3 shadow-sm backdrop-blur-md shrink-0">
            <div className="flex items-center gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
              ))}
            </div>
            <div className="h-6 w-px bg-slate-200 dark:bg-white/15" />
            <div className="text-left leading-tight">
              <p className="text-xs font-bold text-brand-950 dark:text-white">5.0 Client Rating</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {testimonials.length} Verified Engagements
              </p>
            </div>
          </div>
        </Reveal>

        {/* Split Spotlight + Interactive Client Switcher */}
        <Reveal variant="scale">
          <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 lg:gap-6 items-stretch"
          >
            {/* Main Editorial Spotlight Card */}
            <Card className="lg:col-span-7 min-w-0 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white/95 dark:bg-[#071D26]/95 border border-teal-200/80 dark:border-teal-400/20 shadow-2xl shadow-teal-900/10 flex flex-col">
              {/* Top Gradient Accent Hairline */}
              <div className="h-1 w-full bg-gradient-to-r from-brand-900 via-teal-500 to-amber-400" />

              <CardContent className="relative p-5 sm:p-8 lg:p-10 flex-1 flex flex-col justify-between gap-5 sm:gap-7">
                {/* Top Meta Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <Badge className="h-auto max-w-full whitespace-normal text-left leading-snug rounded-full bg-teal-50 dark:bg-cyan-500/15 text-teal-800 dark:text-cyan-300 border border-teal-200/80 dark:border-cyan-400/25 px-3 py-1 text-[11px] sm:text-xs font-semibold">
                      <Sparkles className="w-3 h-3 mr-1.5 shrink-0 text-teal-600 dark:text-cyan-400" />
                      <span>
                        {current.service} &bull; {current.project}
                      </span>
                    </Badge>
                    <div className="flex items-center gap-0.5 px-2 py-1 rounded-full bg-amber-50/90 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-400/20 shrink-0">
                      {[...Array(current.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      ))}
                    </div>
                  </div>

                  <span className="shrink-0 px-2.5 py-1 rounded-full bg-slate-100/90 dark:bg-white/10 border border-slate-200/70 dark:border-white/10 text-[11px] font-mono font-bold text-slate-500 dark:text-slate-300">
                    {String(safeIndex + 1).padStart(2, "0")} / {String(testimonials.length).padStart(2, "0")}
                  </span>
                </div>

                {/* Quote Body */}
                <div key={current.id} className="animate-hero-enter flex-1 flex flex-col justify-center min-h-[7rem] sm:min-h-[8.5rem]">
                  <div
                    aria-hidden="true"
                    className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-cyan-500/15 border border-teal-200/70 dark:border-cyan-400/20 flex items-center justify-center mb-3 sm:mb-4"
                  >
                    <Quote className="w-4 h-4 text-teal-600 dark:text-cyan-400" />
                  </div>
                  <blockquote className="text-[15px] sm:text-lg lg:text-[21px] font-medium text-brand-950 dark:text-slate-100 leading-relaxed">
                    &ldquo;{current.text}&rdquo;
                  </blockquote>
                </div>

                {/* Footer: Author Info + Controls */}
                <div className="pt-4 sm:pt-6 border-t border-slate-100 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
                    <Avatar className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 ring-2 ring-teal-500/35 dark:ring-cyan-400/40 ring-offset-2 ring-offset-white dark:ring-offset-[#071D26]">
                      <AvatarImage
                        src={current.avatar}
                        alt={current.name}
                        decoding="async"
                        className="object-cover"
                      />
                      <AvatarFallback className="bg-gradient-to-br from-brand-900 via-teal-700 to-cyan-500 text-white font-bold">
                        {getInitials(current.name)}
                      </AvatarFallback>
                    </Avatar>

                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-lg font-extrabold text-brand-950 dark:text-white truncate">
                        {current.name}
                      </h3>
                      <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 line-clamp-2 sm:truncate">
                        {current.role}
                      </p>
                      <p className="text-[11px] font-medium text-teal-700 dark:text-cyan-300 inline-flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{current.location}</span>
                      </p>
                    </div>
                  </div>

                  {/* Carousel Navigation */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto shrink-0">
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                      {testimonials.map((t, index) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setCurrentIndex(index)}
                          aria-label={`View testimonial from ${t.name}`}
                          className={cn(
                            "h-2 rounded-full transition-all duration-300",
                            index === safeIndex
                              ? "w-7 bg-gradient-to-r from-teal-600 to-cyan-500"
                              : "w-2 bg-slate-300 dark:bg-slate-700 hover:bg-teal-400",
                          )}
                        />
                      ))}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={prevTestimonial}
                        aria-label="Previous testimonial"
                        className="h-9 w-9 rounded-full border-slate-200 dark:border-white/15 bg-white dark:bg-brand-950/60 hover:bg-teal-50 dark:hover:bg-brand-800 hover:border-teal-400 transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={nextTestimonial}
                        aria-label="Next testimonial"
                        className="h-9 w-9 rounded-full border-slate-200 dark:border-white/15 bg-white dark:bg-brand-950/60 hover:bg-teal-50 dark:hover:bg-brand-800 hover:border-teal-400 transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Interactive Client Selector: Swipe Rail on Mobile, 2-Col Grid on Tablet, Vertical Stack on Desktop */}
            <div className="lg:col-span-5 min-w-0 flex gap-2.5 overflow-x-auto pb-1 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-2 sm:gap-3 sm:overflow-visible sm:pb-0 lg:flex lg:flex-col lg:justify-between lg:gap-2.5 lg:max-h-[540px] lg:overflow-y-auto lg:[scrollbar-width:thin] lg:pr-1">
              {testimonials.map((item, idx) => {
                const active = idx === safeIndex
                const isLastOddOnTablet =
                  testimonials.length % 2 === 1 && idx === testimonials.length - 1

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    aria-pressed={active}
                    className={cn(
                      "group shrink-0 w-[260px] snap-start sm:w-full text-left rounded-2xl border p-3 sm:p-4 transition-all duration-300 flex items-center gap-3 sm:gap-3.5 min-w-0",
                      isLastOddOnTablet && "sm:col-span-2 lg:col-span-1",
                      active
                        ? "bg-gradient-to-r from-brand-950 via-[#082B36] to-teal-900 dark:from-teal-950/90 dark:via-[#0A2935] dark:to-brand-900 border-teal-500/60 dark:border-cyan-400/50 text-white shadow-lg shadow-teal-900/20"
                        : "bg-white/85 dark:bg-brand-900/45 border-slate-200/80 dark:border-white/10 hover:bg-white dark:hover:bg-brand-900/75 hover:border-teal-300 dark:hover:border-cyan-400/35",
                    )}
                  >
                    <Avatar
                      className={cn(
                        "w-10 h-10 sm:w-11 sm:h-11 shrink-0 transition-transform duration-300 group-hover:scale-105",
                        active
                          ? "ring-2 ring-cyan-400/70"
                          : "ring-1 ring-slate-200 dark:ring-white/15",
                      )}
                    >
                      <AvatarImage
                        src={item.avatar}
                        alt={item.name}
                        loading="lazy"
                        decoding="async"
                        className="object-cover"
                      />
                      <AvatarFallback className="bg-gradient-to-br from-teal-700 to-cyan-600 text-white text-xs font-bold">
                        {getInitials(item.name)}
                      </AvatarFallback>
                    </Avatar>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 min-w-0">
                        <span
                          className={cn(
                            "text-[13px] sm:text-sm font-bold truncate",
                            active ? "text-white" : "text-brand-950 dark:text-white",
                          )}
                        >
                          {item.name}
                        </span>
                        <span
                          className={cn(
                            "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0",
                            active
                              ? "bg-white/15 text-cyan-200"
                              : "bg-teal-50 dark:bg-white/10 text-teal-700 dark:text-cyan-300",
                          )}
                        >
                          {item.service}
                        </span>
                      </div>

                      <p
                        className={cn(
                          "text-xs truncate mt-0.5",
                          active ? "text-teal-100/85" : "text-slate-500 dark:text-slate-400",
                        )}
                      >
                        {item.role} &bull; {item.location}
                      </p>
                    </div>

                    {active && (
                      <ArrowRight className="w-4 h-4 shrink-0 text-cyan-300 transition-transform duration-300" />
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
