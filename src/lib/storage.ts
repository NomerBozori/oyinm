import { SAMPLE_ITEMS } from './samples.ts'
import { CATEGORIES, SEASONS, STYLES, type Item, type SavedLook } from './types.ts'

export const WARDROBE_KEY = 'fitcraft:wardrobe:v2'
export const SAVED_KEY = 'fitcraft:saved:v2'

function read(key: string): unknown {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? null : JSON.parse(raw)
  } catch {
    return null
  }
}

/** False when the browser refused the write, usually because its storage quota is full. */
export function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

const has = (list: readonly string[], value: unknown) => typeof value === 'string' && list.includes(value)

function isItem(v: unknown): v is Item {
  const i = v as Item
  return (
    typeof i === 'object' && i !== null &&
    typeof i.id === 'string' && typeof i.name === 'string' &&
    has(CATEGORIES, i.category) && has(STYLES, i.style) && has(SEASONS, i.season) &&
    /^#[0-9a-f]{6}$/i.test(i.color)
  )
}

function isSavedLook(v: unknown): v is SavedLook {
  const l = v as SavedLook
  return (
    typeof l === 'object' && l !== null &&
    typeof l.id === 'string' && typeof l.title === 'string' && typeof l.why === 'string' &&
    typeof l.harmony === 'string' && typeof l.brief?.occasion === 'string' && Array.isArray(l.itemIds)
  )
}

export function loadWardrobe(): Item[] {
  const stored = read(WARDROBE_KEY)
  return Array.isArray(stored) ? stored.filter(isItem) : SAMPLE_ITEMS
}

export function loadSaved(): SavedLook[] {
  const stored = read(SAVED_KEY)
  return Array.isArray(stored) ? stored.filter(isSavedLook) : []
}
