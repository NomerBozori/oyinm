import type { CSSProperties } from 'react'
import { imageFor } from '../lib/sampleImages.ts'
import type { Category, Item } from '../lib/types.ts'

type Box = [left: number, top: number, width: number, height: number]

/** Where each piece lies on the 4:5 board, in percent. Boxes never overlap, whatever the photo's shape. */
const LAYOUTS: Record<'core' | 'outer' | 'accessory' | 'full', Partial<Record<Category, Box>>> = {
  core: { Top: [6, 7, 50, 50], Bottom: [59, 7, 35, 84], Shoes: [8, 67, 45, 24] },
  accessory: { Top: [6, 6, 50, 45], Bottom: [60, 6, 34, 68], Accessory: [10, 57, 36, 36], Shoes: [54, 78, 40, 17] },
  outer: { Outerwear: [5, 6, 45, 62], Top: [54, 6, 41, 35], Bottom: [58, 45, 33, 50], Shoes: [7, 74, 42, 20] },
  full: { Outerwear: [5, 5, 44, 55], Top: [54, 5, 41, 33], Bottom: [61, 42, 31, 53], Accessory: [5, 65, 23, 29], Shoes: [31, 77, 29, 17] },
}

export function LookBoard({ items }: { items: Item[] }) {
  const has = (c: Category) => items.some((i) => i.category === c)
  const layout = LAYOUTS[has('Outerwear') ? (has('Accessory') ? 'full' : 'outer') : has('Accessory') ? 'accessory' : 'core']

  return (
    <ul className="relative aspect-4/5 w-full overflow-hidden bg-tile shadow-board">
      {items.map((item, i) => {
        const [left, top, width, height] = layout[item.category]!
        const style: CSSProperties = {
          left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%`, animationDelay: `${i * 70}ms`,
        }
        return (
          <li key={item.id} style={style} className={`animate-piece absolute ${blend(item)}`}>
            <Garment item={item} />
          </li>
        )
      })}
    </ul>
  )
}

/**
 * Lets a photo's white backdrop melt into the tile behind it. Belongs on the element that is
 * animated or transformed, because a blend mode inside one can't reach the tile.
 */
export const blend = (item: Item) => (item.image ? 'mix-blend-multiply' : '')

export function Garment({ item }: { item: Item }) {
  return (
    <img
      src={imageFor(item)}
      alt={item.name}
      title={item.name}
      draggable={false}
      className={`size-full object-contain ${item.image ? '' : 'drop-shadow-[0_8px_10px_rgb(0_0_0/0.13)]'}`}
    />
  )
}
