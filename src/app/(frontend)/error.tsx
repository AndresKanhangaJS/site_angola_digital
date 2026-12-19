'use client'

import Link from 'next/link'
import { useEffect } from 'react'

/** Erro inesperado numa página do site público (ex.: base de dados em baixo). */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <section className="frame flex min-h-[70svh] flex-col justify-end pb-20" role="alert">
      <div className="axis-grid lg:items-end gap-8">
        <p className="order-2 max-w-[32ch] text-lg text-muted lg:order-1 lg:pr-8">
          Algo correu mal do nosso lado. Tente outra vez daqui a instantes; se persistir, a equipa já foi avisada pelos registos.
        </p>
        <h1 className="order-1 t-display lg:order-2">Falhou a ligação.</h1>
      </div>
      <div className="mt-10 flex flex-wrap gap-6 lg:ml-[calc(var(--axis)-var(--margin))]">
        <button type="button" onClick={reset} className="btn">
          Tentar de novo
        </button>
        <Link href="/" className="link min-h-11 content-center">
          Voltar ao início
        </Link>
      </div>
    </section>
  )
}
