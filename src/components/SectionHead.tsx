type Props = {
  id: string
  /** Etiqueta curta por cima do título (ex.: "Podcast"). */
  eyebrow: string
  title: React.ReactNode
  /** Cor do quadradinho da etiqueta (uma cor da marca). */
  tone?: 'sun' | 'teal' | 'ember' | 'volt' | 'flame'
  /** Conteúdo à direita (link ou frase curta). */
  children?: React.ReactNode
  className?: string
}

/** Cabeçalho comum das secções da página inicial: etiqueta + título contido + acção à direita. */
export function SectionHead({ id, eyebrow, title, tone = 'sun', children, className = '' }: Props) {
  return (
    <div className={`reveal mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 md:mb-8 ${className}`}>
      <div>
        <p className="eyebrow" style={{ '--eyebrow': `var(--color-${tone})` } as React.CSSProperties}>
          {eyebrow}
        </p>
        <h2 id={id} className="t-sec mt-3">
          {title}
        </h2>
      </div>
      {children}
    </div>
  )
}
