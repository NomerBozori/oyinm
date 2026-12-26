import { useCallback, useEffect, useRef, useState } from 'react'
import { AddItemDialog } from './components/AddItemDialog.tsx'
import { Generate } from './components/Generate.tsx'
import { BookmarkIcon, HangerIcon, LookIcon, PlusIcon } from './components/icons.tsx'
import { Saved } from './components/Saved.tsx'
import { Button } from './components/ui.tsx'
import { Wardrobe } from './components/Wardrobe.tsx'
import { SAMPLE_ITEMS } from './lib/samples.ts'
import { loadSaved, loadWardrobe, SAVED_KEY, WARDROBE_KEY, write } from './lib/storage.ts'
import { lookCoreKey, styleLooks } from './lib/stylist.ts'
import type { Brief, Item, Look, SavedLook } from './lib/types.ts'

const TABS = [
  { id: 'wardrobe', label: 'Garderob', Icon: HangerIcon },
  { id: 'generate', label: 'Look yaratish', Icon: LookIcon },
  { id: 'saved', label: 'Saqlanganlar', Icon: BookmarkIcon },
] as const
type Tab = (typeof TABS)[number]['id']

const tabFromHash = (): Tab => TABS.find((t) => `#${t.id}` === location.hash)?.id ?? 'wardrobe'
const isSample = (item: Item) => !item.image && SAMPLE_ITEMS.some((s) => s.id === item.id)
const sameOutfit = (a: Look, b: Look) => a.itemIds.join() === b.itemIds.join()

interface Toast {
  id: number
  text: string
  undo?: () => void
}

