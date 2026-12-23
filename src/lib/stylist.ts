import { harmonize, profile } from './color.ts'
import { OCCASION_LABEL, STYLE_LABEL, WEATHER_LABEL } from './labels.ts'
import type { Brief, Category, HarmonyKind, Item, Look, Occasion, Season, Style, Weather } from './types.ts'

/** How well each style suits an occasion, 0 to 1. */
const STYLE_FIT: Record<Occasion, Record<Style, number>> = {
  'Everyday Casual': { Casual: 1, Streetwear: 0.9, 'Smart Casual': 0.75, Sport: 0.55, Formal: 0.35 },
  'Office/Work': { 'Smart Casual': 1, Formal: 0.95, Casual: 0.45, Streetwear: 0.15, Sport: 0 },
  'Date Night': { 'Smart Casual': 1, Formal: 0.75, Casual: 0.7, Streetwear: 0.65, Sport: 0.05 },
  'Evening Out': { Formal: 1, 'Smart Casual': 0.9, Streetwear: 0.5, Casual: 0.4, Sport: 0 },
  'Sport/Gym': { Sport: 1, Casual: 0.5, Streetwear: 0.4, 'Smart Casual': 0, Formal: 0 },
}

const SEASON_FIT: Record<Weather, Record<Season, number>> = {
  Warm: { Summer: 1, All: 0.9, 'Spring/Fall': 0.5, Winter: 0 },
  Mild: { 'Spring/Fall': 1, All: 0.9, Summer: 0.6, Winter: 0.45 },
  Cold: { Winter: 1, All: 0.85, 'Spring/Fall': 0.6, Summer: 0.1 },
}

const DRESSINESS: Record<Style, number> = { Sport: 0, Streetwear: 1, Casual: 1.4, 'Smart Casual': 2.6, Formal: 3.6 }

/** Below this on either scale, a piece is left out of the brief. */
const MIN_FIT = 0.35

const TITLES: Record<Occasion, string[]> = {
  'Everyday Casual': ['Sekin shanba', 'Burchakdagi stol', 'Uzun yo‘l', 'Birinchi qahva', 'Deraza oldida', 'Ishdan keyin'],
  'Office/Work': ['Aniq to‘qqiz', 'Jimgina ishonch', 'Yakuniy dalil', 'Burchakdagi ofis', 'Ofisdan kechki ovqatga', 'Ikkinchi suhbat'],
  'Date Night': ['Ikki kishilik stol', 'Oxirgi poyezd', 'Eng yaxshi joy', 'Desertgacha qoling', 'Yana bir raund', 'Yaqinroq'],
  'Evening Out': ['Yashirin chiroqlar', 'VIP ro‘yxat', 'Finaldan keyin', 'Tungi ohang', 'So‘nggi vagon', 'Ikkinchi parda'],
  'Sport/Gym': ['Qizishuv', 'Shaxsiy rekord', 'Ertalabki mashg‘ulot', 'Yana bitta takror', 'Yugurish yo‘lagi', 'Sovutish'],
}

const MOOD: Record<Occasion, string> = {
  'Everyday Casual': 'yengil va o‘ylangan',
  'Office/Work': 'o‘tkir, ammo qattiq emas',
  'Date Night': 'silliq, ammo erkin',
  'Evening Out': 'nafis, ammo yengil',
  'Sport/Gym': 'harakatga qulay',
}

const CORE: Category[] = ['Top', 'Bottom', 'Shoes']
const CORE_NOUN: Partial<Record<Category, string>> = { Top: 'ustki qism', Bottom: 'pastki qism', Shoes: 'poyabzal' }

export type Rng = () => number

export function fits(item: Item, brief: Brief): boolean {
  return STYLE_FIT[brief.occasion][item.style] >= MIN_FIT && SEASON_FIT[brief.weather][item.season] >= MIN_FIT
}

function fitScore(item: Item, brief: Brief): number {
  return STYLE_FIT[brief.occasion][item.style] * 0.65 + SEASON_FIT[brief.weather][item.season] * 0.35
}

interface Pool {
  byCategory: Record<Category, Item[]>
  /** Core categories where nothing suits the brief, so the closest pieces stand in. */
  stretched: Category[]
  /** Core categories with no items at all. */
  missing: Category[]
}

