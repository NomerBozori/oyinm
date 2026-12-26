import { OCCASION_LABEL, WEATHER_LABEL } from '../lib/labels.ts'
import type { Item, SavedLook } from '../lib/types.ts'
import { TrashIcon } from './icons.tsx'
import { LookCard } from './LookCard.tsx'
import { Button, Empty } from './ui.tsx'

interface Props {
  saved: SavedLook[]
  items: Item[]
  onRemove: (look: SavedLook) => void
  onGenerate: () => void
}

export function Saved({ saved, items, onRemove, onGenerate }: Props) {
  return (
    <>
      <h1 className="text-[clamp(2.125rem,6vw,4.5rem)] leading-none tracking-[-0.035em]">Saqlangan looklar</h1>
      {saved.length === 0 ? (
        <div className="mt-10">
          <Empty title="Hali saqlangan looklar yo‘q" action={<Button onClick={onGenerate}>Look yaratish</Button>}>
            Libos yaxshi chiqsa, uni saqlang — keyingi safar kiyinishda shu yerda kutib turadi.
          </Empty>
        </div>
      ) : (
        <div className="mt-10 grid gap-x-6 gap-y-14 lg:grid-cols-3 xl:gap-x-10">
          {saved.map((look) => (
            <LookCard
              key={look.id}
              look={look}
              items={items}
              meta={<p className="mt-1">{OCCASION_LABEL[look.brief.occasion]}, {WEATHER_LABEL[look.brief.weather].toLowerCase()} ob-havo</p>}
              actions={<Button variant="outline" onClick={() => onRemove(look)}><TrashIcon />O‘chirish</Button>}
            />
          ))}
        </div>
      )}
    </>
  )
}
