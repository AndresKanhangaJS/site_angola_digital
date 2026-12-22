'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

import { NavLink } from './NavLink'

/**
 * Menu do telemóvel. Continua a ser um <details> (abre sem JavaScript), mas com o comportamento esperado:
 * fecha ao escolher uma página (a barra é partilhada entre páginas, por isso ficaria aberta), ao carregar em
 * Esc (devolvendo o foco ao botão) e ao carregar fora do menu.
 */
export function MobileMenu({ items }: { items: { href: string; label: string }[] }) {
  const ref = useRef<HTMLDetailsElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    ref.current?.removeAttribute('open')
  }, [pathname])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && el.open) {
        el.open = false
        el.querySelector('summary')?.focus()
      }
    }
    const onPointer = (e: PointerEvent) => {
      if (el.open && !el.contains(e.target as Node)) el.open = false
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [])

  return (
    <details ref={ref} className="group relative lg:hidden">
      <summary className="flex min-h-11 cursor-pointer list-none items-center px-3 font-medium [&::-webkit-details-marker]:hidden">
        <span className="group-open:hidden">Menu</span>
        <span className="hidden group-open:inline">Fechar</span>
      </summary>
      <nav aria-label="Menu" className="absolute right-0 top-full z-30 mt-2 w-64 bg-raise-2 p-2">
        <ul>
          {items.map((item) => (
            <li key={item.href}>
              <NavLink
                href={item.href}
                className="block px-4 py-3 text-lg hover:bg-raise-3 aria-[current=page]:bg-sun aria-[current=page]:text-on-sun"
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </details>
  )
}
