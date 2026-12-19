export type NormalizedFaceBox = {
  x: number
  y: number
  width: number
  height: number
}

export type PortraitScanAnalysis = {
  provider: "openai" | "gemini" | "face-detector" | "portrait-ai"
  hasPerson: boolean
  faceBox: NormalizedFaceBox | null
  detectedName: string | null
  detectedDesignation: string | null
  detectedLinkedinUrl: string | null
  portraitQuality: "excellent" | "good" | "needs-crop" | "low-light"
  summary: string
  recommendedCrop: {
    zoom: number
    panX: number
    panY: number
  }
}

const KNOWN_TITLES = [
  "chief technology officer",
  "chief executive officer",
  "chief operating officer",
  "chief financial officer",
  "vice president",
  "software engineer",
  "senior engineer",
  "full stack developer",
  "fullstack developer",
  "frontend developer",
  "backend developer",
  "ai engineer",
  "cloud architect",
  "devops engineer",
  "product manager",
  "project manager",
  "ui ux designer",
  "product designer",
  "tech lead",
  "team lead",
  "founder",
  "co-founder",
  "cofounder",
  "director",
  "architect",
  "engineer",
  "developer",
  "designer",
  "manager",
  "consultant",
  "analyst",
  "specialist",
  "ceo",
  "cto",
  "coo",
  "cfo",
  "vp",
]

function toTitleCase(word: string): string {
  const upperWords = new Set(["ceo", "cto", "coo", "cfo", "vp", "ai", "ml", "ui", "ux", "qa"])
  const lower = word.toLowerCase()
  if (upperWords.has(lower)) return lower.toUpperCase()
  return lower.charAt(0).toUpperCase() + lower.slice(1)
}

export function extractHintsFromFileName(fileName?: string): {
  name: string | null
  designation: string | null
} {
  if (!fileName) return { name: null, designation: null }
  const stem = fileName
    .replace(/\.[^.]+$/, "")
    .replace(/^(img|dsc|pxl|photo|avatar|headshot|profile|portrait|team|screenshot)[-_ ]*/i, "")
    .replace(/\d{4,}/g, " ")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()

  if (!stem || stem.length < 3 || /^\d+$/.test(stem)) {
    return { name: null, designation: null }
  }

  const lower = stem.toLowerCase()
  for (const title of KNOWN_TITLES) {
    const idx = lower.indexOf(title)
    if (idx > 0) {
      const before = stem.slice(0, idx).trim()
      const rolePart = stem.slice(idx).trim()
      const cleanName = before
        .split(" ")
        .filter((w) => w.length > 1)
        .slice(0, 4)
        .map(toTitleCase)
        .join(" ")
      const cleanRole = rolePart
        .split(" ")
        .filter(Boolean)
        .slice(0, 4)
        .map(toTitleCase)
        .join(" ")
      return {
        name: cleanName.length >= 3 ? cleanName : null,
        designation: cleanRole.length >= 2 ? cleanRole : null,
      }
    }
  }

  const words = stem.split(" ").filter((w) => /^[a-zA-Z]{2,}$/.test(w))
  if (words.length >= 2 && words.length <= 4) {
    return { name: words.map(toTitleCase).join(" "), designation: null }
  }
  return { name: null, designation: null }
}

type BrowserFaceDetector = {
  detect: (
    image: CanvasImageSource,
  ) => Promise<Array<{ boundingBox: { x: number; y: number; width: number; height: number } }>>
}

async function detectFaceWithBrowserApi(
  img: HTMLImageElement,
): Promise<NormalizedFaceBox | null> {
  if (typeof window === "undefined") return null
  const Ctor = (window as unknown as { FaceDetector?: new (opts?: unknown) => BrowserFaceDetector })
    .FaceDetector
  if (!Ctor) return null

  try {
    const detector = new Ctor({ fastMode: true, maxDetectedFaces: 3 })
    const faces = await detector.detect(img)
    if (!faces || faces.length === 0 || !img.naturalWidth || !img.naturalHeight) return null

    const primary = [...faces].sort(
      (a, b) => b.boundingBox.width * b.boundingBox.height - a.boundingBox.width * a.boundingBox.height,
    )[0]
    const b = primary.boundingBox
    return {
      x: Math.min(1, Math.max(0, b.x / img.naturalWidth)),
      y: Math.min(1, Math.max(0, b.y / img.naturalHeight)),
      width: Math.min(1, Math.max(0.05, b.width / img.naturalWidth)),
      height: Math.min(1, Math.max(0.05, b.height / img.naturalHeight)),
    }
  } catch {
    return null
  }
}

