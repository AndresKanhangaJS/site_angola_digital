'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

/** Ligação de menu que se marca como a página actual (aria-current), incluindo as subpáginas. */
export function NavLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  const pathname = usePathname()
  const active = pathname === href || pathname.startsWith(`${href}/`)
  return (
    <Link href={href} className={className} aria-current={active ? 'page' : undefined}>
      {children}
    </Link>
  )
}
