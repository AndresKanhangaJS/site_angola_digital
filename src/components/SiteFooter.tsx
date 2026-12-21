import Link from 'next/link'

import { LAUNCH_YEAR } from '@/lib/constants'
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

const ICONS: Record<string, React.ReactNode> = {
  YouTube: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="3" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="m10.5 9.5 4 2.5-4 2.5Z" fill="currentColor" />
    </>
  ),
  Instagram: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="3.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="16.8" cy="7.2" r="1.1" fill="currentColor" />
    </>
  ),
  LinkedIn: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M8 11v5M8 8v.01M12 16v-5m0 2c0-1.5 1-2 2-2s2 .7 2 2v3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  TikTok: <path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5M14 4c.3 2.2 1.8 3.7 4 3.9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
  Spotify: (
    <>
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M7.5 10c3-1 6.5-.7 9 .8M8 13c2.5-.7 5-.5 7.5.8M8.5 15.8c2-.5 4-.3 5.8.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
}

/** Identificador da conta a partir do endereço: o último troço do caminho, com @. */
function handleOf(url: string) {
  try {
    const seg = new URL(url).pathname.split('/').filter(Boolean).pop() ?? ''
    return seg ? (seg.startsWith('@') ? seg : `@${seg}`) : ''
  } catch {
    return ''
  }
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
  // ano de lançamento fixo e ano corrente; no próprio ano de lançamento aparece só um
  const now = new Date().getFullYear()
  const copyright = now > LAUNCH_YEAR ? `${LAUNCH_YEAR}–${now}` : `${LAUNCH_YEAR}`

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
          <ul className="mt-3 space-y-2">
            {socials.map((s) => (
              <li key={s.label}>
                <a className="group flex items-center gap-3" href={s.href} target="_blank" rel="noopener noreferrer">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-ground text-ink transition-colors group-hover:bg-sun group-hover:text-on-sun group-focus-visible:bg-sun group-focus-visible:text-on-sun">
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
                      {ICONS[s.label]}
                    </svg>
                  </span>
                  <span className="min-w-0 leading-tight">
                    <span className="block font-medium group-hover:underline">{s.label}</span>
                    {handleOf(s.href) && <span className={`block truncate text-sm ${muted}`}>{handleOf(s.href)}</span>}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* barra legal, num tom mais escuro (tons em vez de linhas) */}
      <div className="bg-[#e6e4dd]">
        <div className={`frame flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3 t-small ${muted}`}>
          <p>
            © {copyright} Angola Digital. Todos os direitos reservados.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Link className="btn group min-h-10 bg-ground px-4 text-sm text-ink hover:bg-[#2a2a2a]" href="/privacidade">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 shrink-0 text-sun">
                <path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6l-7-3Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                <path d="m9 12 2 2 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Política de privacidade
            </Link>
            <a className="btn group min-h-10 px-4 text-sm" href="#conteudo">
              Voltar ao topo
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 shrink-0 transition-transform duration-300 ease-out group-hover:-translate-y-0.5">
                <path d="M12 20V5m-6 6 6-6 6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
