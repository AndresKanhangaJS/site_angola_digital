'use client'

import { useState } from 'react'

/**
 * Botão para parar o movimento da faixa de temas. Conteúdo que se move durante mais de 5 segundos tem de
 * poder ser parado por quem usa teclado ou ecrã tátil (o "parar com o rato por cima" não chega).
 */
export function MarqueePause() {
  const [paused, setPaused] = useState(false)
  return (
    <button
      type="button"
      aria-pressed={paused}
      aria-label="Parar o movimento da faixa de temas"
      onClick={(e) => {
        const next = !paused
        setPaused(next)
        e.currentTarget.closest('.marquee-wrap')?.toggleAttribute('data-paused', next)
      }}
      className="absolute right-3 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center bg-ground text-ink transition-colors hover:bg-raise-3"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4">
        {paused ? <path d="M7 4.5v15l13-7.5z" fill="currentColor" /> : <path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor" />}
      </svg>
    </button>
  )
}
