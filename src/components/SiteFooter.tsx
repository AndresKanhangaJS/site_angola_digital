import Link from 'next/link'

import type { SiteSetting } from '@/payload-types'

import { Wordmark } from './Logo'
import { NAV } from './SiteHeader'

/** Faixa com as cores da marca, nas proporções do eixo (42 / 20 / 20 / 18). */
function BrandBar() {
  return (
    <div aria-hidden="true" className="flex h-1.5">
      <div className="flex-[42] bg-sun" />
      <div className="flex-[20] bg-ember" />
      <div className="flex-[20] bg-teal" />
      <div className="flex-[18] bg-volt" />
    </div>
  )
}

/** Fecho do site: chão e tinta invertidos. Logótipo oficial e tagline à esquerda, três colunas de links, barra legal. */
export function SiteFooter({ settings }: { settings: SiteSetting | null }) {
  const socials = [
    { label: 'YouTube', href: settings?.socials?.youtube },
    { label: 'Instagram', href: settings?.socials?.instagram },
    { label: 'LinkedIn', href: settings?.socials?.linkedin },
    { label: 'TikTok', href: settings?.socials?.tiktok },
    { label: 'Spotify', href: settings?.socials?.spotify },
  ].filter((s): s is { label: string; href: string } => Boolean(s.href))

  const muted = 'text-[#4a4741]'

  return (
    <footer className="bg-ink text-ground">
      <BrandBar />

      <div className="frame grid gap-x-10 gap-y-8 py-10 sm:grid-cols-2 md:py-12 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" aria-label="Angola Digital, página inicial" className="inline-block">
            <Wordmark onLight className="h-12 md:h-14" />
          </Link>
          <p className={`mt-4 max-w-[30ch] ${muted}`}>
            {settings?.tagline || 'A gente conversa sobre tecnologia sem complicar.'}
          </p>
        </div>

        <nav aria-label="Rodapé">
          <p className="font-medium">Explorar</p>
          <ul className={`mt-3 space-y-1.5 ${muted}`}>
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
          <ul className={`mt-3 space-y-1.5 ${muted}`}>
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
          <ul className={`mt-3 space-y-1.5 ${muted}`}>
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

      {/* barra legal, num tom mais escuro (tons em vez de linhas) */}
      <div className="bg-[#e6e4dd]">
        <div className={`frame flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4 t-small ${muted}`}>
          <p>© {new Date().getFullYear()} Angola Digital. Todos os direitos reservados.</p>
          <div className="flex items-center gap-6">
            <Link className="link" href="/privacidade">
              Política de privacidade
            </Link>
            <a className="link" href="#conteudo">
              Voltar ao topo
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
