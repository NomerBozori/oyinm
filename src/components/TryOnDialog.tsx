import { lazy, Suspense, useEffect, useRef } from 'react'
import { colorName } from '../lib/color.ts'
import { CATEGORY_LABEL } from '../lib/labels.ts'
import type { Item, Look } from '../lib/types.ts'
import { CloseIcon } from './icons.tsx'
import { Garment } from './LookBoard.tsx'
const Model3D = lazy(() => import('./Model3D.tsx').then((m) => ({ default: m.Model3D })))

interface Props {
  look: Look
  pieces: Item[]
  onClose: () => void
}

/** Full-screen try-on: the look worn on a 3D person, next to the flat outfit board pieces. */
export function TryOnDialog({ look, pieces, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    dialog.current?.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby="tryon-title"
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && dialog.current.close()}
      className="m-auto w-full max-w-6xl bg-paper text-ink shadow-float open:animate-rise max-md:m-0 max-md:h-dvh max-md:max-h-none max-md:max-w-none md:h-[min(720px,94dvh)]"
    >
      <div className="flex h-full flex-col md:grid md:grid-cols-[3fr_2fr]">
        <div className="relative h-[48dvh] shrink-0 bg-[radial-gradient(120%_90%_at_50%_0%,#f8f6f2_0%,#efece6_55%,#e6e2d9_100%)] max-md:min-h-[260px] md:h-full">
          <Suspense fallback={<div className="flex h-full items-center justify-center text-soft">Model yuklanmoqda…</div>}><Model3D pieces={pieces} /></Suspense>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="Yopish"
            className="absolute top-3 right-3 flex size-11 items-center justify-center bg-paper/85 backdrop-blur-sm hover:bg-paper md:hidden"
          >
            <CloseIcon className="size-6" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-5 md:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium tracking-[0.18em] text-soft uppercase">3D kiyib ko‘rish</p>
              <h2 id="tryon-title" className="mt-1.5 text-3xl leading-tight font-medium tracking-tight">{look.title}</h2>
            </div>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label="Yopish"
              className="-mt-2 -mr-2 flex size-11 shrink-0 items-center justify-center hover:bg-tile"
            >
              <CloseIcon className="size-6" />
            </button>
          </div>

          <p className="leading-relaxed text-pretty text-soft">{look.why}</p>

          <div>
            <h3 className="mb-2.5 font-medium">Lookdagi buyumlar</h3>
            <ul className="flex flex-col gap-2">
              {pieces.map((item) => (
                <li key={item.id} className="flex items-center gap-3 border border-line bg-white p-2.5">
                  <span className="relative size-14 shrink-0 overflow-hidden bg-tile p-1.5">
                    <Garment item={item} />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate leading-snug font-medium">{item.name}</span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-sm text-soft">
                      <span
                        className="size-3 shrink-0 rounded-full border border-black/15"
                        style={{ background: item.color }}
                        role="img"
                        aria-label={colorName(item.color)}
                      />
                      {colorName(item.color)} · {CATEGORY_LABEL[item.category]}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-auto border-t border-line pt-4 text-sm leading-relaxed text-soft">
            3D modelda har bir buyum garderobdagi rangi bilan ko‘rsatilgan. Yuklangan rasmlardagi buyumlar eng yaqin
            kiyim shaklida namoyish etiladi.
          </p>
        </div>
      </div>
    </dialog>
  )
}