export function computeCropFromFaceBox(
  faceBox: NormalizedFaceBox | null,
  naturalWidth: number,
  naturalHeight: number,
  aspectRatio: number,
): { zoom: number; panX: number; panY: number } {
  if (!faceBox) {
    // Portrait-friendly fallback favoring upper-center headroom
    const isTall = naturalHeight > naturalWidth
    return {
      zoom: isTall ? 1.15 : 1.05,
      panX: 0,
      panY: isTall ? -0.22 : -0.1,
    }
  }

  const faceCenterX = faceBox.x + faceBox.width / 2
  const faceCenterY = faceBox.y + faceBox.height / 2

  // Aim for comfortable headshot zoom where face occupies ~38-45% of cropped frame height
  const targetFaceHeightRatio = aspectRatio >= 1.2 ? 0.42 : 0.48
  const rawZoom = targetFaceHeightRatio / Math.max(0.14, faceBox.height)
  const zoom = Number(Math.min(2.4, Math.max(1.0, rawZoom)).toFixed(2))

  // Desired normalized offset in [-1..1], giving natural headroom above face center (target Y ~ 0.42)
  const desiredYCenter = faceCenterY - 0.04
  const panX = Number(Math.max(-0.9, Math.min(0.9, (faceCenterX - 0.5) * 2)).toFixed(2))
  const panY = Number(Math.max(-0.9, Math.min(0.9, (desiredYCenter - 0.5) * 2)).toFixed(2))

  return { zoom, panX, panY }
}

export function analyzePortraitSaliencyOnCanvas(img: HTMLImageElement): {
  faceBox: NormalizedFaceBox | null
  brightness: number
  contrastScore: number
} {
  const sampleSize = 96
  const canvas = document.createElement("canvas")
  canvas.width = sampleSize
  canvas.height = sampleSize
  const ctx = canvas.getContext("2d")
  if (!ctx || !img.naturalWidth || !img.naturalHeight) {
    return { faceBox: null, brightness: 128, contrastScore: 50 }
  }

  try {
    ctx.drawImage(img, 0, 0, sampleSize, sampleSize)
    const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize)

    let totalLuma = 0
    let weightedX = 0
    let weightedY = 0
    let weightSum = 0
    let edgeEnergy = 0

    for (let y = 1; y < sampleSize - 1; y++) {
      for (let x = 1; x < sampleSize - 1; x++) {
        const i = (y * sampleSize + x) * 4
        const r = data[i]
        const g = data[i + 1]
        const b = data[i + 2]
        const luma = 0.299 * r + 0.587 * g + 0.114 * b
        totalLuma += luma

        const right = 0.299 * data[i + 4] + 0.587 * data[i + 5] + 0.114 * data[i + 6]
        const downIdx = i + sampleSize * 4
        const down = 0.299 * data[downIdx] + 0.587 * data[downIdx + 1] + 0.114 * data[downIdx + 2]
        const grad = Math.abs(luma - right) + Math.abs(luma - down)
        edgeEnergy += grad

        // Portrait prior: faces sit prominently in upper/middle vertical band and horizontal center
        const nx = x / sampleSize
        const ny = y / sampleSize
        const centerWeight = Math.exp(-Math.pow((nx - 0.5) * 2.2, 2))
        const upperHeadWeight = Math.exp(-Math.pow((ny - 0.34) * 2.8, 2))
        const isSkinLike = r > 60 && g > 40 && b > 20 && r > g && r > b && Math.abs(r - g) > 10

        const saliency =
          (grad * 0.45 + (isSkinLike ? 42 : 0)) * centerWeight * (0.4 + 0.9 * upperHeadWeight)
        if (saliency > 10) {
          weightedX += nx * saliency
          weightedY += ny * saliency
          weightSum += saliency
        }
      }
    }

    const pxCount = (sampleSize - 2) * (sampleSize - 2)
    const brightness = totalLuma / Math.max(1, pxCount)
    const contrastScore = Math.min(100, Math.round((edgeEnergy / Math.max(1, pxCount)) * 2.4))

    if (weightSum <= 0) {
      return { faceBox: null, brightness, contrastScore }
    }

    const cx = Math.min(0.8, Math.max(0.2, weightedX / weightSum))
    const cy = Math.min(0.65, Math.max(0.18, weightedY / weightSum))
    const boxW = 0.34
    const boxH = 0.38

    return {
      faceBox: {
        x: Math.max(0, cx - boxW / 2),
        y: Math.max(0, cy - boxH / 2),
        width: boxW,
        height: boxH,
      },
      brightness,
      contrastScore,
    }
  } catch {
    return { faceBox: null, brightness: 128, contrastScore: 50 }
  }
}