export function App() {
  const [tab, setTab] = useState<Tab>(tabFromHash)
  const [items, setItems] = useState<Item[]>(loadWardrobe)
  const [saved, setSaved] = useState<SavedLook[]>(loadSaved)
  const [brief, setBrief] = useState<Brief>({ occasion: 'Everyday Casual', weather: 'Mild' })
  const [looks, setLooks] = useState<Look[]>([])
  const [seen, setSeen] = useState<string[]>([])
  const [adding, setAdding] = useState<{ id: number; files: File[] } | null>(null)
  const [dragging, setDragging] = useState(false)
  const [toast, setToast] = useState<Toast | null>(null)
  const counter = useRef(0)
  const next = () => ++counter.current

  const notify = (text: string, undo?: () => void) => setToast({ id: next(), text, undo })

  // Undo can fire after other changes, so it works on the latest state rather than a snapshot.
  const latest = useRef({ items, saved })
  latest.current = { items, saved }

  function storeItems(list: Item[]): boolean {
    if (!write(WARDROBE_KEY, list)) return false
    setItems(list)
    return true
  }
  function storeSaved(list: SavedLook[]) {
    setSaved(list)
    if (!write(SAVED_KEY, list)) notify('Brauzer xotirasi to‘ldi — bu look yangilanishdan keyin saqlanib qolmaydi.')
  }

  const openAdd = useCallback((files: File[] = []) => setAdding({ id: ++counter.current, files }), [])

  useEffect(() => {
    const onHash = () => {
      setTab(tabFromHash())
      window.scrollTo(0, 0)
    }
    // Another tab changed the wardrobe: pick it up instead of overwriting it later.
    const onStorage = (e: StorageEvent) => {
      if (e.key === WARDROBE_KEY) setItems(loadWardrobe())
      if (e.key === SAVED_KEY) setSaved(loadSaved())
    }
    window.addEventListener('hashchange', onHash)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  useEffect(() => {
    document.title = tab === 'wardrobe' ? 'FitCraft' : `${TABS.find((t) => t.id === tab)!.label} | FitCraft`
  }, [tab])

  // Photos can be dropped anywhere on the page.
  useEffect(() => {
    let depth = 0
    const hasFiles = (e: DragEvent) => e.dataTransfer?.types.includes('Files') ?? false
    const enter = (e: DragEvent) => {
      if (!hasFiles(e)) return
      depth++
      setDragging(true)
    }
    const leave = (e: DragEvent) => {
      if (hasFiles(e) && --depth <= 0) {
        depth = 0
        setDragging(false)
      }
    }
    const over = (e: DragEvent) => hasFiles(e) && e.preventDefault()
    const drop = (e: DragEvent) => {
      if (!hasFiles(e)) return
      e.preventDefault()
      depth = 0
      setDragging(false)
      const files = [...(e.dataTransfer?.files ?? [])]
      if (files.length) openAdd(files)
    }
    window.addEventListener('dragenter', enter)
    window.addEventListener('dragleave', leave)
    window.addEventListener('dragover', over)
    window.addEventListener('drop', drop)
    return () => {
      window.removeEventListener('dragenter', enter)
      window.removeEventListener('dragleave', leave)
      window.removeEventListener('dragover', over)
      window.removeEventListener('drop', drop)
    }
  }, [openAdd])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), toast.undo ? 8000 : 4000)
    return () => clearTimeout(timer)
  }, [toast])

  const goTo = (id: Tab) => {
    location.hash = id
  }

  function addItem(item: Item): string | null {
    if (!storeItems([item, ...items])) {
      return 'Brauzer xotirasi to‘ldi. Bir nechta yuklangan buyumni o‘chirib, qayta urinib ko‘ring.'
    }
    const rest = adding!.files.slice(1)
    if (rest.length) openAdd(rest)
    else {
      setAdding(null)
      goTo('wardrobe')
    }
    notify(`${item.name} qo‘shildi`)
    return null
  }

  /** Removes pieces, clears generated looks that used them, and offers an undo that puts them back in place. */
  function removeItems(gone: Item[], text: string) {
    const ids = new Set(gone.map((i) => i.id))
    const before = items
    storeItems(items.filter((i) => !ids.has(i.id)))
    setLooks((current) => current.filter((l) => !l.itemIds.some((id) => ids.has(id))))
    notify(text, () => {
      const current = latest.current.items
      const added = current.filter((i) => !before.some((b) => b.id === i.id))
      const restored = [...added, ...before.filter((b) => ids.has(b.id) || current.some((i) => i.id === b.id))]
      if (!storeItems(restored)) notify('Bekor qilish uchun brauzer xotirasida joy yetarli emas.')
    })
  }

  function changeBrief(value: Brief) {
    setBrief(value)
    setSeen([])
  }

  function generate(forBrief: Brief) {
    const fresh = styleLooks({ items, brief: forBrief, count: 3, seen })
    setLooks(fresh)
    setSeen((s) => [...s, ...fresh.map(lookCoreKey)].slice(-300))
  }

  function shuffle(look: Look) {
    const [replacement] = styleLooks({ items, brief: look.brief, count: 1, keep: looks, seen })
    if (!replacement) {
      notify('Garderobingiz bu holat uchun barcha liboslarni ko‘rsatdi. Ko‘proq variant uchun buyum qo‘shing.')
      return
    }
    setLooks(looks.map((l) => (l.id === look.id ? replacement : l)))
    setSeen((s) => [...s, lookCoreKey(replacement)].slice(-300))
  }

  function toggleSave(look: Look) {
    const existing = saved.find((s) => sameOutfit(s, look))
    if (existing) storeSaved(saved.filter((s) => s !== existing))
    else storeSaved([{ ...look, savedAt: Date.now() }, ...saved])
  }

  function removeSaved(look: SavedLook) {
    storeSaved(saved.filter((s) => s.id !== look.id))
    notify(`${look.title} olib tashlandi`, () =>
      storeSaved([...latest.current.saved, look].sort((a, b) => b.savedAt - a.savedAt)),
    )
  }

  const samples = items.filter(isSample)
  const counts: Partial<Record<Tab, number>> = { wardrobe: items.length, saved: saved.length }

  return (
    <div className="flex min-h-dvh flex-col max-md:pb-[calc(4.5rem+env(safe-area-inset-bottom))]">
      <header className="sticky top-0 z-20 border-b border-line bg-paper">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:h-16 sm:gap-6 sm:px-5 lg:px-10">
          <a href="#wardrobe" className="text-xl font-semibold tracking-[-0.04em] sm:text-2xl">FitCraft</a>
          <nav aria-label="Asosiy" className="flex h-full gap-8 max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-20 max-md:h-auto max-md:gap-0 max-md:border-t max-md:border-line max-md:bg-paper max-md:pb-[env(safe-area-inset-bottom)]">
            {TABS.map(({ id, label, Icon }) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={tab === id ? 'page' : undefined}
                className="flex items-center gap-1.5 border-b-2 border-transparent whitespace-nowrap text-soft transition-colors duration-200 hover:text-ink aria-[current]:border-ink aria-[current]:text-ink max-md:h-16 max-md:flex-1 max-md:flex-col max-md:justify-center max-md:gap-1 max-md:border-t-2 max-md:border-b-0 max-md:text-[13px] max-md:leading-none sm:max-md:h-18 sm:max-md:text-sm"
              >
                <Icon className="size-5 md:hidden sm:size-6" />
                <span>{label}{counts[id] ? <span className="ml-1 tabular-nums sm:ml-1.5">{counts[id]}</span> : null}</span>
              </a>
            ))}
          </nav>
          <Button onClick={() => openAdd()} className="px-3! text-[15px] sm:px-4! sm:text-base"><PlusIcon />Buyum qo‘shish</Button>
        </div>
      </header>

      <main key={tab} className="animate-rise mx-auto w-full max-w-[1440px] flex-1 px-4 pt-6 pb-10 sm:px-5 sm:pt-10 sm:pb-20 lg:px-10 lg:pt-14">
        {tab === 'wardrobe' && (
          <Wardrobe
            items={items}
            hasSamples={samples.length > 0}
            hasOwnItems={samples.length < items.length}
            onAdd={() => openAdd()}
            onDelete={(item) => removeItems([item], `${item.name} o‘chirildi`)}
            onRemoveSamples={() => removeItems(samples, 'Namunalar o‘chirildi')}
            onRestoreSamples={() => storeItems([...items, ...SAMPLE_ITEMS])}
          />
        )}
        {tab === 'generate' && (
          <Generate
            items={items}
            brief={brief}
            looks={looks}
            isSaved={(look) => saved.some((s) => sameOutfit(s, look))}
            onBrief={changeBrief}
            onGenerate={() => generate(brief)}
            onShuffle={shuffle}
            onToggleSave={toggleSave}
            onAdd={() => openAdd()}
          />
        )}
        {tab === 'saved' && <Saved saved={saved} items={items} onRemove={removeSaved} onGenerate={() => goTo('generate')} />}
      </main>

      {adding && (
        <AddItemDialog
          key={adding.id}
          file={adding.files[0] ?? null}
          remaining={Math.max(0, adding.files.length - 1)}
          onFiles={(files) => openAdd([...files, ...adding.files.slice(1)])}
          onAdd={addItem}
          onClose={() => setAdding((current) => (current?.id === adding.id ? null : current))}
        />
      )}

      {dragging && !adding && (
        <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center bg-paper/90 p-5">
          <div className="flex size-full items-center justify-center border-2 border-dashed border-ink text-[clamp(2rem,6vw,4rem)] tracking-[-0.035em]">Qo‘shish uchun tashlang</div>
        </div>
      )}

      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-30 flex justify-center px-4 sm:px-5 max-md:bottom-[calc(5rem+env(safe-area-inset-bottom))]">
        {toast && (
          <div key={toast.id} className="animate-rise pointer-events-auto flex min-h-12 max-w-full items-center gap-3 bg-ink px-4 py-2 text-[15px] text-white shadow-float sm:gap-5 sm:px-5 sm:text-base">
            <span className="wrap-anywhere">{toast.text}</span>
            {toast.undo && (
              <button
                type="button"
                className="min-h-8 shrink-0 font-medium underline underline-offset-4 outline-white! hover:no-underline"
                onClick={() => {
                  setToast(null)
                  toast.undo!()
                }}
              >
                Bekor qilish
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
