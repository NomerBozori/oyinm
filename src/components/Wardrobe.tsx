import { useState } from 'react'
import { colorName } from '../lib/color.ts'
import { SEASON_LABEL, STYLE_LABEL } from '../lib/labels.ts'
import { CATEGORIES, SEASONS, STYLES, type Category, type Item, type Season, type Style } from '../lib/types.ts'
import { PlusIcon, TrashIcon } from './icons.tsx'
import { blend, Garment } from './LookBoard.tsx'
import { Button, Empty } from './ui.tsx'

const PLURAL: Record<Category, string> = { Top: 'Ustki qism', Bottom: 'Pastki qism', Shoes: 'Poyabzal', Outerwear: 'Tashqi kiyim', Accessory: 'Aksessuar' }

interface Props {
  items: Item[]
  hasSamples: boolean
  hasOwnItems: boolean
  onAdd: () => void
  onDelete: (item: Item) => void
  onRemoveSamples: () => void
  onRestoreSamples: () => void
}

export function Wardrobe({ items, hasSamples, hasOwnItems, onAdd, onDelete, onRemoveSamples, onRestoreSamples }: Props) {
  const [category, setCategory] = useState<Category | null>(null)
  const [style, setStyle] = useState<Style | ''>('')
  const [season, setSeason] = useState<Season | ''>('')

  // All-season pieces belong to every season, so a season filter keeps them in.
  const matching = items.filter((i) => (!style || i.style === style) && (!season || i.season === season || i.season === 'All'))
  const shown = matching.filter((i) => !category || i.category === category)
  const filtered = Boolean(category || style || season)
  const clear = () => {
    setCategory(null)
    setStyle('')
    setSeason('')
  }

  return (
    <>
      <h1 className="text-[clamp(2.125rem,6vw,4.5rem)] leading-none tracking-[-0.035em]">Garderob</h1>

      <div className="mt-6 flex flex-col gap-4 border-b border-line sm:mt-8 lg:flex-row lg:items-end lg:justify-between">
        <div role="group" aria-label="Toifa" className="-mx-4 flex gap-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:gap-6 sm:px-0 lg:order-first">
          {[null, ...CATEGORIES].map((c) => {
            const count = c ? matching.filter((i) => i.category === c).length : matching.length
            return (
              <button
                key={c ?? 'all'}
                type="button"
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
                className="min-h-11 border-b-2 border-transparent whitespace-nowrap text-soft transition-colors duration-200 -outline-offset-2! hover:text-ink aria-pressed:border-ink aria-pressed:text-ink"
              >
                {c ? PLURAL[c] : 'Hammasi'} <span className="tabular-nums">{count}</span>
              </button>
            )
          })}
        </div>
        <div className="order-first flex flex-wrap gap-2 lg:order-last lg:pb-2">
          <Filter label="Uslub" any="Har qanday uslub" value={style} options={STYLES} text={(s) => STYLE_LABEL[s]} onChange={setStyle} />
          <Filter label="Mavsum" any="Har qanday mavsum" value={season} options={SEASONS.filter((s) => s !== 'All')} text={(s) => SEASON_LABEL[s]} onChange={setSeason} />
          {filtered && (
            <button type="button" onClick={clear} className="min-h-11 px-2 underline underline-offset-4 hover:no-underline">
              Filtrlarni tozalash
            </button>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="mt-8">
          <Empty
            title="Garderobingiz bo‘sh"
            action={
              <div className="flex flex-wrap gap-2">
                <Button onClick={onAdd}><PlusIcon />Buyum qo‘shish</Button>
                <Button variant="outline" onClick={onRestoreSamples}>Namunalarni qaytarish</Button>
              </div>
            }
          >
            Bir nechta futbolka, shim va poyabzal rasmlarini qo‘shing — FitCraft liboslar tuza boshlaydi.
          </Empty>
        </div>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6 sm:mt-8 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-4 xl:gap-x-6 xl:gap-y-10">
          {!filtered && (
            <li>
              <button
                type="button"
                onClick={onAdd}
                className="group flex aspect-4/5 w-full flex-col items-center justify-center gap-2.5 border border-dashed border-[#a9a9a5] bg-white p-3 text-center transition-colors duration-200 hover:border-solid hover:border-ink sm:gap-3 sm:p-4"
              >
                <PlusIcon className="size-7 sm:size-8" />
                <span className="text-sm sm:text-base">
                  <span className="block font-medium">Buyum qo‘shish</span>
                  <span className="block text-soft">
                    <span className="pointer-coarse:hidden">Rasmni tashlang yoki tanlang</span>
                    <span className="hidden pointer-coarse:inline">Rasm oling yoki tanlang</span>
                  </span>
                </span>
              </button>
            </li>
          )}
          {shown.map((item) => <ItemCard key={item.id} item={item} onDelete={() => onDelete(item)} />)}
        </ul>
      )}

      {items.length > 0 && shown.length === 0 && (
        <Empty title="Bu filtrlarga hech narsa mos kelmadi" action={<Button variant="outline" onClick={clear}>Filtrlarni tozalash</Button>}>
          Jami {items.length} ta buyumingiz bor.
        </Empty>
      )}

      {hasSamples && hasOwnItems && (
        <p className="mt-14 border-t border-line pt-5 text-soft">
          Bu buyumlarning ba’zilari namunalardir.{' '}
          <button type="button" onClick={onRemoveSamples} className="text-ink underline underline-offset-4 hover:no-underline">
            Namunalarni olib tashlash
          </button>
        </p>
      )}
    </>
  )
}

function ItemCard({ item, onDelete }: { item: Item; onDelete: () => void }) {
  return (
    <li className="group animate-rise">
      <div className="relative aspect-4/5 overflow-hidden bg-tile transition-shadow duration-300 group-hover:shadow-board">
        <div className={`absolute inset-[11%] transition-transform duration-500 ease-settle group-hover:scale-[1.04] ${blend(item)}`}>
          <Garment item={item} />
        </div>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`O‘chirish: ${item.name}`}
          title="O‘chirish"
          className="absolute top-0 right-0 flex size-11 items-center justify-center text-soft transition-colors duration-200 -outline-offset-3! hover:bg-ink hover:text-white"
        >
          <TrashIcon />
        </button>
      </div>
      <h2 className="mt-3 leading-snug font-medium wrap-anywhere">{item.name}</h2>
      <p className="mt-1 flex items-center gap-2 text-soft">
        <span className="size-3.5 shrink-0 rounded-full border border-black/15" style={{ background: item.color }} role="img" aria-label={colorName(item.color)} title={colorName(item.color)} />
        {STYLE_LABEL[item.style]}
      </p>
    </li>
  )
}

function Filter<T extends string>({ label, any, value, options, onChange, text }: {
  label: string
  any: string
  value: T | ''
  options: readonly T[]
  onChange: (value: T | '') => void
  text?: (value: T) => string
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value as T | '')}
      className={`chevron min-h-11 appearance-none border bg-white pr-9 pl-3 text-[15px] transition-colors duration-200 hover:border-ink max-sm:min-w-0 max-sm:flex-1 sm:pr-10 sm:text-base ${value ? 'border-ink' : 'border-line'}`}
    >
      <option value="">{any}</option>
      {options.map((o) => <option key={o}>{text ? text(o) : o}</option>)}
    </select>
  )
}
