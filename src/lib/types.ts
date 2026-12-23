export const CATEGORIES = ['Top', 'Bottom', 'Shoes', 'Outerwear', 'Accessory'] as const
export const STYLES = ['Casual', 'Streetwear', 'Smart Casual', 'Formal', 'Sport'] as const
export const SEASONS = ['All', 'Summer', 'Winter', 'Spring/Fall'] as const
export const OCCASIONS = ['Everyday Casual', 'Office/Work', 'Date Night', 'Evening Out', 'Sport/Gym'] as const
export const WEATHERS = ['Warm', 'Mild', 'Cold'] as const

export type Category = (typeof CATEGORIES)[number]
export type Style = (typeof STYLES)[number]
export type Season = (typeof SEASONS)[number]
export type Occasion = (typeof OCCASIONS)[number]
export type Weather = (typeof WEATHERS)[number]

export interface Item {
  id: string
  name: string
  category: Category
  /** Hex color, e.g. "#5a1a22". */
  color: string
  style: Style
  season: Season
  /** JPEG data URL for uploaded photos. Samples have none: they resolve a bundled image by id. */
  image?: string
}

export interface Brief {
  occasion: Occasion
  weather: Weather
}

export type HarmonyKind =
  | 'complementary'
  | 'accent'
  | 'monochrome'
  | 'analogous'
  | 'contrast'
  | 'tonal'
  | 'muted'
  | 'bold'

export interface Look {
  id: string
  title: string
  why: string
  /** Which phrasing `why` uses, so looks shown together can vary. */
  voice: number
  harmony: HarmonyKind
  brief: Brief
  /** Ordered: top, bottom, shoes, then outerwear and accessory when present. */
  itemIds: string[]
}

export interface SavedLook extends Look {
  savedAt: number
}