function buildPool(items: Item[], brief: Brief): Pool {
  const byCategory: Record<Category, Item[]> = { Top: [], Bottom: [], Shoes: [], Outerwear: [], Accessory: [] }
  const stretched: Category[] = []
  const missing: Category[] = []
  for (const category of Object.keys(byCategory) as Category[]) {
    const all = items.filter((i) => i.category === category).sort((a, b) => fitScore(b, brief) - fitScore(a, brief))
    const suitable = all.filter((i) => fits(i, brief))
    byCategory[category] = suitable
    if (!CORE.includes(category) || suitable.length > 0) continue
    if (all.length === 0) {
      missing.push(category)
    } else {
      stretched.push(category)
      byCategory[category] = all.slice(0, 2)
    }
  }
  // Anything off-season for warm weather is an extra layer nobody needs.
  if (brief.weather === 'Warm') byCategory.Outerwear = []
  return { byCategory, stretched, missing }
}

export interface Availability {
  /** Ids of the pieces the stylist will consider. */
  inPlay: Set<string>
  /** Distinct top, bottom and shoe pairings. */
  combinations: number
  missing: Category[]
}

export function availability(items: Item[], brief: Brief): Availability {
  const { byCategory, missing } = buildPool(items, brief)
  return {
    inPlay: new Set(Object.values(byCategory).flat().map((i) => i.id)),
    combinations: CORE.reduce((n, c) => n * byCategory[c].length, 1),
    missing,
  }
}

type Core = [top: Item, bottom: Item, shoes: Item]

const coreKey = (core: Item[]) => core.slice(0, 3).map((i) => i.id).join('|')
export const lookCoreKey = (look: Look) => look.itemIds.slice(0, 3).join('|')

function scoreCore(core: Core, brief: Brief): number {
  const fit = core.map((i) => fitScore(i, brief))
  const fitTotal = (fit[0] + fit[1] + fit[2]) / 3 * 0.6 + Math.min(...fit) * 0.4

  const dress = core.map((i) => DRESSINESS[i.style])
  const gap = Math.max(...dress) - Math.min(...dress)
  const coherence = 1 - Math.max(0, gap - 1.2) / 2.4

  const [top, bottom] = core.map((i) => profile(i.color))
  const contrast = Math.min(1, Math.abs(top.lightness - bottom.lightness) / 0.3)

  return fitTotal * 0.45 + harmonize(core.map((i) => i.color)).score * 0.33 + coherence * 0.15 + contrast * 0.07
}

/** Adds outerwear and an accessory, but only where they keep the colors working. */
function finish(core: Core, pool: Pool, brief: Brief, rng: Rng): Item[] {
  const look: Item[] = [...core]
  const pickBest = (options: Item[]) =>
    options
      .map((item) => ({
        item,
        harmony: harmonize([...look, item].map((i) => i.color)).score,
        rank: harmonize([...look, item].map((i) => i.color)).score + fitScore(item, brief) * 0.4 + rng() * 0.12,
      }))
      .sort((a, b) => b.rank - a.rank)[0]

  const outer = pickBest(pool.byCategory.Outerwear)
  if (outer && (brief.weather === 'Cold' || rng() < 0.6)) look.push(outer.item)

  const before = harmonize(look.map((i) => i.color)).score
  const accessory = pickBest(pool.byCategory.Accessory)
  if (accessory && accessory.harmony >= before - 0.05) look.push(accessory.item)
  return look
}

function join(words: string[]): string {
  return words.length < 2 ? (words[0] ?? '') : `${words.slice(0, -1).join(', ')} va ${words.at(-1)}`
}

const sentenceCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase()

/** Number of phrasings per sentence, so three looks side by side never read the same. */
const VOICES = 3

