import Link from 'next/link'

import type { SiteSetting } from '@/payload-types'

import { LogoMark } from './Logo'
import { NAV } from './SiteHeader'

/** Fecho do site: chão e tinta invertidos, colunas em cima, o nome a toda a largura em baixo. */
export function SiteFooter({ settings }: { settings: SiteSetting | null }) {
  const socials = [
    { label: 'YouTube', href: settings?.socials?.youtube },
    { label: 'Instagram', href: settings?.socials?.instagram },
    { label: 'LinkedIn', href: settings?.socials?.linkedin },
    { label: 'TikTok', href: settings?.socials?.tiktok },
    { label: 'Spotify', href: settings?.socials?.spotify },
  ].filter((s): s is { label: string; href: string } => Boolean(s.href))

  return (
    <footer className="bg-ink text-ground">
      <div className="frame grid gap-10 pt-16 pb-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-medium">Angola Digital</p>
          <p className="mt-2 max-w-[30ch] text-[#4a4741]">
            {settings?.tagline || 'A gente conversa sobre tecnologia sem complicar.'}
          </p>
        </div>
        <nav aria-label="Rodapé">
          <p className="font-medium">Explorar</p>
          <ul className="mt-2 space-y-1.5 text-[#4a4741]">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link className="link" href={item.href}>
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link className="link" href="/sobre">
                Sobre o podcast
              </Link>
            </li>
          </ul>
        </nav>
        <div>
          <p className="font-medium">Participe</p>
          <ul className="mt-2 space-y-1.5 text-[#4a4741]">
            <li>
              <Link className="link" href="/sugerir-tema">
                Sugerir um tema
              </Link>
            </li>
            <li>
              <Link className="link" href="/participar">
                Candidatar-se a convidado
              </Link>
            </li>
            {settings?.contactEmail && (
              <li>
                <a className="link" href={`mailto:${settings.contactEmail}`}>
                  {settings.contactEmail}
                </a>
              </li>
            )}
          </ul>
        </div>
        <div>
          <p className="font-medium">Siga-nos</p>
          <ul className="mt-2 space-y-1.5 text-[#4a4741]">
            {socials.map((s) => (
              <li key={s.label}>
                <a className="link" href={s.href} target="_blank" rel="noopener noreferrer">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="frame pb-6">
        <div className="flex items-end gap-[2vw]">
          <LogoMark className="h-[13vw] w-[13vw] shrink-0" title="" />
          <p
            aria-hidden="true"
            className="font-display text-[11.4vw] leading-[0.8] tracking-[-0.04em] whitespace-nowrap"
          >
            Angola Digital
          </p>
        </div>
        <div className="mt-6 flex flex-wrap justify-between gap-4 t-small text-[#4a4741]">
          <p>© {new Date().getFullYear()} Angola Digital. Todos os direitos reservados.</p>
          <Link className="link" href="/privacidade">
            Política de privacidade
          </Link>
        </div>
      </div>
    </footer>
  )
}
