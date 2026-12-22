import Link from 'next/link'
import { useEffect, useRef } from 'react'

import type { FormState } from '@/lib/formSchemas'

import { Arrow } from '../Arrow'

export function FormStatus({ state }: { state: FormState }) {
  if (state.status === 'idle' || !state.message) return null
  return (
    <div
      role={state.status === 'error' ? 'alert' : 'status'}
      className={`p-5 font-medium ${state.status === 'success' ? 'bg-teal text-ground' : 'border-l-4 border-flame bg-error-bg text-error-ink'}`}
    >
      {state.message}
    </div>
  )
}

/** Confirmação depois de enviar um formulário: cartão grande, com o texto do servidor e os próximos passos. */
export function FormSuccess({ message, children }: { message?: string; children?: React.ReactNode }) {
  // O formulário desaparece ao enviar: sem levar o foco para a confirmação, quem usa teclado ou leitor de ecrã
  // ficava no vazio, sem saber que o envio resultou.
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.focus()
  }, [])
  return (
    <div ref={ref} tabIndex={-1} role="status" className="bg-teal p-7 text-ground outline-none sm:p-10">
      <svg viewBox="0 0 48 48" aria-hidden="true" className="h-14 w-14">
        <circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" strokeWidth="3" />
        <path d="M14 25l7 7 13-15" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <h2 className="t-sec mt-6">Recebido, obrigado!</h2>
      {message && <p className="mt-4 max-w-[44ch] text-lg">{message}</p>}
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link href="/episodios" className="group inline-flex min-h-12 items-center gap-2 bg-ground px-5 font-medium text-ink transition-transform duration-200 hover:-translate-y-1">
          Ver episódios <Arrow />
        </Link>
        {children}
      </div>
    </div>
  )
}