function explain(look: Item[], kind: HarmonyKind, brief: Brief, voice: number): string {
  const say = (options: string[]) => options[voice % options.length]
  const colored = look.map((item) => ({ item, color: profile(item.color) }))
  const accents = colored.filter((c) => !c.color.neutral)
  const neutrals = colored.filter((c) => c.color.neutral)
  const byLight = [...colored].sort((a, b) => b.color.lightness - a.color.lightness)
  const [lightest, darkest] = [byLight[0], byLight.at(-1)!]
  const names = (list: typeof colored) => join([...new Set(list.map((c) => c.color.name.toLowerCase()))])
  const pair = sentenceCase(names(accents))
  const accent = accents[0]?.item
  const anchor = neutrals[0]?.item
  const low = (t: string) => t.charAt(0).toLowerCase() + t.slice(1)

  const color: Record<HarmonyKind, () => string> = {
    complementary: () =>
      say([
        `${pair} ranglar g‘ildiragida qarama-qarshi joylashgan — shuning uchun bir-birini yanada boy ko‘rsatadi.`,
        anchor
          ? `${pair} ranglar g‘ildiragida qarama-qarshi turadi, ${anchor.name} esa muvozanatni saqlaydi.`
          : `${pair} — qarama-qarshi ranglar, libosga energiya beradi.`,
        `Ranglar g‘ildiragida ${low(pair)} qarama-qarshi tomonlarda turadi — shuning uchun uyg‘unlik aniq seziladi.`,
      ]),
    accent: () =>
      say([
        `Faqat ${accent!.name} rang beradi, qolgan hamma narsa neytral qoladi.`,
        `${sentenceCase(names(neutrals))} fonida ${accent!.name} asosiy urg‘uga aylanadi.`,
        `Atrofdagi neytral ranglar ${accent!.name}ni ajralib turishga yordam beradi.`,
      ]),
    monochrome: () =>
      say([
        `${join(accents.map((c) => c.item.name))} bitta rang oilasidan — libos bitta toza chiziqdek o‘qiladi.`,
        `Bitta rangda qolish libosni uzunroq va o‘ylangan ko‘rsatadi.`,
      ]),
    analogous: () =>
      say([
        `${pair} ranglar g‘ildiragida qo‘shnilar — ular osongina uyg‘unlashadi.`,
        `Rangdan rangga o‘tish kichik qadam, shuning uchun libos tinch ko‘rinadi.`,
      ]),
    contrast: () =>
      say([
        `Bu yerda och rang to‘q bilan yonma-yon ishlaydi: ${lightest.item.name} va ${darkest.item.name}.`,
        `${lightest.color.name} to‘q ${darkest.color.name.toLowerCase()} bilan — yorqin ranglarsiz toza kontrast.`,
        `Palitra to‘liq neytral, shuning uchun ${lightest.color.name.toLowerCase()}dan ${darkest.color.name.toLowerCase()}ga o‘tish libos shaklini belgilaydi.`,
      ]),
    tonal: () =>
      say([
        `Har bir buyum bitta sokin oralig‘ida qoladi: ${lightest.color.name.toLowerCase()}dan ${darkest.color.name.toLowerCase()}gacha.`,
        `Yaqin neytral ohanglar boshdan oyoqqacha cho‘ziladi — siluet uzilmaydi.`,
      ]),
    muted: () =>
      say([
        `${pair} — ikkisi ham yumshoq ohanglar, shuning uchun yonma-yon tinchgina turadi.`,
        `Hech qaysi rang baland ovozda emas, shuning uchun ${low(pair)} raqobatsiz bir libosda yashay oladi.`,
      ]),
    bold: () => `${pair} — ataylab baland kombinatsiya, shuning uchun qolganini sodda tuting.`,
  }

  const byDress = look.slice(0, 3).sort((a, b) => DRESSINESS[a.style] - DRESSINESS[b.style])
  const [relaxed, dressy] = [byDress[0], byDress[2]]
  const styleWord = (item: Item) => STYLE_LABEL[item.style].toLowerCase()
  const mix = `${styleWord(relaxed)} va ${styleWord(dressy)} aralashmasi libosni ${MOOD[brief.occasion]} qiladi.`
  const style =
    relaxed.style === dressy.style
      ? `Uchala asosiy buyum ham ${styleWord(relaxed)} uslubida — kayfiyat boshdan oyoqqacha saqlanadi.`
      : DRESSINESS[dressy.style] < DRESSINESS['Smart Casual']
        ? say([
            `${relaxed.name} va ${dressy.name} bir xil yengil kayfiyatni ulashadi.`,
            `Yengil shakllar libosni ${MOOD[brief.occasion]} qiladi.`,
            mix,
          ])
        : say([
            `${dressy.name} ${relaxed.name}ni yanada ko‘taradi.`,
            mix,
            `${relaxed.name} ${dressy.name}ni haddan tashqari rasmiylikdan saqlaydi.`,
          ])

  const outer = look.find((i) => i.category === 'Outerwear')
  const accessory = look.find((i) => i.category === 'Accessory')
  const layer =
    outer &&
    (brief.weather === 'Cold'
      ? say([`sovuq uchun ${outer.name}ni kiying`, `${outer.name}ni ustiga tashlang`, `${outer.name} bilan chiqing`])
      : say([`kun o‘tib sovuq tushsa ${outer.name} tayyor tursin`, `${outer.name}ni ustiga tashlang`]))
  const extras = [layer, accessory && `${accessory.name} bilan yakunlang`].filter((t): t is string => Boolean(t))
  const last = extras.length ? ` ${join(extras).replace(/^./, (c) => c.toUpperCase())}.` : ''

  return `${color[kind]()} ${style}${last}`
}

