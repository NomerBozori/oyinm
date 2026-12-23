import type { HarmonyKind } from './types.ts'

export interface NamedColor {
  name: string
  hex: string
}

/** Names used to describe any hex. The nearest one wins. */
export const COLOR_NAMES: NamedColor[] = [
  { name: 'Oq', hex: '#f1f1f0' },
  { name: 'Krem', hex: '#efe6d3' },
  { name: 'Och kulrang', hex: '#c9c9c8' },
  { name: 'Kulrang', hex: '#8c8c8b' },
  { name: 'Grafit', hex: '#424245' },
  { name: 'Qora', hex: '#1b1b1c' },
  { name: 'Bej', hex: '#d3bf9f' },
  { name: 'Kemel', hex: '#b58a5f' },
  { name: 'Jigarrang', hex: '#704a33' },
  { name: 'Shokolad', hex: '#46342a' },
  { name: 'To‘q ko‘k', hex: '#22304f' },
  { name: 'Djins', hex: '#4a6385' },
  { name: 'Ko‘k', hex: '#2f5fb8' },
  { name: 'Och ko‘k', hex: '#b3c9e8' },
  { name: 'Dengiz ko‘ki', hex: '#2b7375' },
  { name: 'Yashil', hex: '#2f7a4a' },
  { name: 'To‘q yashil', hex: '#2a4635' },
  { name: 'Zaytun', hex: '#61653f' },
  { name: 'Och zaytun', hex: '#a3ae93' },
  { name: 'Xantal', hex: '#c79a2c' },
  { name: 'Sariq', hex: '#f0d24a' },
  { name: 'To‘q sariq', hex: '#e0782c' },
  { name: 'Konyak', hex: '#a4552c' },
  { name: 'Qizil', hex: '#c22d2d' },
  { name: 'Bordo', hex: '#5e1c26' },
  { name: 'Pushdi', hex: '#e08aa6' },
  { name: 'Och pushdi', hex: '#ecccc6' },
  { name: 'Lavanda', hex: '#bdb1d8' },
  { name: 'Binafsha', hex: '#5f3a80' },
]

/** The short list offered as swatches in the add form. */
export const SWATCHES = [
  'Oq', 'Krem', 'Bej', 'Kemel', 'Jigarrang', 'Kulrang', 'Grafit', 'Qora', 'To‘q ko‘k',
  'Djins', 'Och ko‘k', 'Zaytun', 'Yashil', 'Xantal', 'To‘q sariq', 'Qizil', 'Bordo', 'Pushdi', 'Binafsha',
].map((name) => COLOR_NAMES.find((c) => c.name === name)!)

type Rgb = [number, number, number]

export function hexToRgb(hex: string): Rgb {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function rgbToHex([r, g, b]: Rgb): string {
  return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')
}

export function rgbToOklab([r, g, b]: Rgb): Rgb {
  const lin = (v: number) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  const [lr, lg, lb] = [lin(r), lin(g), lin(b)]
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

export function labDistance(a: Rgb, b: Rgb): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
}

export function colorName(hex: string): string {
  // Tint matters more than brightness here: a shaded white shirt is still white, not cream.
  const tint = ([l, a, b]: Rgb): Rgb => [l, a * 2, b * 2]
  const lab = tint(rgbToOklab(hexToRgb(hex)))
  let best = COLOR_NAMES[0]
  let bestDistance = Infinity
  for (const c of COLOR_NAMES) {
    const d = labDistance(lab, tint(rgbToOklab(hexToRgb(c.hex))))
    if (d < bestDistance) [best, bestDistance] = [c, d]
  }
  return best.name
}

/**
 * Hue on the painter's (red-yellow-blue) wheel, which is the one color-matching
 * advice for clothes is based on: there, green sits opposite red and orange opposite blue.
 */
const RGB_TO_RYB: [number, number][] = [
  [0, 0], [35, 60], [60, 120], [120, 180], [180, 215], [240, 240], [300, 300], [360, 360],
]

function wheelHue([r, g, b]: Rgb): number {
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  if (max === min) return 0
  const d = max - min
  const sector = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  const h = sector * 60
  const i = RGB_TO_RYB.findIndex(([from]) => from > h)
  const [x0, y0] = RGB_TO_RYB[i - 1]
  const [x1, y1] = RGB_TO_RYB[i]
  return y0 + ((h - x0) / (x1 - x0)) * (y1 - y0)
}

export interface ColorProfile {
  hex: string
  name: string
  /** 0 = black, 1 = white. */
  lightness: number
  chroma: number
  hue: number
  /** Goes with anything: greys, black, white, navy, and the camel-to-brown family. */
  neutral: boolean
}

export function profile(hex: string): ColorProfile {
  const rgb = hexToRgb(hex)
  const [lightness, a, b] = rgbToOklab(rgb)
  const chroma = Math.hypot(a, b)
  const labHue = ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360
  const grey = chroma < 0.035
  const navy = lightness < 0.4 && chroma < 0.12 && labHue > 240 && labHue < 290
  const earth = chroma < 0.1 && labHue > 45 && labHue < 95
  return { hex, name: colorName(hex), lightness, chroma, hue: wheelHue(rgb), neutral: grey || navy || earth }
}

export function hueDistance(a: number, b: number): number {
  const d = Math.abs(a - b) % 360
  return d > 180 ? 360 - d : d
}

export const HARMONY_LABEL: Record<HarmonyKind, string> = {
  complementary: 'Qo‘shimcha ranglar',
  accent: 'Neytral ranglar + bitta urg‘u',
  monochrome: 'Bitta rang',
  analogous: 'Yaqin ranglar',
  contrast: 'Yuqori kontrast',
  tonal: 'Ohangdosh neytral ranglar',
  muted: 'Yumshoq ranglar',
  bold: 'Jasur ranglar',
}

export interface Harmony {
  kind: HarmonyKind
  /** 0 to 1, higher is easier to wear. */
  score: number
}

/** Classifies a set of garment colors and scores how well they sit together. */
export function harmonize(hexes: string[]): Harmony {
  const colors = hexes.map(profile)
  const accents = colors.filter((c) => !c.neutral)

  if (accents.length === 0) {
    const l = colors.map((c) => c.lightness)
    const range = Math.max(...l) - Math.min(...l)
    return range > 0.45 ? { kind: 'contrast', score: 0.86 } : { kind: 'tonal', score: 0.8 }
  }
  if (accents.length === 1) return { kind: 'accent', score: 0.94 }

  let widest = 0
  for (const a of accents) for (const b of accents) widest = Math.max(widest, hueDistance(a.hue, b.hue))

  if (widest <= 20) return { kind: 'monochrome', score: 0.92 }
  if (widest <= 48) return { kind: 'analogous', score: 0.88 }

  // Complementary: every accent belongs to one of two opposite sides of the wheel.
  if (widest >= 135) {
    const anchor = accents[0].hue
    const twoSided = accents.every((c) => {
      const d = hueDistance(c.hue, anchor)
      return d <= 25 || d >= 135
    })
    if (twoSided) return { kind: 'complementary', score: 0.96 }
  }

  // No textbook relationship. Soft colors still get along; saturated ones fight.
  const intensity = accents.reduce((sum, c) => sum + c.chroma, 0) / accents.length
  const softness = 1 - Math.min(1, intensity / 0.13)
  const crowding = Math.max(0, accents.length - 2) * 0.12
  return softness > 0.4
    ? { kind: 'muted', score: 0.45 + softness * 0.3 - crowding }
    : { kind: 'bold', score: 0.3 + softness * 0.3 - crowding }
}
