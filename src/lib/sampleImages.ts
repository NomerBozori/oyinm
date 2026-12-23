import type { Item } from './types.ts'

const files = import.meta.glob<string>('../assets/samples/*.webp', { eager: true, import: 'default', query: '?url' })
const byId = new Map(Object.entries(files).map(([path, url]) => [path.split('/').at(-1)!.replace('.webp', ''), url]))

/** Uploaded photos carry their own data URL. Samples resolve here, so stored data never holds a build-specific path. */
export function imageFor(item: Item): string | undefined {
  return item.image ?? byId.get(item.id)
}
