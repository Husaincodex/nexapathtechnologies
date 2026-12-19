export function readImageFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error("Failed to read file"))
    reader.onload = () => resolve(String(reader.result || ""))
    reader.readAsDataURL(file)
  })
}

export function computeCropViewportMetrics(params: {
  naturalWidth: number
  naturalHeight: number
  aspectRatio: number
  zoom: number
  rotationDeg: number
  frameBoxWidth: number
}) {
  const { naturalWidth, naturalHeight, aspectRatio, zoom, rotationDeg, frameBoxWidth } = params
  const swapAxes = Math.abs(rotationDeg % 180) === 90
  const effWidth = swapAxes ? naturalHeight : naturalWidth
  const effHeight = swapAxes ? naturalWidth : naturalHeight

  const frameBoxHeight = Math.round(frameBoxWidth / aspectRatio)
  const coverScale = Math.max(
    frameBoxWidth / Math.max(1, effWidth),
    frameBoxHeight / Math.max(1, effHeight),
  )
  const drawScale = coverScale * Math.max(1, zoom)
  const scaledW = effWidth * drawScale
  const scaledH = effHeight * drawScale
  const maxOffsetX = Math.max(0, (scaledW - frameBoxWidth) / 2)
  const maxOffsetY = Math.max(0, (scaledH - frameBoxHeight) / 2)

  return {
    effWidth,
    effHeight,
    frameBoxHeight,
    drawScale,
    scaledW,
    scaledH,
    maxOffsetX,
    maxOffsetY,
  }
}

export function renderCroppedImageDataUrl(params: {
  img: HTMLImageElement
  aspectRatio: number
  zoom: number
  panX: number
  panY: number
  rotationDeg: number
  outputWidth?: number
  mimeType?: "image/jpeg" | "image/webp" | "image/png"
  quality?: number
  backgroundColor?: string
}): string {
  const {
    img,
    aspectRatio,
    zoom,
    panX,
    panY,
    rotationDeg,
    mimeType = "image/jpeg",
    quality = 0.9,
    backgroundColor = "#06161E",
  } = params
  const outW = params.outputWidth || 640
  const outH = Math.max(120, Math.round(outW / aspectRatio))

  const rotRad = ((rotationDeg % 360) * Math.PI) / 180
  const { drawScale, maxOffsetX, maxOffsetY } = computeCropViewportMetrics({
    naturalWidth: img.naturalWidth,
    naturalHeight: img.naturalHeight,
    aspectRatio,
    zoom,
    rotationDeg,
    frameBoxWidth: outW,
  })

  const canvas = document.createElement("canvas")
  canvas.width = outW
  canvas.height = outH
  const ctx = canvas.getContext("2d")
  if (!ctx) {
    throw new Error("Unable to access 2D canvas context")
  }

  ctx.fillStyle = backgroundColor
  ctx.fillRect(0, 0, outW, outH)

  const offsetX = -panX * maxOffsetX
  const offsetY = -panY * maxOffsetY

  ctx.save()
  ctx.translate(outW / 2 + offsetX, outH / 2 + offsetY)
  ctx.rotate(rotRad)
  ctx.drawImage(
    img,
    -(img.naturalWidth * drawScale) / 2,
    -(img.naturalHeight * drawScale) / 2,
    img.naturalWidth * drawScale,
    img.naturalHeight * drawScale,
  )
  ctx.restore()

  return canvas.toDataURL(mimeType, quality)
}
