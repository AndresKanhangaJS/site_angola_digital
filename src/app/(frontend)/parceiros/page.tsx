import type { Metadata } from 'next'
import Image from 'next/image'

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

export default async function PartnersPage() {
  const [partners, settings] = await Promise.all([getPartners(), getSettings()])
  const groups = PARTNER_TIERS.map((tier) => ({ ...tier, items: partners.filter((p) => p.tier === tier.value) })).filter(
    (g) => g.items.length > 0,
  )
  const contact = settings?.contactEmail

  return (
    <>
      <PageHeader title="Quem nos apoia" intro="As organizações e pessoas que tornam estas conversas possíveis." />

      {groups.length === 0 && (
        <EmptyState
          title="Seja o primeiro parceiro"
          text="Ainda não anunciámos parceiros. Se a sua organização quer apoiar conversas sobre tecnologia em Angola, fale connosco."
        />
      )}

      {groups.map((g, gi) => (
        <section key={g.value} aria-labelledby={`h-${g.value}`} className="frame pb-24 md:pb-32">
          <h2 id={`h-${g.value}`} className="t-head mb-10">
            {g.label}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.map((p, i) => {
              const logo = asMedia(p.logo)
              const inner = (
                <>
                  <span className="flex aspect-[3/2] items-center justify-center bg-raise p-8">
                    {logo && (
                      <Image
                        src={mediaUrl(logo, 'card') || ''}
                        alt={`Logótipo ${p.name}`}
                        width={logo.width || 300}
                        height={logo.height || 150}
                        className="max-h-20 w-auto object-contain"
                      />
                    )}
                  </span>
                  <span className="mt-4 block text-xl font-medium">{p.name}</span>
                  {p.description && <span className="mt-2 block max-w-[44ch]">{p.description}</span>}
                </>
              )
              return (
                <li key={p.id} className="reveal" style={{ '--i': (i + gi) % 3 } as React.CSSProperties}>
                  {p.website ? (
                    <a href={p.website} target="_blank" rel="noopener noreferrer" className="group block hover:[&_.text-xl]:underline">
                      {inner}
                    </a>
                  ) : (
                    inner
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      ))}

      <section aria-labelledby="h-apoiar" className="bg-deep-teal py-20 text-ink md:py-28">
        <div className="frame axis-grid gap-8">
          <h2 id="h-apoiar" className="t-head max-w-[12ch]">
            Quer apoiar o podcast?
          </h2>
          <div>
            <p className="max-w-[44ch] text-lg">
              Apoios ajudam-nos a gravar mais episódios, levar a conversa a eventos e convidar mais vozes.
            </p>
            {contact && (
              <a className="btn mt-8 bg-ink text-ground hover:bg-white" href={`mailto:${contact}?subject=${encodeURIComponent('Parceria com o Angola Digital')}`}>
                Falar sobre parceria
              </a>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
