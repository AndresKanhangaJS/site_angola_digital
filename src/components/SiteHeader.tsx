import Link from 'next/link'

import { Wordmark } from './Logo'
import { NavLink } from './NavLink'

export const NAV = [
  { href: '/episodios', label: 'Episódios' },
  { href: '/blog', label: 'Blog' },
  { href: '/eventos', label: 'Eventos' },
  { href: '/equipa', label: 'Equipa' },
  { href: '/parceiros', label: 'Parceiros' },
]

/** Barra simples: marca, links, uma acção. O menu móvel usa <details> (funciona sem JS). */
export function SiteHeader() {
  return (
    <header className="frame relative z-20 flex items-center justify-between gap-6 pt-6 pb-4 md:pt-10">
      <Link href="/" aria-label="Angola Digital, página inicial" className="shrink-0">
        <Wordmark />
      </Link>

      <nav aria-label="Principal" className="hidden lg:block">
        <ul className="flex items-center gap-7">
          {NAV.map((item) => (
            <li key={item.href}>
              <NavLink
                href={item.href}
                className="link no-underline hover:underline aria-[current=page]:text-sun aria-[current=page]:underline aria-[current=page]:decoration-sun aria-[current=page]:decoration-[3px] aria-[current=page]:underline-offset-[10px]"
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex items-center gap-3">
        <Link href="/participar" className="btn hidden min-h-11 px-5 sm:inline-flex">
          Quero participar
        </Link>
        <details className="group relative lg:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center px-3 font-medium [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">Menu</span>
            <span className="hidden group-open:inline">Fechar</span>
          </summary>
          <nav
            aria-label="Menu"
            className="absolute right-0 top-full mt-2 w-64 bg-raise-2 p-2"
          >
            <ul>
              {[...NAV, { href: '/sugerir-tema', label: 'Sugerir um tema' }, { href: '/participar', label: 'Quero participar' }].map(
                (item) => (
                  <li key={item.href}>
                    <NavLink
                      href={item.href}
                      className="block px-4 py-3 text-lg hover:bg-raise-3 aria-[current=page]:bg-sun aria-[current=page]:text-on-sun"
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ),
              )}
            </ul>
          </nav>
        </details>
      </div>
    </header>
  )
}
