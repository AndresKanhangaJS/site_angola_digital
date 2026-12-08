'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'

export type GalleryPhoto = {
  id: string
  thumb: string
  full: string
  alt: string
  credit?: string
  width: number
  height: number
}

/**
 * Galeria com lightbox acessível (<dialog> nativo: foco preso, Esc fecha, setas navegam).
 * Sem JS, cada miniatura é um link para a imagem grande.
 */
export function Gallery({ photos }: { photos: GalleryPhoto[] }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState<number | null>(null)

  const open = (i: number) => (e: React.MouseEvent) => {
    e.preventDefault()
    setIndex(i)
    dialog.current?.showModal()
  }
  const close = () => dialog.current?.close()
  const step = useCallback(
    (d: number) => setIndex((i) => (i === null ? i : (i + d + photos.length) % photos.length)),
    [photos.length],
  )

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    const onClose = () => setIndex(null)
    el.addEventListener('keydown', onKey)
    el.addEventListener('close', onClose)
    return () => {
      el.removeEventListener('keydown', onKey)
      el.removeEventListener('close', onClose)
    }
  }, [step])

  const current = index !== null ? photos[index] : null

  return (
    <>
      <ul className="columns-2 gap-3 md:columns-3 [&>li]:mb-3">
        {photos.map((p, i) => (
          <li key={p.id} className="reveal break-inside-avoid" style={{ '--i': i % 3 } as React.CSSProperties}>
            <a href={p.full} onClick={open(i)} className="group block overflow-hidden bg-raise">
              <Image
                src={p.thumb}
                alt={p.alt}
                width={p.width}
                height={p.height}
                sizes="(min-width:768px) 33vw, 50vw"
                className="drift h-auto w-full"
                loading="lazy"
              />
            </a>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label="Fotografia ampliada"
        className="m-auto h-svh max-h-none w-screen max-w-none bg-ground/95 p-0 text-ink backdrop:bg-black/80"
        onClick={(e) => e.target === dialog.current && close()}
      >
        {current && (
          <div className="flex h-full flex-col">
            <div className="frame flex items-center justify-between py-4">
              <span className="text-muted">
                {index! + 1} de {photos.length}
              </span>
              <button type="button" onClick={close} className="btn btn-ghost min-h-11">
                Fechar
              </button>
            </div>
            <div className="relative flex-1">
              <Image src={current.full} alt={current.alt} fill sizes="100vw" className="object-contain" />
            </div>
            <div className="frame flex items-center justify-between gap-4 py-4">
              <button type="button" onClick={() => step(-1)} className="btn btn-ghost min-h-11">
                Anterior
              </button>
              <p className="t-small hidden text-center text-muted sm:block">
                {current.alt}
                {current.credit && `. Foto de ${current.credit}`}
              </p>
              <button type="button" onClick={() => step(1)} className="btn btn-ghost min-h-11">
                Seguinte
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}
