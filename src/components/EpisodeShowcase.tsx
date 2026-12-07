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
}

/**
 * Vitrine de episódios: o anel da marca emoldura a imagem do episódio escolhido.
 * Os separadores (datas) trocam de episódio; sem JS, o primeiro fica visível e os links funcionam.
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
    <div className="grid min-h-[88svh] items-center gap-10 lg:grid-cols-2 lg:gap-0">
      {/* placa quadrada */}
      <div className="lg:pr-10">
        <div className="relative mx-auto aspect-square w-full max-w-[680px] bg-raise">
          <RingFrame key={ep.youtubeId} id={ep.youtubeId} />
        </div>
      </div>

      {/* texto */}
      <div className="flex h-full flex-col justify-between gap-10 lg:min-h-[680px] lg:max-h-[760px] lg:pl-10">
        <div role="tablist" aria-label="Episódios recentes" className="flex flex-wrap gap-x-6 gap-y-2" onKeyDown={onKey}>
          {episodes.map((e, i) => (
            <button
              key={e.slug}
              id={`${uid}-tab-${i}`}
              role="tab"
              type="button"
              aria-selected={i === active}
              aria-controls={`${uid}-panel`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              className={`min-h-11 cursor-pointer text-lg transition-colors ${
                i === active ? 'text-ink underline decoration-sun decoration-2 underline-offset-8' : 'text-muted hover:text-ink'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                {i === 0 && <span className="pulse-dot h-2 w-2 rounded-full bg-flame" aria-hidden="true" />}
                {e.shortDate}
                {i === 0 && <span className="sr-only"> (mais recente)</span>}
              </span>
            </button>
          ))}
        </div>

        <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${active}`} aria-live="polite">
          <h3 className="max-w-[24ch] text-[clamp(1.75rem,1.3rem+1.4vw,2.5rem)] leading-[1.02]">{ep.title}</h3>
          <p className="mt-6 max-w-[38ch] text-ink">{ep.summary}</p>
          <p className="mt-4 text-muted">{ep.dateLabel}</p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Link
            href={`/episodios/${ep.slug}`}
            className="group flex min-h-[72px] items-center justify-between gap-3 bg-sun px-5 font-medium text-on-sun transition-colors hover:bg-[#ffd36e]"
          >
            Ver episódio
            <Arrow />
          </Link>
          <a
            href={`https://www.youtube.com/watch?v=${ep.youtubeId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[72px] items-center bg-raise-2 px-5 font-medium transition-colors hover:bg-[#333]"
          >
            Abrir no YouTube
          </a>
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
        <Image src={youtubeThumb(id, 'max')} alt="" fill sizes="(min-width:1024px) 36vw, 80vw" className="object-cover" />
      </div>
    </div>
  )
}
