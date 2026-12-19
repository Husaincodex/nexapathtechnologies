"use client"

import { useEffect, useRef, useState, type PointerEvent } from "react"
import {
  CheckCircle2,
  Crop,
  ImagePlus,
  Move,
  RotateCcw,
  RotateCw,
  Sparkles,
  Upload,
  Wand2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  computeCropViewportMetrics,
  readImageFileAsDataUrl,
  renderCroppedImageDataUrl,
} from "@/lib/image-crop-utils"
import {
  buildSuggestedPortfolioPrompt,
  derivePortfolioVisualSpecFromPrompt,
  renderPromptPortfolioGraphicDataUrl,
  type PortfolioVisualSpec,
} from "@/lib/portfolio-image-ai"
import { cn } from "@/lib/utils"

type PortfolioAspectPreset = {
  id: "16:10" | "16:9" | "4:3" | "1:1"
  label: string
  ratio: number
}

const PORTFOLIO_ASPECT_PRESETS: PortfolioAspectPreset[] = [
  { id: "16:10", label: "16:10 Portfolio Card", ratio: 16 / 10 },
  { id: "16:9", label: "16:9 Widescreen", ratio: 16 / 9 },
  { id: "4:3", label: "4:3 Standard", ratio: 4 / 3 },
  { id: "1:1", label: "1:1 Square", ratio: 1 },
]

const PROMPT_STYLE_CHIPS = [
  { label: "AI Analytics Dashboard", prompt: "Dark obsidian teal AI analytics dashboard with real-time neural metrics" },
  { label: "Cloud Architecture", prompt: "Global Kubernetes cloud microservices pipeline diagram in cyan & slate" },
  { label: "Mobile App Showcase", prompt: "Sleek iOS & Android SaaS mobile app mockup in electric cyan & marine" },
  { label: "Fintech Platform", prompt: "Enterprise fintech payment engine analytics UI with amber & navy highlights" },
  { label: "E-Commerce Store", prompt: "High-converting headless e-commerce checkout platform showcase" },
]

type PortfolioImageEditorProps = {
  value: string
  onChange: (nextImage: string) => void
  projectTitle?: string
  projectCategory?: string
  projectLocation?: string
  projectTags?: string
  presets: string[]
  disabled?: boolean
}

