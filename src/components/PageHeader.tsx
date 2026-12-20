/**
 * Cabeçalho de página interior: título no eixo, frase de apoio à esquerda dele.
 * `compact` reduz o espaço e o tamanho do título (páginas de listas); por omissão mantém o tamanho grande.
 */
export function PageHeader({
  title,
  intro,
  children,
  compact = false,
}: {
  title: string
  intro?: string
  children?: React.ReactNode
  compact?: boolean
}) {
  return (
    <header className={`frame ${compact ? 'pt-8 pb-6 md:pt-12 md:pb-8' : 'pt-16 pb-14 md:pt-28 md:pb-20'}`}>
      <div className={`axis-grid lg:items-end ${compact ? 'gap-3' : 'gap-6'}`}>
        {intro ? <p className="fade-up order-2 max-w-[34ch] text-lg text-muted lg:order-1 lg:pr-8">{intro}</p> : <span />}
        <h1 className={`order-1 lg:order-2 ${compact ? 't-page' : 't-display'}`}>
          <span className="mask-line">
            <span>{title}</span>
          </span>
        </h1>
      </div>
      {children && <div className="fade-up mt-6 lg:ml-[calc(var(--axis)-var(--margin))]">{children}</div>}
    </header>
  )
}
