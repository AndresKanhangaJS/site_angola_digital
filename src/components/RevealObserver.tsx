'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/** O React marca cada nó DOM com uma chave `__reactFiber$…` no momento em que o hidrata. */
const isHydrated = (el: Element) => Object.keys(el).some((k) => k.startsWith('__reactFiber$'))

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
    const timers = new Set<number>()
    // Mudar a classe de um elemento que o React ainda não hidratou dá "hydration mismatch" (acontece em
    // páginas pesadas ou em modo de desenvolvimento, em que a hidratação demora mais do que o observador).
    // Por isso só se marca depois de o React ter passado por ele; entretanto volta a tentar.
    const reveal = (el: Element, tries = 0) => {
      if (isHydrated(el) || tries > 80) {
        el.classList.add('is-in')
        return
      }
      const t = window.setTimeout(() => {
        timers.delete(t)
        reveal(el, tries + 1)
      }, 150)
      timers.add(t)
    }
    const start = () => {
      const els = Array.from(document.querySelectorAll<HTMLElement>('.reveal:not(.is-in)'))
      if (!('IntersectionObserver' in window)) {
        els.forEach((el) => reveal(el))
        return
      }
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              reveal(e.target)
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
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [pathname])
  return null
}
