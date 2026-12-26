import { useState, type ReactNode } from 'react'
import { colorName, HARMONY_LABEL } from '../lib/color.ts'
import type { Category, Item, Look } from '../lib/types.ts'
import { CubeIcon } from './icons.tsx'
import { LookBoard } from './LookBoard.tsx'
import { TryOnDialog } from './TryOnDialog.tsx'
import { Button } from './ui.tsx'

/** Roughly how much of an outfit each piece covers, so the strip shows color in proportion. */
const COVERAGE: Record<Category, number> = { Outerwear: 4, Top: 3, Bottom: 3, Shoes: 1.2, Accessory: 1.2 }

export function LookCard({ look, items, meta, actions }: { look: Look; items: Item[]; meta?: ReactNode; actions: ReactNode }) {
  const [tryOnOpen, setTryOnOpen] = useState(false)
  const pieces = look.itemIds.map((id) => items.find((i) => i.id === id)).filter((i): i is Item => Boolean(i))
  const gone = look.itemIds.length - pieces.length

  return (
    <article className="flex flex-col gap-5 sm:max-lg:flex-row sm:max-lg:gap-8">
      <div className="sm:max-lg:w-[46%] sm:max-lg:shrink-0">
        <LookBoard key={look.id} items={pieces} />
      </div>
      <div className="flex flex-1 flex-col gap-5">
        <div>
          <h3 className="text-2xl leading-tight font-medium tracking-tight sm:text-[1.75rem]">{look.title}</h3>
          {meta}
          <p className="mt-2 leading-relaxed text-pretty text-soft">{look.why}</p>
          {gone > 0 && (
            <p className="mt-2 text-alert">
              {gone === 1 ? 'Bu lookning bitta buyumi endi garderobingizda yo‘q.' : `Bu lookning ${gone} ta buyumi endi garderobingizda yo‘q.`}
            </p>
          )}
        </div>
        <div className="mt-auto lg:max-xl:mt-auto">
          <HarmonyStrip look={look} pieces={pieces} />
          <div className="mt-5 flex flex-wrap gap-2">{actions}</div>
          <Button variant="outline" onClick={() => setTryOnOpen(true)} disabled={pieces.length === 0} className="mt-2 w-full">
            <CubeIcon />3D da kiyib ko‘rish
          </Button>
        </div>
      </div>
      {tryOnOpen && <TryOnDialog look={look} pieces={pieces} onClose={() => setTryOnOpen(false)} />}
    </article>
  )
}

function HarmonyStrip({ look, pieces }: { look: Look; pieces: Item[] }) {
  const names = [...new Set(pieces.map((i) => colorName(i.color)))]
  return (
    <div>
      <div className="mb-2 flex flex-wrap justify-between gap-x-4">
        <h4 className="font-medium">Rang uyg‘unligi</h4>
        <span>{HARMONY_LABEL[look.harmony] ?? ''}</span>
      </div>
      <div className="flex h-9 border border-line" aria-hidden="true">
        {pieces.map((item) => (
          <span key={item.id} className="border-r border-line last:border-r-0" style={{ background: item.color, flexGrow: COVERAGE[item.category], flexBasis: 0 }} />
        ))}
      </div>
      <p className="mt-1.5 text-[15px] text-soft">{names.join(', ')}</p>
    </div>
  )
}
