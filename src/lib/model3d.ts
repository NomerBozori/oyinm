import type { Item } from './types.ts'

/** Garment meshes baked into the 3D models (public/models/male.glb, female.glb). */
export type GarmentSlot =
  | 'tee'
  | 'longsleeve'
  | 'shirt'
  | 'jeans'
  | 'trousers'
  | 'joggers'
  | 'coat'
  | 'sneakers'
  | 'loafers'
  | 'bag'

export const GARMENT_SLOTS: GarmentSlot[] = [
  'tee', 'longsleeve', 'shirt', 'jeans', 'trousers', 'joggers', 'coat', 'sneakers', 'loafers', 'bag',
]

/** Sample wardrobe pieces map to the exact mesh that was modelled for them. */
const SAMPLE_SLOT: Record<string, GarmentSlot> = {
  'white-tee': 'tee',
  'oxford-shirt': 'shirt',
  'burgundy-half-zip': 'longsleeve',
  'olive-trousers': 'trousers',
  'charcoal-trousers': 'trousers',
  'black-joggers': 'joggers',
  'white-sneakers': 'sneakers',
  'brown-loafers': 'loafers',
  'camel-coat': 'coat',
  'cognac-tote': 'bag',
}

/**
 * Which 3D garment stands in for a wardrobe item. Uploaded photos have no mesh of
 * their own, so they borrow the closest shape and take the item's colour.
 */
export function slotFor(item: Item): GarmentSlot {
  const sample = SAMPLE_SLOT[item.id]
  if (sample) return sample
  switch (item.category) {
    case 'Top':
      return item.style === 'Formal' || item.style === 'Smart Casual'
        ? 'shirt'
        : item.style === 'Sport' || item.style === 'Streetwear'
          ? 'longsleeve'
          : 'tee'
    case 'Bottom':
      return item.style === 'Formal' ? 'trousers' : item.style === 'Sport' ? 'joggers' : 'jeans'
    case 'Shoes':
      return item.style === 'Formal' ? 'loafers' : 'sneakers'
    case 'Outerwear':
      return 'coat'
    case 'Accessory':
      return 'bag'
  }
}
