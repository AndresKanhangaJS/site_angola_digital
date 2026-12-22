import { TOPICS } from '@/lib/constants'

import { MarqueePause } from './MarqueePause'

/** Formas e cores da marca que separam os temas (em vez de repetir o símbolo, que em ponto pequeno parecia um ícone de "recarregar"). */
const SEPARATORS = [
  { shape: 'square', color: 'text-ground' },
  { shape: 'circle', color: 'text-flame' },
  { shape: 'diamond', color: 'text-volt' },
  { shape: 'triangle', color: 'text-deep-teal' },
] as const

function Separator({ i }: { i: number }) {
  const { shape, color } = SEPARATORS[i % SEPARATORS.length]!
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={`h-[0.5em] w-[0.5em] shrink-0 ${color}`}>
      {shape === 'square' && <rect x="2" y="2" width="16" height="16" fill="currentColor" />}
      {shape === 'circle' && <circle cx="10" cy="10" r="9" fill="currentColor" />}
      {shape === 'diamond' && <path d="M10 0l10 10-10 10L0 10z" fill="currentColor" />}
      {shape === 'triangle' && <path d="M10 1l10 18H0z" fill="currentColor" />}
    </svg>
  )
}

/**
 * Faixa em movimento com as áreas de que falamos, numerada como um índice de revista.
 * Pára com o rato por cima e com movimento reduzido; as pontas esbatem-se.
 */
export function TopicMarquee() {
  const items = [...TOPICS.map((t) => t.title), 'Hardware', 'Produto e UX', 'Comunidade tech']
  const row = (dup: boolean) => (
    <ul className={`flex shrink-0 items-center gap-8 pr-8 md:gap-10 md:pr-10 ${dup ? 'marquee-dup' : ''}`} aria-hidden="true">
      {items.map((t, i) => (
        <li key={t} className="flex items-center gap-8 whitespace-nowrap md:gap-10">
          <span className="flex items-start gap-2">
            <span className="mt-[0.35em] font-sans text-[0.3em] font-medium tracking-widest tabular-nums opacity-70">{String(i + 1).padStart(2, '0')}</span>
            <span>{t}</span>
          </span>
          <Separator i={i} />
        </li>
      ))}
    </ul>
  )
  return (
    <div className="marquee-wrap relative bg-sun text-on-sun">
      <div className="marquee overflow-hidden py-5 md:py-6">
        <p className="sr-only">Temas: {items.join(', ')}.</p>
        <div className="marquee-track flex w-max font-display text-[clamp(1.6rem,1.2rem+1.6vw,2.6rem)] leading-none">
          {row(false)}
          {row(true)}
        </div>
      </div>
      <MarqueePause />
    </div>
  )
}
