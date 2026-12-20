'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/**
 * Entradas por secção: marca .reveal como .is-in quando entra no ecrã.
 * Sem JS (ou com movimento reduzido) o conteúdo fica simplesmente visível.
 */
export function RevealObserver() {
  const pathname = usePathname()
  useEffect(() => {
    // Avisa a salvaguarda do layout de que o JS arrancou a tempo.
    ;(window as unknown as { __revealReady?: boolean }).__revealReady = true
    let io: IntersectionObserver | undefined
    const start = () => {
      const els = Array.from(document.querySelectorAll<HTMLElement>('.reveal:not(.is-in)'))
      if (!('IntersectionObserver' in window)) {
        els.forEach((el) => el.classList.add('is-in'))
        return
      }
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              e.target.classList.add('is-in')
              io?.unobserve(e.target)
            }
          }
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
      )
      els.forEach((el) => io?.observe(el))
    }
    // Espera que o React acabe de hidratar a página: mexer nas classes antes disso gera o aviso
    // "hydration mismatch". A salvaguarda do layout garante que nada fica escondido entretanto.
    const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback
    const handle = ric ? ric(start, { timeout: 1200 }) : window.setTimeout(start, 400)
    return () => {
      if (ric) (window as unknown as { cancelIdleCallback: (h: number) => void }).cancelIdleCallback(handle)
      else window.clearTimeout(handle)
      io?.disconnect()
    }
  }, [pathname])
  return null
}
