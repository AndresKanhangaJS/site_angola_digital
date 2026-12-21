import Link from 'next/link'

import type { FormState } from '@/lib/formSchemas'

import { Arrow } from '../Arrow'

export function FormStatus({ state }: { state: FormState }) {
  if (state.status === 'idle' || !state.message) return null
  return (
    <div
      role={state.status === 'error' ? 'alert' : 'status'}
      className={`p-5 font-medium ${state.status === 'success' ? 'bg-teal text-ground' : 'border-l-4 border-flame bg-[#3a1410] text-[#ffc2b6]'}`}
    >
      {state.message}
    </div>
  )
}

/** Confirmação depois de enviar um formulário: cartão grande, com o texto do servidor e os próximos passos. */
export function FormSuccess({ message, children }: { message?: string; children?: React.ReactNode }) {
  return (
    <div role="status" className="bg-teal p-7 text-ground sm:p-10">
      <svg viewBox="0 0 48 48" aria-hidden="true" className="h-14 w-14">
        <circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" strokeWidth="3" />
        <path d="M14 25l7 7 13-15" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <h2 className="mt-6 font-display text-[clamp(2rem,1.4rem+2vw,3rem)] leading-none">Recebido, obrigado!</h2>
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
