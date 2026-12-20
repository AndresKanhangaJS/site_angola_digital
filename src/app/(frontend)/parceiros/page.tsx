import type { Metadata } from 'next'
import Image from 'next/image'

import { Arrow } from '@/components/Arrow'
import { EmptyState } from '@/components/EmptyState'
import { PageHeader } from '@/components/PageHeader'
import { PARTNER_TIERS } from '@/lib/constants'
import { asMedia, mediaUrl } from '@/lib/media'
import { getPartners, getSettings } from '@/lib/queries'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Parceiros e apoiadores',
  description: 'As organizações e pessoas que tornam o Angola Digital possível.',
}

/** Cada nível tem a sua cor da marca no quadradinho do título. */
const TIER_TONES = ['sun', 'teal', 'ember'] as const

export default async function PartnersPage() {
  const [partners, settings] = await Promise.all([getPartners(), getSettings()])
  const groups = PARTNER_TIERS.map((tier) => ({ ...tier, items: partners.filter((p) => p.tier === tier.value) })).filter(
    (g) => g.items.length > 0,
  )
  const contact = settings?.contactEmail

  return (
    <>
      <PageHeader compact title="Quem nos apoia" intro="As organizações e pessoas que tornam estas conversas possíveis." />

      {groups.length === 0 && (
        <EmptyState
          title="Seja o primeiro parceiro"
          text="Ainda não anunciámos parceiros. Se a sua organização quer apoiar conversas sobre tecnologia em Angola, fale connosco."
        />
      )}

      {groups.map((g, gi) => (
        <section key={g.value} aria-labelledby={`h-${g.value}`} className="frame axis-grid gap-3 pb-8 md:pb-10">
          <h2 id={`h-${g.value}`} className="eyebrow reveal self-start font-sans leading-normal tracking-widest lg:pt-4" style={{ '--eyebrow': `var(--color-${TIER_TONES[gi % TIER_TONES.length]})` } as React.CSSProperties}>
            {g.label}
          </h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {g.items.map((p, i) => {
              const logo = asMedia(p.logo)
              return (
                <li key={p.id} className="reveal" style={{ '--i': (i + gi) % 3 } as React.CSSProperties}>
                  <article
                    className={`group relative grid h-full grid-cols-[6.5rem_1fr] items-center gap-4 bg-raise p-3 pr-5 transition-colors ${
                      p.website ? 'hover:bg-raise-2 has-[a:focus-visible]:outline has-[a:focus-visible]:outline-[3px] has-[a:focus-visible]:outline-sun' : ''
                    }`}
                  >
                    <div className="flex aspect-[3/2] items-center justify-center bg-ground/60 p-3">
                      {logo && (
                        <Image
                          src={mediaUrl(logo, 'card') || ''}
                          alt={`Logótipo ${p.name}`}
                          width={logo.width || 300}
                          height={logo.height || 150}
                          sizes="104px"
                          className="max-h-10 w-auto object-contain"
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="flex items-center gap-2 font-sans text-lg leading-tight font-medium tracking-normal">
                        {p.website ? (
                          <a href={p.website} target="_blank" rel="noopener noreferrer" className="after:absolute after:inset-0 focus-visible:outline-none group-hover:underline">
                            {p.name}
                          </a>
                        ) : (
                          p.name
                        )}
                        {p.website && <Arrow className="h-4 w-4 shrink-0 -rotate-45 text-sun" />}
                      </h3>
                      {p.description && <p className="mt-1 line-clamp-2 text-[0.95rem] leading-snug text-muted">{p.description}</p>}
                    </div>
                  </article>
                </li>
              )
            })}
          </ul>
        </section>
      ))}

      <section aria-labelledby="h-apoiar" className="mt-4 bg-deep-teal py-10 text-ink md:py-12">
        <div className="frame axis-grid gap-6 lg:items-center">
          <h2 id="h-apoiar" className="t-sec max-w-[14ch]">
            Quer apoiar o podcast?
          </h2>
          <div className="flex flex-col items-start gap-5 md:flex-row md:items-center md:justify-between md:gap-10">
            <p className="max-w-[44ch] text-lg">
              Apoios ajudam-nos a gravar mais episódios, levar a conversa a eventos e convidar mais vozes.
            </p>
            {contact && (
              <a className="btn shrink-0 bg-ink text-ground hover:bg-white" href={`mailto:${contact}?subject=${encodeURIComponent('Parceria com o Angola Digital')}`}>
                Falar sobre parceria
              </a>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
