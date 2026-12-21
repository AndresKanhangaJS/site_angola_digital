'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useId, useState } from 'react'

import { youtubeThumb } from '@/lib/media'

import { Arrow } from './Arrow'

export type ShowcaseEpisode = {
  slug: string
  title: string
  summary: string
  youtubeId: string
  dateLabel: string
  shortDate: string
  number: number | null
}

/**
 * Vitrine de episódios: o anel da marca emoldura a capa do episódio escolhido.
 * Os cartões com miniatura são os separadores (trocam de episódio); sem JS, o primeiro fica
 * visível e os links funcionam. Teclas ← → mudam de episódio.
 */
export function EpisodeShowcase({ episodes }: { episodes: ShowcaseEpisode[] }) {
  const [active, setActive] = useState(0)
  const uid = useId()
  const ep = episodes[active]
  if (!ep) return null

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const next = (active + (e.key === 'ArrowRight' ? 1 : -1) + episodes.length) % episodes.length
    setActive(next)
    document.getElementById(`${uid}-tab-${next}`)?.focus()
  }

  return (
    <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)] lg:gap-10">
      {/* placa quadrada com o anel */}
      <div className="relative mx-auto aspect-square w-full max-w-[25rem] bg-raise">
        <RingFrame key={ep.youtubeId} id={ep.youtubeId} />
      </div>

      <div className="flex min-w-0 flex-col gap-6">
        <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${active}`} aria-live="polite" className="lg:min-h-[13.5rem]">
          <p className="t-small text-sun">{ep.number ? `Episódio ${ep.number}` : 'Episódio'}</p>
          <h3 className="mt-2 max-w-[26ch] text-[clamp(1.6rem,1.2rem+1.3vw,2.4rem)] leading-[1.02]">{ep.title}</h3>
          <p className="mt-4 line-clamp-3 max-w-[52ch] text-ink/90">{ep.summary}</p>
          <p className="mt-3 text-muted t-small">{ep.dateLabel}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href={`/episodios/${ep.slug}`} className="btn group">
            Ver episódio
            <Arrow />
          </Link>
          <a href={`https://www.youtube.com/watch?v=${ep.youtubeId}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
            Abrir no YouTube
          </a>
        </div>

        {/* cartões = separadores */}
        <div role="tablist" aria-label="Episódios recentes" className="grid grid-cols-2 gap-2 sm:grid-cols-4" onKeyDown={onKey}>
          {episodes.map((e, i) => {
            const on = i === active
            return (
              <button
                key={e.slug}
                id={`${uid}-tab-${i}`}
                role="tab"
                type="button"
                aria-selected={on}
                aria-controls={`${uid}-panel`}
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(i)}
                className={`group relative cursor-pointer overflow-hidden text-left transition-colors ${on ? 'bg-raise-2' : 'bg-raise hover:bg-raise-2'}`}
              >
                <span className="relative block aspect-video overflow-hidden">
                  <Image
                    src={youtubeThumb(e.youtubeId, 'hq')}
                    unoptimized
                    alt=""
                    fill
                    sizes="(min-width:1024px) 12vw, (min-width:640px) 22vw, 45vw"
                    className={`object-cover transition-opacity duration-300 ${on ? 'opacity-100' : 'opacity-55 group-hover:opacity-90'}`}
                  />
                </span>
                <span className={`flex items-center gap-2 px-3 py-2 t-small ${on ? 'text-ink' : 'text-muted'}`}>
                  {i === 0 && <span className="pulse-dot h-2 w-2 shrink-0 rounded-full bg-flame" aria-hidden="true" />}
                  <span className="truncate">{e.shortDate}</span>
                  {i === 0 && <span className="sr-only"> (mais recente)</span>}
                </span>
                {/* barra de estado: cresce no separador activo */}
                <span aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-1 origin-left bg-sun transition-transform duration-300 ${on ? 'scale-x-100' : 'scale-x-0'}`} />
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/** O anel do logótipo por trás, a capa do episódio inteira (16:9) à frente. */
function RingFrame({ id }: { id: string }) {
  return (
    <div className="absolute inset-0 animate-[fadeUp_600ms_cubic-bezier(0.16,1,0.3,1)_both]">
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="rf-warm" x1="10" y1="0" x2="90" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#FFC93C" />
            <stop offset="0.55" stopColor="#F7931E" />
            <stop offset="1" stopColor="#E5352B" />
          </linearGradient>
          <linearGradient id="rf-teal" x1="15" y1="60" x2="70" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#1CC8B4" />
            <stop offset="1" stopColor="#0B2F38" />
          </linearGradient>
          <linearGradient id="rf-pill" x1="72" y1="0" x2="98" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#9B3BE0" />
            <stop offset="1" stopColor="#3D9BFF" />
          </linearGradient>
        </defs>
        <path d="M13.2 53.3 A37 37 0 1 1 87 50" fill="none" stroke="url(#rf-warm)" strokeWidth="6" strokeLinecap="round" />
        <path d="M19.8 71.2 A37 37 0 0 0 68.5 82" fill="none" stroke="url(#rf-teal)" strokeWidth="6" strokeLinecap="round" />
        <rect x="78" y="46.5" width="18" height="7" rx="3.5" fill="url(#rf-pill)" />
      </svg>
      <div className="absolute top-1/2 left-1/2 aspect-video w-[80%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-md shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/10">
        <Image src={youtubeThumb(id, 'max')} unoptimized alt="" fill sizes="(min-width:1024px) 22vw, 80vw" className="object-cover" />
      </div>
    </div>
  )
}