export function PortfolioImageEditor({
  value,
  onChange,
  projectTitle,
  projectCategory,
  projectLocation,
  projectTags,
  presets,
  disabled = false,
}: PortfolioImageEditorProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const previewFrameRef = useRef<HTMLDivElement | null>(null)
  const loadedImgRef = useRef<HTMLImageElement | null>(null)
  const dragStartRef = useRef<{ x: number; y: number; startPanX: number; startPanY: number } | null>(null)

  const [cropModalOpen, setCropModalOpen] = useState(false)
  const [sourceSrc, setSourceSrc] = useState("")
  const [imageReady, setImageReady] = useState(false)
  const [imageLoadError, setImageLoadError] = useState("")
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number }>({ w: 960, h: 600 })

  const [aspectId, setAspectId] = useState<PortfolioAspectPreset["id"]>("16:10")
  const [zoom, setZoom] = useState(1)
  const [panX, setPanX] = useState(0)
  const [panY, setPanY] = useState(0)
  const [rotationDeg, setRotationDeg] = useState(0)
  const [dragging, setDragging] = useState(false)

  const [promptPanelOpen, setPromptPanelOpen] = useState(false)
  const [promptText, setPromptText] = useState("")
  const [generatingPrompt, setGeneratingPrompt] = useState(false)
  const [promptFeedback, setPromptFeedback] = useState<{ provider: string; summary: string } | null>(null)
  const [promptError, setPromptError] = useState("")

  const activePreset =
    PORTFOLIO_ASPECT_PRESETS.find((p) => p.id === aspectId) || PORTFOLIO_ASPECT_PRESETS[0]

  const resolveCorsSafeSrc = async (rawSrc: string): Promise<string> => {
    const trimmed = rawSrc.trim()
    if (!trimmed) return "/assets/portfolio/ai_powered_saas.png"
    if (trimmed.startsWith("data:image/") || trimmed.startsWith("/")) return trimmed
    try {
      const res = await fetch("/api/admin/portfolio-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: trimmed, proxyOnly: true }),
      })
      if (res.ok) {
        const payload = (await res.json()) as { proxyDataUrl?: string }
        if (payload.proxyDataUrl) return payload.proxyDataUrl
      }
    } catch {
      // fall through cleanly
    }
    return trimmed
  }

  const openCropModalForSrc = async (rawSrc: string) => {
    setImageLoadError("")
    setImageReady(false)
    setZoom(1)
    setPanX(0)
    setPanY(0)
    setRotationDeg(0)
    setCropModalOpen(true)

    const safeSrc = await resolveCorsSafeSrc(rawSrc)
    setSourceSrc(safeSrc)

    const img = new Image()
    if (/^https?:\/\//i.test(safeSrc)) {
      img.crossOrigin = "anonymous"
    }
    img.onload = () => {
      loadedImgRef.current = img
      setNaturalSize({ w: img.naturalWidth || 960, h: img.naturalHeight || 600 })
      setImageReady(true)
    }
    img.onerror = () => {
      loadedImgRef.current = null
      setImageLoadError("Could not load image into cropper. Upload a local file or verify image URL.")
    }
    img.src = safeSrc
  }

  useEffect(() => {
    if (!cropModalOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCropModalOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [cropModalOpen])

  const handleUploadAndCrop = async (file: File) => {
    try {
      const dataUrl = await readImageFileAsDataUrl(file)
      setPromptError("")
      await openCropModalForSrc(dataUrl)
    } catch {
      setPromptError("Unable to read selected image file.")
    }
  }

  const handleApplyCrop = () => {
    const img = loadedImgRef.current
    if (!img) {
      setImageLoadError("Image is not ready yet.")
      return
    }
    try {
      const croppedUrl = renderCroppedImageDataUrl({
        img,
        aspectRatio: activePreset.ratio,
        zoom,
        panX,
        panY,
        rotationDeg,
        outputWidth: 960,
        mimeType: "image/jpeg",
        quality: 0.9,
      })
      onChange(croppedUrl)
      setCropModalOpen(false)
    } catch {
      setImageLoadError(
        "This external URL blocks browser canvas export (CORS). Please upload an image file directly or generate one with a prompt.",
      )
    }
  }

  const handleGenerateWithPrompt = async () => {
    const effectivePrompt =
      promptText.trim() ||
      buildSuggestedPortfolioPrompt({
        title: projectTitle,
        category: projectCategory,
        location: projectLocation,
        tags: projectTags,
      })
    setPromptText(effectivePrompt)
    setGeneratingPrompt(true)
    setPromptError("")
    setPromptFeedback(null)

    const tagsArray = (projectTags || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)

    try {
      const res = await fetch("/api/admin/portfolio-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: effectivePrompt,
          title: projectTitle,
          category: projectCategory,
          tags: tagsArray,
          aspectRatio: activePreset.ratio,
        }),
      })

      if (res.ok) {
        const payload = (await res.json()) as {
          ok?: boolean
          provider?: string
          imageDataUrl?: string
          spec?: PortfolioVisualSpec
          summary?: string
          error?: string
        }
        if (payload.ok) {
          if (payload.imageDataUrl) {
            onChange(payload.imageDataUrl)
            setPromptFeedback({
              provider: payload.provider || "AI Image",
              summary: payload.summary || "Generated portfolio cover from prompt.",
            })
            return
          }
          if (payload.spec) {
            const rendered = renderPromptPortfolioGraphicDataUrl(payload.spec, activePreset.ratio, 1120)
            onChange(rendered)
            setPromptFeedback({
              provider: payload.provider || "studio-ai",
              summary: payload.summary || "Generated Studio AI portfolio cover from prompt.",
            })
            return
          }
        }
      }

      // Deterministic client fallback guarantees prompt generation always produces a crisp cover
      const fallbackSpec = derivePortfolioVisualSpecFromPrompt({
        prompt: effectivePrompt,
        title: projectTitle,
        category: projectCategory,
        tags: tagsArray,
      })
      const rendered = renderPromptPortfolioGraphicDataUrl(fallbackSpec, activePreset.ratio, 1120)
      onChange(rendered)
      setPromptFeedback({
        provider: "studio-ai",
        summary: "Generated custom Studio AI portfolio cover from your prompt.",
      })
    } catch {
      setPromptError("Unable to generate image for this prompt. Please try again.")
    } finally {
      setGeneratingPrompt(false)
    }
  }

  const frameBoxWidth = 420
  const { frameBoxHeight, drawScale, maxOffsetX, maxOffsetY } = computeCropViewportMetrics({
    naturalWidth: naturalSize.w,
    naturalHeight: naturalSize.h,
    aspectRatio: activePreset.ratio,
    zoom,
    rotationDeg,
    frameBoxWidth,
  })

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true)
    dragStartRef.current = { x: e.clientX, y: e.clientY, startPanX: panX, startPanY: panY }
  }

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current || !previewFrameRef.current) return
    const rect = previewFrameRef.current.getBoundingClientRect()
    const scaleFactor = frameBoxWidth / Math.max(1, rect.width)
    const dx = (e.clientX - dragStartRef.current.x) * scaleFactor
    const dy = (e.clientY - dragStartRef.current.y) * scaleFactor

    const nextPanX =
      maxOffsetX > 1 ? Math.max(-1, Math.min(1, dragStartRef.current.startPanX - dx / maxOffsetX)) : 0
    const nextPanY =
      maxOffsetY > 1 ? Math.max(-1, Math.min(1, dragStartRef.current.startPanY - dy / maxOffsetY)) : 0

    setPanX(Number(nextPanX.toFixed(3)))
    setPanY(Number(nextPanY.toFixed(3)))
  }

  const handlePointerUp = () => {
    setDragging(false)
    dragStartRef.current = null
  }

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-teal-200/80 dark:border-white/15 bg-slate-50/90 dark:bg-brand-950/60 p-3 space-y-3">
        {/* Preview + Controls Row */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
          <div className="relative w-full sm:w-44 aspect-[16/10] rounded-xl overflow-hidden bg-slate-200 dark:bg-brand-950 border border-teal-200/80 dark:border-white/15 shrink-0 shadow-sm">
            <img
              src={value || "/assets/portfolio/ai_powered_saas.png"}
              alt={projectTitle || "Portfolio cover preview"}
              className="w-full h-full object-cover"
            />
            <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-brand-950/80 text-[9px] font-bold uppercase tracking-wider text-teal-200 backdrop-blur-sm">
              {aspectId} Cover
            </span>
          </div>

          <div className="flex-1 min-w-0 space-y-2">
            <p className="text-xs font-bold text-brand-950 dark:text-white">
              Crop Cover &amp; Prompt Image Studio
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              Upload &amp; crop any image to fit cards cleanly, or generate a custom project graphic from a text prompt.
            </p>
            <div className="flex flex-wrap gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={disabled}
                onClick={() => fileInputRef.current?.click()}
                className="h-8 text-xs rounded-lg border-teal-200 dark:border-white/15"
              >
                <Upload className="w-3.5 h-3.5 mr-1.5 text-teal-600 dark:text-cyan-400" />
                Upload &amp; Crop
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={disabled || !value}
                onClick={() => void openCropModalForSrc(value)}
                className="h-8 text-xs rounded-lg border-teal-200 dark:border-white/15"
              >
                <Crop className="w-3.5 h-3.5 mr-1.5 text-teal-600 dark:text-cyan-400" />
                Crop Photo
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={disabled}
                onClick={() => {
                  setPromptPanelOpen((prev) => {
                    const nextOpen = !prev
                    if (nextOpen && !promptText.trim()) {
                      setPromptText(
                        buildSuggestedPortfolioPrompt({
                          title: projectTitle,
                          category: projectCategory,
                          location: projectLocation,
                          tags: projectTags,
                        }),
                      )
                    }
                    return nextOpen
                  })
                }}
                className="h-8 text-xs rounded-lg bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5 mr-1.5 text-amber-200" />
                Generate with AI
              </Button>
            </div>
          </div>
        </div>

        {/* AI Prompt Generator Drawer */}
        {promptPanelOpen && (
          <div className="rounded-xl border border-teal-200 dark:border-teal-400/25 bg-white dark:bg-brand-900/75 p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-800 dark:text-cyan-300">
                <Wand2 className="w-3.5 h-3.5" />
                Generate Photo with AI Prompt
              </span>
              <button
                type="button"
                disabled={disabled || generatingPrompt}
                onClick={() =>
                  setPromptText(
                    buildSuggestedPortfolioPrompt({
                      title: projectTitle,
                      category: projectCategory,
                      location: projectLocation,
                      tags: projectTags,
                    }),
                  )
                }
                className="text-[11px] font-semibold text-teal-700 dark:text-cyan-400 hover:underline"
              >
                Use Project Details
              </button>
            </div>

            <Textarea
              rows={2}
              disabled={disabled || generatingPrompt}
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              placeholder="Describe your portfolio cover visual (e.g. Real-time AI healthcare workflow dashboard in obsidian marine and cyber teal)..."
              className="text-xs"
            />

            <div className="flex flex-wrap gap-1.5">
              {PROMPT_STYLE_CHIPS.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  disabled={disabled || generatingPrompt}
                  onClick={() => setPromptText(chip.prompt)}
                  className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-teal-50 dark:bg-brand-950/70 border border-teal-200/80 dark:border-white/15 text-teal-800 dark:text-cyan-300 hover:border-teal-400 transition-colors"
                >
                  {chip.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-1">
                {PORTFOLIO_ASPECT_PRESETS.slice(0, 3).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={disabled || generatingPrompt}
                    onClick={() => setAspectId(preset.id)}
                    className={cn(
                      "px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors",
                      aspectId === preset.id
                        ? "bg-teal-600 text-white border-teal-600"
                        : "bg-slate-50 dark:bg-brand-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/15",
                    )}
                  >
                    {preset.id}
                  </button>
                ))}
              </div>

              <Button
                type="button"
                size="sm"
                disabled={disabled || generatingPrompt}
                onClick={() => void handleGenerateWithPrompt()}
                className="rounded-full h-8 px-4 text-xs font-semibold bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 text-white shadow-sm"
              >
                <ImagePlus className="w-3.5 h-3.5 mr-1.5" />
                {generatingPrompt ? "Generating..." : "Generate & Set Image"}
              </Button>
            </div>
          </div>
        )}

        {promptError && (
          <p className="text-[11px] font-medium text-red-600 dark:text-red-400">{promptError}</p>
        )}

        {promptFeedback && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-teal-200/80 dark:border-teal-400/25 bg-white/95 dark:bg-brand-900/70 px-3 py-2 text-xs">
            <div className="flex items-center gap-1.5 text-teal-800 dark:text-cyan-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span className="truncate">{promptFeedback.summary}</span>
              <Badge className="bg-teal-100 text-teal-800 dark:bg-brand-950 dark:text-cyan-300 border-0 text-[10px]">
                {promptFeedback.provider}
              </Badge>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => void openCropModalForSrc(value)}
              className="h-7 text-[11px] rounded-full border-teal-300 text-teal-700 dark:text-cyan-300"
            >
              <Crop className="w-3 h-3 mr-1" />
              Crop Generated Image
            </Button>
          </div>
        )}

        {/* Hidden file upload */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={async (e) => {
            const f = e.target.files?.[0]
            e.target.value = ""
            if (f) await handleUploadAndCrop(f)
          }}
        />

        {/* URL input + built-in presets */}
        <div className="space-y-2">
          <Input
            required
            disabled={disabled}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/assets/portfolio/ai_powered_saas.png or https://..."
            className="text-xs h-9"
          />
          <select
            value=""
            disabled={disabled}
            onChange={(e) => {
              if (e.target.value) onChange(e.target.value)
            }}
            className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs text-slate-600 dark:text-slate-300"
          >
            <option value="">Or pick a built-in project illustration...</option>
            {presets.map((src) => (
              <option key={src} value={src}>
                {src}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Interactive Portfolio Crop & Framing Modal */}
      {cropModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="portfolio-crop-modal-title"
          className="fixed inset-0 z-[105] flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm"
        >
          <div className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto rounded-3xl bg-white dark:bg-brand-950 border border-teal-200 dark:border-teal-400/25 shadow-2xl">
            <div className="h-1.5 w-full bg-gradient-to-r from-brand-900 via-teal-600 to-cyan-500" />
            <div className="p-4 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-teal-700 dark:text-cyan-300">
                    <Crop className="w-3.5 h-3.5" />
                    Portfolio Cover Crop &amp; Framing
                  </div>
                  <h3
                    id="portfolio-crop-modal-title"
                    className="text-lg sm:text-xl font-extrabold text-brand-950 dark:text-white"
                  >
                    Crop, Zoom &amp; Position Project Image
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="Close portfolio cropper"
                  onClick={() => setCropModalOpen(false)}
                  className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Aspect Presets */}
              <div className="flex flex-wrap items-center gap-1.5">
                {PORTFOLIO_ASPECT_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setAspectId(preset.id)}
                    className={cn(
                      "px-3 py-1.5 rounded-full text-xs font-semibold border transition-all",
                      aspectId === preset.id
                        ? "bg-teal-600 text-white border-teal-600 shadow-sm"
                        : "bg-slate-50 dark:bg-brand-900/50 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/15 hover:border-teal-400",
                    )}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Interactive Pan/Zoom Canvas Viewport */}
              <div className="flex justify-center bg-slate-950 rounded-2xl p-3 sm:p-5 border border-white/10">
                {imageLoadError ? (
                  <div className="py-16 px-4 text-center text-xs sm:text-sm text-red-400">{imageLoadError}</div>
                ) : (
                  <div
                    ref={previewFrameRef}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    style={{ aspectRatio: `${activePreset.ratio}` }}
                    className="relative w-full max-w-[420px] overflow-hidden rounded-xl border-2 border-cyan-400 shadow-lg select-none touch-none cursor-grab active:cursor-grabbing bg-brand-950"
                  >
                    {imageReady && sourceSrc ? (
                      <div
                        className="absolute pointer-events-none"
                        style={{
                          left: `${50 - (panX * maxOffsetX * 100) / frameBoxWidth}%`,
                          top: `${50 - (panY * maxOffsetY * 100) / frameBoxHeight}%`,
                          width: `${((naturalSize.w * drawScale) / frameBoxWidth) * 100}%`,
                          height: `${((naturalSize.h * drawScale) / frameBoxHeight) * 100}%`,
                          transform: `translate(-50%, -50%) rotate(${rotationDeg}deg)`,
                        }}
                      >
                        <img
                          src={sourceSrc}
                          alt="Portfolio crop workspace"
                          draggable={false}
                          className="w-full h-full select-none"
                        />
                      </div>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-teal-200">
                        Loading image...
                      </div>
                    )}

                    <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-35">
                      <div className="border-r border-b border-white/60" />
                      <div className="border-r border-b border-white/60" />
                      <div className="border-b border-white/60" />
                      <div className="border-r border-b border-white/60" />
                      <div className="border-r border-b border-white/60" />
                      <div className="border-b border-white/60" />
                      <div className="border-r border-white/60" />
                      <div className="border-r border-white/60" />
                      <div />
                    </div>
                    <span className="pointer-events-none absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/65 text-[10px] font-medium text-white/90">
                      <Move className="w-3 h-3" />
                      Drag to position
                    </span>
                  </div>
                )}
              </div>

              {/* Zoom & Rotate Controls */}
              <div className="grid sm:grid-cols-12 gap-3 items-center rounded-2xl bg-slate-50 dark:bg-brand-900/50 border border-slate-200/80 dark:border-white/10 p-3">
                <div className="sm:col-span-7 flex items-center gap-2">
                  <ZoomOut className="w-4 h-4 text-slate-500 shrink-0" />
                  <input
                    type="range"
                    aria-label="Portfolio image zoom"
                    min={1}
                    max={3}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-full accent-teal-600 cursor-pointer"
                  />
                  <ZoomIn className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200 w-10 text-right shrink-0">
                    {zoom.toFixed(1)}x
                  </span>
                </div>

                <div className="sm:col-span-5 flex items-center justify-end gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setRotationDeg((prev) => prev - 90)}
                    title="Rotate 90° left"
                    className="h-8 px-2.5 text-xs rounded-lg"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setRotationDeg((prev) => prev + 90)}
                    title="Rotate 90° right"
                    className="h-8 px-2.5 text-xs rounded-lg"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setZoom(1)
                      setPanX(0)
                      setPanY(0)
                      setRotationDeg(0)
                    }}
                    className="h-8 px-3 text-xs rounded-lg"
                  >
                    Reset
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-full text-xs"
                >
                  <Upload className="w-3.5 h-3.5 mr-1.5" />
                  Choose Different File
                </Button>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setCropModalOpen(false)}
                    className="rounded-full text-xs"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    disabled={!imageReady}
                    onClick={handleApplyCrop}
                    className="rounded-full bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 text-white text-xs font-semibold px-5 shadow-md"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                    Apply &amp; Set Cover
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
