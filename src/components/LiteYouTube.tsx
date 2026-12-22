'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

import { youtubeThumb } from '@/lib/media'

/**
 * Leitor leve: mostra só a miniatura (≈30 KB) e carrega o iframe do YouTube (≈1 MB)
 * apenas quando o visitante carrega em "Ver". Usa youtube-nocookie.com.
 */
export function LiteYouTube({
  id,
  title,
  priority,
  kind = 'episódio',
}: {
  id: string
  title: string
  priority?: boolean
  /** O que o visitante vai ver: "episódio" na página do episódio, "vídeo" num vídeo dentro de um artigo. */
  kind?: 'episódio' | 'vídeo'
}) {
  const [playing, setPlaying] = useState(false)
  const frame = useRef<HTMLIFrameElement>(null)
  // O botão desaparece ao carregar nele: leva o foco para o leitor, em vez de o perder.
  useEffect(() => {
    if (playing) frame.current?.focus()
  }, [playing])
  return (
    <div className="relative aspect-video w-full overflow-hidden bg-raise">
      {playing ? (
        <iframe
          ref={frame}
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 h-full w-full cursor-pointer"
          aria-label={`Ver o ${kind}: ${title}`}
        >
          <Image
            src={youtubeThumb(id, 'max')}
            unoptimized
            alt=""
            fill
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="drift object-cover"
            priority={priority}
          />
          <span className="absolute bottom-0 left-0 flex min-h-14 items-center gap-3 bg-sun px-6 font-medium text-on-sun transition-transform duration-200 group-hover:translate-x-1">
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
              <path d="M7 4.5v15l13-7.5z" fill="currentColor" />
            </svg>
            Ver {kind}
          </span>
        </button>
      )}
    </div>
  )
}
