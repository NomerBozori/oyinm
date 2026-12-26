import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { colorName, SWATCHES } from '../lib/color.ts'
import { CATEGORY_LABEL, SEASON_LABEL, STYLE_LABEL } from '../lib/labels.ts'
import { PhotoError, processPhoto, type ProcessedPhoto } from '../lib/image.ts'
import { CATEGORIES, SEASONS, STYLES, type Category, type Item, type Season, type Style } from '../lib/types.ts'
import { CloseIcon, PlusIcon } from './icons.tsx'
import { Button, Choice } from './ui.tsx'

interface Props {
  /** Photo to start from. The dialog is remounted for each new one. */
  file: File | null
  /** Photos still waiting after this one. */
  remaining: number
  onFiles: (files: File[]) => void
  /** Returns an error message when the item could not be stored. */
  onAdd: (item: Item) => string | null
  onClose: () => void
}

const CUSTOM_START = '#7a5cff'

export function AddItemDialog({ file, remaining, onFiles, onAdd, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [photo, setPhoto] = useState<ProcessedPhoto | null>(null)
  const [loading, setLoading] = useState(Boolean(file))
  const [error, setError] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [category, setCategory] = useState<Category>('Top')
  const [style, setStyle] = useState<Style>('Casual')
  const [season, setSeason] = useState<Season>('All')
  const [color, setColor] = useState(SWATCHES[0].hex)

  useEffect(() => {
    dialog.current?.showModal()
    // Keep the page behind the dialog from scrolling.
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    if (!file) return
    let stale = false
    processPhoto(file)
      .then((result) => {
        if (stale) return
        setPhoto(result)
        setColor(result.color)
      })
      .catch((e: unknown) => {
        if (!stale) setError(e instanceof PhotoError ? e.message : 'Rasmni o‘qishda xatolik yuz berdi. Boshqa rasmni tanlang.')
      })
      .finally(() => {
        if (!stale) setLoading(false)
      })
    return () => {
      stale = true
    }
  }, [file])

  const fallbackName = `${colorName(color)} ${CATEGORY_LABEL[category].toLowerCase()}`

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!photo) {
      setError('Avval rasm qo‘shing.')
      return
    }
    const problem = onAdd({
      id: crypto.randomUUID?.() ?? `item-${Date.now().toString(36)}`,
      name: name.trim() || fallbackName,
      category, color, style, season,
      image: photo.dataUrl,
    })
    if (problem) setError(problem)
  }

  function pick(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.files?.length) onFiles([...e.target.files])
    e.target.value = ''
  }

  const swatches = photo ? [{ name: `Rasmdan: ${colorName(photo.color)}`, hex: photo.color }, ...SWATCHES] : SWATCHES
  const isCustom = !swatches.some((s) => s.hex === color)

  return (
    <dialog
      ref={dialog}
      aria-labelledby="add-title"
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && dialog.current.close()}
      className="m-auto w-full max-w-5xl bg-paper text-ink shadow-float open:animate-rise max-md:m-0 max-md:h-dvh max-md:max-h-none max-md:max-w-none max-md:overflow-y-auto md:max-h-[92dvh]"
    >
      <form onSubmit={submit} className="grid md:grid-cols-[2fr_3fr]">
        <div className="p-4 sm:p-5 md:p-8 md:pr-0">
          <label className="group relative flex aspect-4/5 w-full flex-col items-center justify-center gap-3 overflow-hidden border border-dashed border-[#a9a9a5] bg-white p-6 text-center transition-colors duration-200 hover:border-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink data-photo:border-transparent data-photo:bg-tile max-md:aspect-4/3" data-photo={photo ? '' : undefined}>
            <input type="file" accept="image/*" multiple onChange={pick} className="sr-only" />
            {photo ? (
              <>
                <img src={photo.dataUrl} alt="Kiyim buyumi" className="absolute inset-0 size-full animate-rise object-contain p-6 mix-blend-multiply" />
                <span className="absolute right-3 bottom-3 border border-line bg-white px-3 py-1.5 transition-colors group-hover:border-ink">Rasmni almashtirish</span>
              </>
            ) : loading ? (
              <span className="text-soft">Rasm o‘qilmoqda…</span>
            ) : (
              <>
                <PlusIcon className="size-8" />
                <span>
                  <span className="block font-medium">Rasmni shu yerga tashlang</span>
                  <span className="block text-soft">yoki qurilmangizdan tanlang</span>
                </span>
              </>
            )}
          </label>
          {error && <p role="alert" className="mt-3 text-alert">{error}</p>}
        </div>

        <div className="flex flex-col gap-6 p-5 max-md:pb-0 md:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="add-title" className="text-3xl leading-tight font-medium tracking-tight">Buyum qo‘shish</h2>
              {remaining > 0 && <p className="text-soft">Yana {remaining} ta rasm qoldi</p>}
            </div>
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Yopish" className="-mt-2 -mr-2 flex size-11 shrink-0 items-center justify-center hover:bg-tile">
              <CloseIcon className="size-6" />
            </button>
          </div>

          <label className="block">
            <span className="mb-2 block font-medium">Nomi <span className="font-normal text-soft">(ixtiyoriy)</span></span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={60}
              placeholder={fallbackName}
              className="min-h-11 w-full border border-line bg-white px-3 transition-colors duration-200 placeholder:text-[#73736f] hover:border-ink"
            />
          </label>

          <Choice legend="Toifa" name="category" options={CATEGORIES} value={category} onChange={setCategory} label={(c) => CATEGORY_LABEL[c]} />

          <fieldset>
            <legend className="mb-1 font-medium">Asosiy rang <span className="font-normal text-soft">{colorName(color)}</span></legend>
            <div className="-mx-1.5 flex flex-wrap">
              {swatches.map((s, i) => (
                <label key={`${s.name}-${i}`} title={s.name} className="group flex size-10 items-center justify-center">
                  <input type="radio" name="color" checked={s.hex === color} onChange={() => setColor(s.hex)} aria-label={s.name} className="peer sr-only" />
                  <span className="size-7 rounded-full border border-black/20 outline-offset-2 outline-ink transition-transform duration-200 group-hover:scale-110 peer-checked:outline-2 peer-focus-visible:outline-3" style={{ background: s.hex }} />
                </label>
              ))}
              <label title="Har qanday rangni tanlang" className="group relative flex size-10 items-center justify-center">
                <input type="color" value={isCustom ? color : CUSTOM_START} onChange={(e) => setColor(e.target.value)} aria-label="Har qanday rangni tanlang" className="peer absolute inset-0 size-full cursor-pointer opacity-0" />
                <span
                  className={`size-7 rounded-full border border-black/20 outline-offset-2 outline-ink transition-transform duration-200 group-hover:scale-110 peer-focus-visible:outline-3 ${isCustom ? 'outline-2' : ''}`}
                  style={{ background: isCustom ? color : 'conic-gradient(#e24b4b,#e8c33b,#4fae5a,#3aa3b8,#4a5fd0,#b04fb8,#e24b4b)' }}
                />
              </label>
            </div>
          </fieldset>

          <Choice legend="Uslub" name="style" options={STYLES} value={style} onChange={setStyle} label={(s) => STYLE_LABEL[s]} />
          <Choice legend="Mavsum" name="season" options={SEASONS} value={season} onChange={setSeason} label={(s) => SEASON_LABEL[s]} />

          <div className="mt-auto flex gap-2 max-md:sticky max-md:bottom-0 max-md:-mx-5 max-md:border-t max-md:border-line max-md:bg-paper max-md:px-5 max-md:pt-3 max-md:pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <Button type="submit" disabled={loading} className="flex-1 md:flex-none">Garderobga qo‘shish</Button>
            <Button variant="outline" onClick={() => dialog.current?.close()}>Bekor qilish</Button>
          </div>
        </div>
      </form>
    </dialog>
  )
}
