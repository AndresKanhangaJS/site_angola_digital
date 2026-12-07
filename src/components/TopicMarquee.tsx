import { TOPICS } from '@/lib/constants'

/** Faixa em movimento com as áreas de que falamos. Pára com o rato por cima e com movimento reduzido. */
export function TopicMarquee() {
  const items = [...TOPICS.map((t) => t.title), 'Hardware', 'Produto e UX', 'Comunidade tech']
  const row = (dup: boolean) => (
    <ul className={`flex shrink-0 items-center gap-8 pr-8 ${dup ? 'marquee-dup' : ''}`} aria-hidden="true">
      {items.map((t) => (
        <li key={t} className="flex items-center gap-8 whitespace-nowrap">
          <span>{t}</span>
          <span className="inline-block h-3 w-3 rounded-full bg-ground/80" />
        </li>
      ))}
    </ul>
  )
  return (
    <div className="marquee overflow-hidden bg-sun py-5 text-on-sun">
      <p className="sr-only">Temas: {items.join(', ')}.</p>
      <div className="marquee-track flex w-max font-display text-[clamp(1.6rem,1.2rem+1.6vw,2.6rem)] leading-none">
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}
