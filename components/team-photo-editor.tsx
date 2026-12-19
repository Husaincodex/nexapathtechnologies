"use client"

import { useEffect, useRef, useState, type PointerEvent } from "react"
import {
  CheckCircle2,
  Crop,
  Move,
  RotateCcw,
  RotateCw,
  ScanFace,
  Sparkles,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  renderCroppedImageDataUrl,
  runTeamPhotoAiScan,
  type PortraitScanAnalysis,
} from "@/lib/team-photo-ai"
import { cn } from "@/lib/utils"

type AspectPreset = {
  id: "4:5" | "4:3" | "1:1" | "16:10"
  label: string
  ratio: number
}

const ASPECT_PRESETS: AspectPreset[] = [
  { id: "4:5", label: "4:5 Portrait", ratio: 4 / 5 },
  { id: "4:3", label: "4:3 Classic", ratio: 4 / 3 },
  { id: "1:1", label: "1:1 Square", ratio: 1 },
  { id: "16:10", label: "16:10 Wide", ratio: 16 / 10 },
]

type TeamPhotoEditorProps = {
  value: string
  onChange: (nextPhoto: string) => void
  onApplyAiDetails?: (details: {
    name?: string | null
    designation?: string | null
    linkedinUrl?: string | null
  }) => void
  disabled?: boolean
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error("Failed to read file"))
    reader.onload = () => resolve(String(reader.result || ""))
    reader.readAsDataURL(file)
  })
}

