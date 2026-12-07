import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="frame flex min-h-[70svh] flex-col justify-end pb-20">
      <div className="axis-grid lg:items-end gap-8">
        <p className="order-2 max-w-[32ch] text-lg text-muted lg:order-1 lg:pr-8">
          A página que procura não existe ou mudou de endereço.
        </p>
        <h1 className="order-1 t-display lg:order-2">Perdemos o sinal.</h1>
      </div>
      <div className="mt-10 flex gap-6 lg:ml-[calc(var(--axis)-var(--margin))]">
        <Link href="/" className="btn">
          Voltar ao início
        </Link>
        <Link href="/episodios" className="link min-h-11 content-center">
          Ver episódios
        </Link>
      </div>
    </section>
  )
}
