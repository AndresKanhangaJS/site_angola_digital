'use client'

import { useEffect, useState } from 'react'

import { TOPICS } from '@/lib/constants'

/**
 * O anel da marca desenha-se ao abrir a página e, lá dentro, vão passando os temas de que falamos.
 * Com movimento reduzido fica parado no primeiro tema.
 */
export function HeroRing() {
  const words = TOPICS.map((t) => t.short)
  const [i, setI] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => setI((n) => (n + 1) % words.length), 2200)
    return () => window.clearInterval(id)
  }, [words.length])

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[480px] lg:ml-auto" aria-hidden="true">
      {/* brilho suave com as cores da marca */}
      <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(255,194,61,0.28),transparent_60%),radial-gradient(circle_at_75%_70%,rgba(23,179,163,0.25),transparent_60%)] blur-2xl" />

      <svg viewBox="0 0 100 100" className="ring-float absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="hr-warm" x1="10" y1="0" x2="90" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#FFC93C" />
            <stop offset="0.55" stopColor="#F7931E" />
            <stop offset="1" stopColor="#E5352B" />
          </linearGradient>
          <linearGradient id="hr-teal" x1="15" y1="60" x2="70" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#1CC8B4" />
            <stop offset="1" stopColor="#0B2F38" />
          </linearGradient>
          <linearGradient id="hr-pill" x1="72" y1="0" x2="98" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#9B3BE0" />
            <stop offset="1" stopColor="#3D9BFF" />
          </linearGradient>
        </defs>
        <path className="ring-draw" pathLength={1} d="M13.2 53.3 A37 37 0 1 1 87 50" fill="none" stroke="url(#hr-warm)" strokeWidth="9" strokeLinecap="round" />
        <path className="ring-draw ring-draw-2" pathLength={1} d="M19.8 71.2 A37 37 0 0 0 68.5 82" fill="none" stroke="url(#hr-teal)" strokeWidth="9" strokeLinecap="round" />
        <rect className="pill-in" x="76" y="45" width="22" height="10" rx="5" fill="url(#hr-pill)" />
      </svg>

      {/* o texto vive dentro da abertura do anel e mede-se por ela, por isso nunca sai do círculo */}
      <div className="absolute inset-x-[21%] inset-y-[24%] flex flex-col items-center justify-center text-center [container-type:inline-size]">
        <span className="text-[max(0.9rem,7.5cqw)] leading-tight text-muted">Hoje falamos de</span>
        <span className="mt-[2cqw] flex min-h-[2.1em] w-full items-center justify-center overflow-hidden font-display text-[15cqw] leading-[1.02]">
          <span key={i} className="word-swap block text-balance text-sun">
            {words[i]}
          </span>
        </span>
      </div>
    </div>
  )
}
