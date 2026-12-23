import { labDistance, rgbToHex, rgbToOklab } from './color.ts'

const MAX_EDGE = 640

export interface ProcessedPhoto {
  dataUrl: string
  /** Main garment color, estimated from the photo. */
  color: string
}

export class PhotoError extends Error {}

/** Shrinks a photo so dozens fit in localStorage, and reads the garment's main color from it. */
export async function processPhoto(file: File): Promise<ProcessedPhoto> {
  if (file.type && !file.type.startsWith('image/')) {
    throw new PhotoError('Bu fayl rasm emas. JPG, PNG yoki WebP rasm tanlang.')
  }
  const url = URL.createObjectURL(file)
  try {
    const img = await load(url)
    const { color, crop } = analyze(img)
    const sw = crop.width * img.naturalWidth
    const sh = crop.height * img.naturalHeight
    const scale = Math.min(1, MAX_EDGE / Math.max(sw, sh))
    const width = Math.max(1, Math.round(sw * scale))
    const height = Math.max(1, Math.round(sh * scale))
    const { canvas, ctx } = makeCanvas(width, height)
    // JPEG has no transparency, so cutouts get a white backdrop that the tiles blend away.
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, width, height)
    ctx.drawImage(img, crop.x * img.naturalWidth, crop.y * img.naturalHeight, sw, sh, 0, 0, width, height)
    return { dataUrl: canvas.toDataURL('image/jpeg', 0.82), color }
  } finally {
    URL.revokeObjectURL(url)
  }
}

async function load(url: string): Promise<HTMLImageElement> {
  const img = new Image()
  img.src = url
  try {
    await img.decode()
  } catch {
    throw new PhotoError('Bu brauzer ushbu rasmni ocholmadi. Uni JPG yoki PNG qilib saqlab, qayta urinib ko‘ring.')
  }
  return img
}

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new PhotoError('Bu brauzer rasmlarni qayta ishlay olmaydi.')
  return { canvas, ctx }
}

type Rgb = [number, number, number]

interface Analysis {
  color: string
  /** Part of the photo to keep, as fractions of its size. */
  crop: { x: number; y: number; width: number; height: number }
}

const WHOLE = { x: 0, y: 0, width: 1, height: 1 }

/** Finds the garment's main color, and trims empty margins when the background is plain. */
function analyze(img: HTMLImageElement): Analysis {
  const size = 56
  const { ctx } = makeCanvas(size, size)
  ctx.drawImage(img, 0, 0, size, size)
  const { data } = ctx.getImageData(0, 0, size, size)

  const pixels: { rgb: Rgb; lab: Rgb; x: number; y: number }[] = []
  let transparent = 0
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const p = (y * size + x) * 4
      if (data[p + 3] < 200) {
        transparent++
        continue
      }
      const rgb: Rgb = [data[p], data[p + 1], data[p + 2]]
      pixels.push({ rgb, lab: rgbToOklab(rgb), x, y })
    }
  }
  if (!pixels.length) return { color: '#8c8c8b', crop: WHOLE }

  let subject = pixels
  let plain = true
  if (transparent < size * size * 0.05) {
    // Treat the outer frame's typical color as background and drop everything close to it.
    const frame = pixels.filter((p) => p.x < 3 || p.y < 3 || p.x >= size - 3 || p.y >= size - 3)
    const median = (k: 0 | 1 | 2) => frame.map((p) => p.lab[k]).sort((a, b) => a - b)[frame.length >> 1]
    const background: Rgb = [median(0), median(1), median(2)]
    const foreground = pixels.filter((p) => labDistance(p.lab, background) > 0.09)
    const middle = pixels.filter((p) => Math.hypot(p.x - size / 2, p.y - size / 2) < size * 0.3)
    // Almost nothing left means the garment matches its background, like a white shirt on white.
    const visible = foreground.length > pixels.length * 0.1
    subject = visible ? foreground : middle
    plain = visible && frame.filter((p) => labDistance(p.lab, background) < 0.05).length > frame.length * 0.92
  }

  const bins = new Map<string, { sum: Rgb; count: number }>()
  for (const { rgb, lab } of subject) {
    const key = `${Math.round(lab[0] / 0.14)}|${Math.round(lab[1] / 0.05)}|${Math.round(lab[2] / 0.05)}`
    const bin = bins.get(key) ?? { sum: [0, 0, 0], count: 0 }
    bin.sum = [bin.sum[0] + rgb[0], bin.sum[1] + rgb[1], bin.sum[2] + rgb[2]]
    bin.count++
    bins.set(key, bin)
  }
  const top = [...bins.values()].sort((a, b) => b.count - a.count)[0]
  return { color: rgbToHex(top.sum.map((v) => v / top.count) as Rgb), crop: plain ? bounds(subject, size) : WHOLE }
}

/** Bounding box of the given pixels with a one-pixel margin on the analysis grid. */
function bounds(pixels: { x: number; y: number }[], size: number): Analysis['crop'] {
  const xs = pixels.map((p) => p.x)
  const ys = pixels.map((p) => p.y)
  const left = Math.max(0, Math.min(...xs) - 1)
  const top = Math.max(0, Math.min(...ys) - 1)
  const right = Math.min(size, Math.max(...xs) + 2)
  const bottom = Math.min(size, Math.max(...ys) + 2)
  return { x: left / size, y: top / size, width: (right - left) / size, height: (bottom - top) / size }
}