export function TeamPhotoEditor({
  value,
  onChange,
  onApplyAiDetails,
  disabled = false,
}: TeamPhotoEditorProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const aiScanFileInputRef = useRef<HTMLInputElement | null>(null)
  const previewFrameRef = useRef<HTMLDivElement | null>(null)
  const loadedImgRef = useRef<HTMLImageElement | null>(null)

  const [cropModalOpen, setCropModalOpen] = useState(false)
  const [sourceSrc, setSourceSrc] = useState<string>("")
  const [sourceFileName, setSourceFileName] = useState<string | undefined>(undefined)
  const [imageReady, setImageReady] = useState(false)
  const [imageLoadError, setImageLoadError] = useState("")
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number }>({ w: 640, h: 480 })

  const [aspectId, setAspectId] = useState<AspectPreset["id"]>("4:5")
  const [zoom, setZoom] = useState(1)
  const [panX, setPanX] = useState(0)
  const [panY, setPanY] = useState(-0.12)
  const [rotationDeg, setRotationDeg] = useState(0)

  const [scanningAi, setScanningAi] = useState(false)
  const [aiResult, setAiResult] = useState<PortraitScanAnalysis | null>(null)
  const [aiError, setAiError] = useState("")
  const [dragging, setDragging] = useState(false)
  const dragStartRef = useRef<{ x: number; y: number; startPanX: number; startPanY: number } | null>(null)

  const activePreset = ASPECT_PRESETS.find((p) => p.id === aspectId) || ASPECT_PRESETS[0]

  const resolveCorsSafeSrc = async (rawSrc: string): Promise<string> => {
    const trimmed = rawSrc.trim()
    if (!trimmed) return "/placeholder-user.jpg"
    if (trimmed.startsWith("data:image/") || trimmed.startsWith("/")) return trimmed
    try {
      const res = await fetch("/api/admin/team-scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: trimmed, proxyOnly: true }),
      })
      if (res.ok) {
        const payload = (await res.json()) as { proxyDataUrl?: string }
        if (payload.proxyDataUrl) return payload.proxyDataUrl
      }
    } catch {
      // ignore fallback cleanly
    }
    return trimmed
  }

  const loadImageForEditing = async (rawSrc: string, openModal = true, fileName?: string) => {
    setImageLoadError("")
    setImageReady(false)
    if (fileName) setSourceFileName(fileName)
    if (openModal) {
      setZoom(1)
      setPanX(0)
      setPanY(-0.12)
      setRotationDeg(0)
      setCropModalOpen(true)
    }

    const safeSrc = await resolveCorsSafeSrc(rawSrc)
    setSourceSrc(safeSrc)

    const img = new Image()
    if (/^https?:\/\//i.test(safeSrc)) {
      img.crossOrigin = "anonymous"
    }
    img.onload = () => {
      loadedImgRef.current = img
      setNaturalSize({ w: img.naturalWidth || 640, h: img.naturalHeight || 480 })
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

  const handleUploadForCrop = async (file: File) => {
    try {
      const dataUrl = await readFileAsDataUrl(file)
      setAiError("")
      await loadImageForEditing(dataUrl, true, file.name)
    } catch {
      setAiError("Unable to read selected image file.")
    }
  }

  const handleScanWithAi = async (overrideSrc?: string, overrideFileName?: string, applyDirectCrop = false) => {
    const targetSrc = overrideSrc || sourceSrc || value || "/placeholder-user.jpg"
    setScanningAi(true)
    setAiError("")
    try {
      const safeSrc = await resolveCorsSafeSrc(targetSrc)
      let imgEl = loadedImgRef.current
      if (!imgEl || safeSrc !== sourceSrc) {
        imgEl = await new Promise<HTMLImageElement | null>((resolve) => {
          const probe = new Image()
          if (/^https?:\/\//i.test(safeSrc)) probe.crossOrigin = "anonymous"
          probe.onload = () => resolve(probe)
          probe.onerror = () => resolve(null)
          probe.src = safeSrc
        })
        if (imgEl) {
          loadedImgRef.current = imgEl
          setNaturalSize({ w: imgEl.naturalWidth || 640, h: imgEl.naturalHeight || 480 })
          setSourceSrc(safeSrc)
          setImageReady(true)
        }
      }

      const analysis = await runTeamPhotoAiScan({
        img: imgEl,
        imageSrc: safeSrc,
        fileName: overrideFileName ?? sourceFileName,
        aspectRatio: activePreset.ratio,
      })

      setAiResult(analysis)
      setZoom(analysis.recommendedCrop.zoom)
      setPanX(analysis.recommendedCrop.panX)
      setPanY(analysis.recommendedCrop.panY)
      setRotationDeg(0)

      if (applyDirectCrop && imgEl) {
        try {
          const cropped = renderCroppedImageDataUrl({
            img: imgEl,
            aspectRatio: activePreset.ratio,
            zoom: analysis.recommendedCrop.zoom,
            panX: analysis.recommendedCrop.panX,
            panY: analysis.recommendedCrop.panY,
            rotationDeg: 0,
            outputWidth: 640,
          })
          onChange(cropped)
        } catch {
          // If canvas export is tainted by remote URL, open cropper with message cleanly
          setCropModalOpen(true)
        }
      } else if (!cropModalOpen) {
        setCropModalOpen(true)
      }
    } catch {
      setAiError("AI scan encountered an error reading this image.")
    } finally {
      setScanningAi(false)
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
        outputWidth: 640,
      })
      onChange(croppedUrl)
      setCropModalOpen(false)
    } catch {
      setImageLoadError(
        "This external image URL blocks browser canvas export (CORS). Please upload the photo file directly to crop it.",
      )
    }
  }

  const effWidth = Math.abs(rotationDeg % 180) === 90 ? naturalSize.h : naturalSize.w
  const effHeight = Math.abs(rotationDeg % 180) === 90 ? naturalSize.w : naturalSize.h

  const frameBoxWidth = 360
  const frameBoxHeight = Math.round(frameBoxWidth / activePreset.ratio)
  const coverScale = Math.max(frameBoxWidth / Math.max(1, effWidth), frameBoxHeight / Math.max(1, effHeight))
  const drawScale = coverScale * zoom
  const scaledW = effWidth * drawScale
  const scaledH = effHeight * drawScale
  const maxOffsetX = Math.max(0, (scaledW - frameBoxWidth) / 2)
  const maxOffsetY = Math.max(0, (scaledH - frameBoxHeight) / 2)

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
      {/* Live 4:5 Portrait Card Photo Preview */}
      <div className="rounded-2xl border border-teal-200/80 dark:border-white/15 bg-slate-50/90 dark:bg-brand-950/60 p-3 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
          <div className="relative w-28 sm:w-28 aspect-[4/5] rounded-xl overflow-hidden bg-slate-200 dark:bg-brand-950 border border-teal-200/80 dark:border-white/15 shrink-0 shadow-sm">
            <img
              src={value || "/placeholder-user.jpg"}
              alt="Team member preview"
              className="w-full h-full object-cover object-top"
            />
            <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-brand-950/80 text-[9px] font-bold uppercase tracking-wider text-teal-200 backdrop-blur-sm">
              4:5 Portrait
            </span>
          </div>

          <div className="flex-1 min-w-0 space-y-2">
            <p className="text-xs font-bold text-brand-950 dark:text-white">
              Photo Framing &amp; AI Portrait Scan
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              Upload to crop cleanly for the Leadership 4:5 portrait card, or click <strong>Scan with AI</strong> for
              automatic face headroom framing &amp; card/profile detection.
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
                onClick={() => void loadImageForEditing(value, true)}
                className="h-8 text-xs rounded-lg border-teal-200 dark:border-white/15"
              >
                <Crop className="w-3.5 h-3.5 mr-1.5 text-teal-600 dark:text-cyan-400" />
                Crop Photo
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={disabled || scanningAi}
                onClick={() => {
                  if (value && value !== "/placeholder-user.jpg") {
                    void handleScanWithAi(value, undefined, false)
                  } else {
                    aiScanFileInputRef.current?.click()
                  }
                }}
                className="h-8 text-xs rounded-lg bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5 mr-1.5 text-amber-200" />
                {scanningAi ? "Scanning..." : "Scan with AI"}
              </Button>
            </div>
          </div>
        </div>

        {/* Hidden file inputs */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={async (e) => {
            const f = e.target.files?.[0]
            e.target.value = ""
            if (f) await handleUploadForCrop(f)
          }}
        />
        <input
          ref={aiScanFileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={async (e) => {
            const f = e.target.files?.[0]
            e.target.value = ""
            if (!f) return
            const dataUrl = await readFileAsDataUrl(f)
            setSourceFileName(f.name)
            onChange(dataUrl)
            await handleScanWithAi(dataUrl, f.name, false)
          }}
        />

        {/* Direct URL Field + Upload from AI Scan shortcut */}
        <div className="flex gap-2">
          <Input
            required
            disabled={disabled}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/placeholder-user.jpg or https://..."
            className="text-xs h-9"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || scanningAi}
            title="Upload new image & Scan with AI"
            onClick={() => aiScanFileInputRef.current?.click()}
            className="h-9 px-2.5 text-xs shrink-0 border-teal-200 dark:border-white/15"
          >
            <ScanFace className="w-4 h-4 text-teal-600 dark:text-cyan-400" />
          </Button>
        </div>

        {aiError && (
          <p className="text-[11px] text-red-600 dark:text-red-400 font-medium">{aiError}</p>
        )}

        {aiResult && (
          <div className="rounded-xl border border-teal-200/80 dark:border-teal-400/25 bg-white/90 dark:bg-brand-900/70 p-3 space-y-2 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-bold text-teal-800 dark:text-cyan-300">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>AI Scan Complete</span>
                <Badge className="bg-teal-100 text-teal-800 dark:bg-brand-950 dark:text-cyan-300 border-0 text-[10px]">
                  {aiResult.provider === "openai" || aiResult.provider === "gemini"
                    ? `${aiResult.provider.toUpperCase()} Vision`
                    : aiResult.provider === "face-detector"
                      ? "Face Detector"
                      : "Portrait AI"}
                </Badge>
              </div>
              <Badge
                className={cn(
                  "border-0 text-[10px]",
                  aiResult.portraitQuality === "excellent" || aiResult.portraitQuality === "good"
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                    : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
                )}
              >
                {aiResult.portraitQuality.replace("-", " ")}
              </Badge>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300">{aiResult.summary}</p>
            {(aiResult.detectedName || aiResult.detectedDesignation || aiResult.detectedLinkedinUrl) && onApplyAiDetails && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-200/80 dark:border-white/10">
                <span className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                  Detected:{" "}
                  <strong className="text-brand-950 dark:text-white">
                    {[aiResult.detectedName, aiResult.detectedDesignation].filter(Boolean).join(" · ")}
                  </strong>
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    onApplyAiDetails({
                      name: aiResult.detectedName,
                      designation: aiResult.detectedDesignation,
                      linkedinUrl: aiResult.detectedLinkedinUrl,
                    })
                  }
                  className="h-7 text-[11px] rounded-full border-teal-300 text-teal-700 dark:border-cyan-400/35 dark:text-cyan-300"
                >
                  Apply Detected Info
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Interactive Photo Crop & AI Framing Modal */}
      {cropModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="team-crop-modal-title"
          className="fixed inset-0 z-[105] flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm"
        >
          <div className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto rounded-3xl bg-white dark:bg-brand-950 border border-teal-200 dark:border-teal-400/25 shadow-2xl">
            <div className="h-1.5 w-full bg-gradient-to-r from-brand-900 via-teal-600 to-cyan-500" />
            <div className="p-4 sm:p-6 space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-teal-700 dark:text-cyan-300">
                    <Crop className="w-3.5 h-3.5" />
                    Team Photo Crop &amp; Set
                  </div>
                  <h3 id="team-crop-modal-title" className="text-lg sm:text-xl font-extrabold text-brand-950 dark:text-white">
                    Crop, Adjust &amp; Auto-Frame with AI
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="Close photo cropper"
                  onClick={() => setCropModalOpen(false)}
                  className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Aspect Ratio Presets + Scan with AI Button */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {ASPECT_PRESETS.map((preset) => (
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

                <Button
                  type="button"
                  size="sm"
                  disabled={!imageReady || scanningAi}
                  onClick={() => void handleScanWithAi(sourceSrc, sourceFileName, false)}
                  className="rounded-full bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white text-xs font-semibold h-8 px-3.5 shadow-sm"
                >
                  <Sparkles className="w-3.5 h-3.5 mr-1.5 text-amber-200" />
                  {scanningAi ? "Scanning with AI..." : "AI Auto-Crop & Scan"}
                </Button>
              </div>

              {/* Interactive Pan/Zoom Crop Viewport */}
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
                    className="relative w-full max-w-[360px] overflow-hidden rounded-xl border-2 border-cyan-400 shadow-lg select-none touch-none cursor-grab active:cursor-grabbing bg-brand-950"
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
                          alt="Crop workspace"
                          draggable={false}
                          className="w-full h-full select-none"
                        />
                      </div>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-teal-200">
                        Loading image...
                      </div>
                    )}

                    {/* Rule-of-thirds & portrait safe-frame guides */}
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

              {/* Zoom + Rotate Controls */}
              <div className="grid sm:grid-cols-12 gap-3 items-center rounded-2xl bg-slate-50 dark:bg-brand-900/50 border border-slate-200/80 dark:border-white/10 p-3">
                <div className="sm:col-span-7 flex items-center gap-2">
                  <ZoomOut className="w-4 h-4 text-slate-500 shrink-0" />
                  <input
                    type="range"
                    aria-label="Photo zoom"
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
                      setPanY(-0.12)
                      setRotationDeg(0)
                    }}
                    className="h-8 px-3 text-xs rounded-lg"
                  >
                    Reset
                  </Button>
                </div>
              </div>

              {aiResult && (
                <div className="rounded-xl px-3.5 py-2.5 bg-teal-50/85 dark:bg-brand-900/60 border border-teal-200 dark:border-teal-400/25 text-xs text-slate-700 dark:text-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    <strong className="text-teal-800 dark:text-cyan-300">AI Framing:</strong> {aiResult.summary}
                  </span>
                  {(aiResult.detectedName || aiResult.detectedDesignation) && onApplyAiDetails && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        onApplyAiDetails({
                          name: aiResult.detectedName,
                          designation: aiResult.detectedDesignation,
                          linkedinUrl: aiResult.detectedLinkedinUrl,
                        })
                      }
                      className="h-7 text-[11px] rounded-full border-teal-300 text-teal-700 dark:text-cyan-300"
                    >
                      Fill Name &amp; Role
                    </Button>
                  )}
                </div>
              )}

              {/* Modal Actions */}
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
                    Apply &amp; Set Photo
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