let sequence = 0

function toLook(look: Item[], brief: Brief, onPage: Look[], rng: Rng): Look {
  const all = TITLES[brief.occasion]
  const free = all.filter((t) => !onPage.some((l) => l.title === t))
  const titles = free.length ? free : all
  const voices = [...Array(VOICES).keys()].filter((v) => !onPage.some((l) => l.voice === v))
  const voice = voices[Math.floor(rng() * voices.length)] ?? 0
  const { kind } = harmonize(look.map((i) => i.color))
  return {
    id: `look-${Date.now().toString(36)}-${sequence++}`,
    title: titles[Math.floor(rng() * titles.length)],
    why: explain(look, kind, brief, voice),
    voice,
    harmony: kind,
    brief,
    itemIds: look.map((i) => i.id),
  }
}

export interface StyleRequest {
  items: Item[]
  brief: Brief
  count: number
  /** Looks that stay on screen: never repeated, and new looks are steered away from them. */
  keep?: Look[]
  /** Core keys already shown, oldest first. Fresh combinations are preferred over these. */
  seen?: string[]
  rng?: Rng
}

export function styleLooks({ items, brief, count, keep = [], seen = [], rng = Math.random }: StyleRequest): Look[] {
  const pool = buildPool(items, brief)
  if (pool.missing.length) return []

  const byId = new Map(items.map((i) => [i.id, i]))
  // Capped per category so a very large wardrobe still styles instantly.
  const [tops, bottoms, shoes] = CORE.map((c) => pool.byCategory[c].slice(0, 24))
  const kept = new Set(keep.map(lookCoreKey))

  const candidates = tops
    .flatMap((t) => bottoms.flatMap((b) => shoes.map((s): Core => [t, b, s])))
    .filter((core) => !kept.has(coreKey(core)))
    .map((core) => {
      const seenAt = seen.lastIndexOf(coreKey(core))
      const staleness = seenAt < 0 ? 0 : 0.3 + (0.3 * (seenAt + 1)) / seen.length
      return { core, score: scoreCore(core, brief) - staleness + rng() * 0.06 }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 400)

  const chosenCores: Item[][] = keep.map((l) => l.itemIds.slice(0, 3).map((id) => byId.get(id)!))
  const looks: Look[] = []

  while (looks.length < count && candidates.length) {
    // Every piece shared with a look already on the page costs a little, so the set stays varied.
    const overlap = (core: Core) =>
      chosenCores.reduce(
        (sum, other) =>
          sum + (other[0] === core[0] ? 0.09 : 0) + (other[1] === core[1] ? 0.08 : 0) + (other[2] === core[2] ? 0.04 : 0),
        0,
      )
    let best = 0
    let bestScore = -Infinity
    candidates.forEach((c, i) => {
      const score = c.score - overlap(c.core)
      if (score > bestScore) [best, bestScore] = [i, score]
    })
    const [{ core }] = candidates.splice(best, 1)
    const look = toLook(finish(core, pool, brief, rng), brief, [...keep, ...looks], rng)
    chosenCores.push(core)
    looks.push(look)
  }
  return looks
}

const listCategories = (categories: Category[]) => join(categories.map((c) => CORE_NOUN[c]!))

export function missingMessage(missing: Category[]): string {
  return `Libos uchun ustki qism, pastki qism va poyabzal kerak. Boshlash uchun garderobingizga ${listCategories(missing)} qo‘shing.`
}

/** Plain-language notes about where the wardrobe falls short of the brief. */
export function wardrobeNotes(items: Item[], brief: Brief, shown: number): string[] {
  const pool = buildPool(items, brief)
  const notes: string[] = []
  const label = OCCASION_LABEL[brief.occasion].toLowerCase()
  const weather = WEATHER_LABEL[brief.weather].toLowerCase()
  if (pool.stretched.length) {
    notes.push(`Garderobingizdagi ${listCategories(pool.stretched)} ${label} uchun ${weather} havoda yetarli mos emas — shuning uchun eng yaqin variantlar ishlatildi.`)
  }
  if (brief.weather === 'Cold' && pool.byCategory.Outerwear.length === 0) {
    notes.push(`Sovuq havoda ${label} uchun mos tashqi kiyim topilmadi — qo‘shimcha qatlamni rejalashtiring.`)
  }
  if (shown > 0 && shown < 3) {
    notes.push(`Garderobingiz bu holat uchun atigi ${shown === 1 ? 'bitta libos' : 'ikki libos'} beradi. Ko‘proq variant uchun buyumlar qo‘shing.`)
  }
  return notes
}
