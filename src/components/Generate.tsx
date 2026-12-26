import { useRef } from 'react'
import { flushSync } from 'react-dom'
import { OCCASION_LABEL, WEATHER_LABEL } from '../lib/labels.ts'
import { availability, missingMessage, wardrobeNotes } from '../lib/stylist.ts'
import { OCCASIONS, WEATHERS, type Brief, type Item, type Look, type Occasion, type Weather } from '../lib/types.ts'
import { BookmarkIcon, PlusIcon, ShuffleIcon } from './icons.tsx'
import { blend, Garment } from './LookBoard.tsx'
import { LookCard } from './LookCard.tsx'
import { Button, Choice } from './ui.tsx'

const OCCASION_TITLE: Record<Occasion, string> = {
  'Everyday Casual': 'Har kungi ko‘rinish',
  'Office/Work': 'Ish uchun ko‘rinish',
  'Date Night': 'Uchrashuv oqshomi',
  'Evening Out': 'Kechki ko‘rinish',
  'Sport/Gym': 'Sport ko‘rinish',
}
const WEATHER_TITLE: Record<Weather, string> = { Warm: 'issiq kunlarda', Mild: 'mo‘tadil havoda', Cold: 'sovuq havoda' }

/** Enough to show the idea; beyond this the panel would outgrow the controls beside it. */
const MAX_THUMBS = 20

interface Props {
  items: Item[]
  brief: Brief
  looks: Look[]
  isSaved: (look: Look) => boolean
  onBrief: (brief: Brief) => void
  onGenerate: () => void
  onShuffle: (look: Look) => void
  onToggleSave: (look: Look) => void
  onAdd: () => void
}

export function Generate({ items, brief, looks, isSaved, onBrief, onGenerate, onShuffle, onToggleSave, onAdd }: Props) {
  const results = useRef<HTMLHeadingElement>(null)
  const { inPlay, combinations, missing } = availability(items, brief)
  const shownBrief = looks[0]?.brief
  const notes = shownBrief ? wardrobeNotes(items, shownBrief, looks.length) : []
  // Pieces that suit the brief come first, so a big wardrobe still shows the relevant ones.
  const thumbs = items.length > MAX_THUMBS ? [...items].sort((a, b) => Number(inPlay.has(b.id)) - Number(inPlay.has(a.id))).slice(0, MAX_THUMBS) : items

  function generate() {
    flushSync(onGenerate)
    results.current?.focus({ preventScroll: true })
    results.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <div className="grid gap-7 md:gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
        <div className="flex flex-col gap-5 md:gap-7">
          <h1 className="min-h-[2em] max-w-[14ch] text-[clamp(2.125rem,6vw,4.5rem)] leading-none tracking-[-0.035em]">
            {OCCASION_TITLE[brief.occasion]} {WEATHER_TITLE[brief.weather]}
          </h1>
          <Choice legend="Holat" name="occasion" options={OCCASIONS} value={brief.occasion} onChange={(occasion) => onBrief({ ...brief, occasion })} label={(o) => OCCASION_LABEL[o]} />
          <Choice legend="Ob-havo" name="weather" options={WEATHERS} value={brief.weather} onChange={(weather) => onBrief({ ...brief, weather })} label={(w) => WEATHER_LABEL[w]} />
          {missing.length ? (
            <div className="flex flex-col items-start gap-4">
              <p>{missingMessage(missing)}</p>
              <Button onClick={onAdd}><PlusIcon />Buyum qo‘shish</Button>
            </div>
          ) : (
            <Button onClick={generate} className="min-h-14! self-start px-10! text-lg max-sm:self-stretch">Look yaratish</Button>
          )}
        </div>

        <section aria-label="Shu holatga mos buyumlar" className="lg:pt-2">
          <ul className="grid grid-cols-4 gap-1.5 sm:grid-cols-5">
            {thumbs.map((item) => (
              <li key={item.id} className="aspect-4/5 bg-tile p-[14%] transition-opacity duration-500 data-out:opacity-25" data-out={inPlay.has(item.id) ? undefined : ''}>
                <div className={`size-full ${blend(item)}`}><Garment item={item} /></div>
              </li>
            ))}
          </ul>
          {items.length > 0 && (
            <p className="mt-3 text-soft">
              {inPlay.size === items.length ? `Barcha ${items.length}` : `${items.length} tadan ${inPlay.size}`} ta buyum shu holatga mos
              {combinations > 0 && `, ${combinations} ta libos tuzish mumkin`}.
            </p>
          )}
        </section>
      </div>

      {shownBrief && (
        <section aria-labelledby="results-title" className="mt-10 border-t border-line pt-6 md:mt-14 md:pt-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 id="results-title" ref={results} tabIndex={-1} className="scroll-mt-24 text-2xl font-medium tracking-tight outline-none sm:text-3xl">
              {OCCASION_LABEL[shownBrief.occasion]}, {WEATHER_LABEL[shownBrief.weather].toLowerCase()} ob-havo
            </h2>
            {looks.length > 1 && <Button variant="outline" onClick={onGenerate}><ShuffleIcon />Hammasini almashtirish</Button>}
          </div>
          {notes.map((note) => <p key={note} className="mt-3 max-w-[75ch] text-soft">{note}</p>)}
          <div className="mt-8 grid gap-x-6 gap-y-14 lg:grid-cols-3 xl:gap-x-10">
            {looks.map((look, i) => {
              const saved = isSaved(look)
              return (
                <LookCard
                  key={i}
                  look={look}
                  items={items}
                  actions={
                    <>
                      <Button variant={saved ? 'outline' : 'solid'} aria-pressed={saved} onClick={() => onToggleSave(look)} className="flex-1">
                        <BookmarkIcon filled={saved} />{saved ? 'Saqlangan' : 'Lookni saqlash'}
                      </Button>
                      <Button variant="outline" onClick={() => onShuffle(look)} className="flex-1"><ShuffleIcon />Almashtirish</Button>
                    </>
                  }
                />
              )
            })}
          </div>
        </section>
      )}
    </>
  )
}