export async function runTeamPhotoAiScan(params: {
  img: HTMLImageElement | null
  imageSrc: string
  fileName?: string
  aspectRatio?: number
}): Promise<PortraitScanAnalysis> {
  const aspectRatio = params.aspectRatio || 4 / 5
  const fileHints = extractHintsFromFileName(params.fileName)

  let serverScan: {
    provider: "openai" | "gemini" | "smart-local"
    scan: {
      hasPerson: boolean
      faceBox: NormalizedFaceBox | null
      detectedName: string | null
      detectedDesignation: string | null
      detectedLinkedinUrl: string | null
      portraitQuality: "excellent" | "good" | "needs-crop" | "low-light"
      summary: string
    } | null
  } | null = null

  try {
    const bodyPayload: Record<string, string> = {}
    if (params.imageSrc.startsWith("data:image/")) {
      bodyPayload.imageDataUrl = params.imageSrc
    } else if (/^https?:\/\//i.test(params.imageSrc)) {
      bodyPayload.imageUrl = params.imageSrc
    }
    if (params.fileName) bodyPayload.fileName = params.fileName

    if (bodyPayload.imageDataUrl || bodyPayload.imageUrl) {
      const res = await fetch("/api/admin/team-scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyPayload),
      })
      if (res.ok) {
        serverScan = (await res.json()) as typeof serverScan
      }
    }
  } catch {
    // non-blocking, proceed cleanly with local client AI scan
  }

  const nw = params.img?.naturalWidth || 640
  const nh = params.img?.naturalHeight || 480

  if (serverScan?.scan && (serverScan.provider === "openai" || serverScan.provider === "gemini")) {
    const s = serverScan.scan
    const crop = computeCropFromFaceBox(s.faceBox, nw, nh, aspectRatio)
    return {
      provider: serverScan.provider,
      hasPerson: s.hasPerson,
      faceBox: s.faceBox,
      detectedName: s.detectedName || fileHints.name,
      detectedDesignation: s.detectedDesignation || fileHints.designation,
      detectedLinkedinUrl: s.detectedLinkedinUrl,
      portraitQuality: s.portraitQuality,
      summary: s.summary,
      recommendedCrop: crop,
    }
  }

  // Built-in client AI scan: native FaceDetector API -> Canvas portrait saliency analyzer
  let detectedBox: NormalizedFaceBox | null = null
  let provider: "face-detector" | "portrait-ai" = "portrait-ai"

  if (params.img) {
    detectedBox = await detectFaceWithBrowserApi(params.img)
    if (detectedBox) {
      provider = "face-detector"
    }
  }

  const saliency = params.img
    ? analyzePortraitSaliencyOnCanvas(params.img)
    : { faceBox: null, brightness: 128, contrastScore: 60 }

  if (!detectedBox) {
    detectedBox = saliency.faceBox
  }

  const recommendedCrop = computeCropFromFaceBox(detectedBox, nw, nh, aspectRatio)

  let portraitQuality: PortraitScanAnalysis["portraitQuality"] = "good"
  if (saliency.brightness < 62) {
    portraitQuality = "low-light"
  } else if (Math.abs(nw / Math.max(1, nh) - aspectRatio) > 0.45) {
    portraitQuality = "needs-crop"
  } else if (detectedBox && saliency.contrastScore >= 24 && nw >= 400) {
    portraitQuality = "excellent"
  }

  const summaryParts: string[] = []
  if (provider === "face-detector") {
    summaryParts.push("Face localized & framed with upper headroom.")
  } else if (detectedBox) {
    summaryParts.push("Subject saliency centered for the 4:3 Leadership card.")
  } else {
    summaryParts.push("Applied balanced portrait framing for About Us card.")
  }
  if (portraitQuality === "low-light") {
    summaryParts.push("Photo appears dark — brighter lighting recommended.")
  } else if (nw < 320 || nh < 260) {
    summaryParts.push("Low resolution detected; sharper image recommended.")
  }

  return {
    provider,
    hasPerson: Boolean(detectedBox || saliency.contrastScore > 10),
    faceBox: detectedBox,
    detectedName: fileHints.name,
    detectedDesignation: fileHints.designation,
    detectedLinkedinUrl: null,
    portraitQuality,
    summary: summaryParts.join(" "),
    recommendedCrop,
  }
}

export { renderCroppedImageDataUrl } from "@/lib/image-crop-utils"
