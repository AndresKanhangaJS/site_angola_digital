/** Cabeçalho de página interior: título no eixo, frase de apoio à esquerda dele. */
export function PageHeader({ title, intro, children }: { title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <header className="frame pt-16 pb-14 md:pt-28 md:pb-20">
      <div className="axis-grid lg:items-end gap-6">
        {intro ? <p className="fade-up order-2 max-w-[34ch] text-lg text-muted lg:order-1 lg:pr-8">{intro}</p> : <span />}
        <h1 className="order-1 t-display lg:order-2">
          <span className="mask-line">
            <span>{title}</span>
          </span>
        </h1>
      </div>
      {children && <div className="fade-up mt-8 lg:ml-[calc(var(--axis)-var(--margin))]">{children}</div>}
    </header>
  )
}
