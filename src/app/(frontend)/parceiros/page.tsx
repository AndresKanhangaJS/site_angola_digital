import type { Metadata } from 'next'
import Image from 'next/image'

import { Arrow } from '@/components/Arrow'
import { EmptyState } from '@/components/EmptyState'
import { PageHeader } from '@/components/PageHeader'
import { PARTNER_TIERS } from '@/lib/constants'
import { asMedia, mediaUrl } from '@/lib/media'
import { getPartners, getSettings } from '@/lib/queries'
import type { Partner } from '@/payload-types'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Parceiros e apoiadores',
  description: 'As organizações e pessoas que tornam o Angola Digital possível.',
}

/** Cada nível tem a sua cor da marca no quadradinho do título. */
const TIER_TONES = ['sun', 'teal', 'ember'] as const

/**
 * Cada nível tem o seu tamanho de cartão: quem apoia mais aparece maior. As filas enchem-se sozinhas
 * (flex-wrap + grow), por isso um número ímpar de itens nunca deixa um buraco ao lado do último.
 * Os apoiadores formam um mural de mosaicos iguais, como é habitual com logótipos.
 * Dentro do cartão, o desenho muda conforme a largura que o cartão tiver (container queries).
 */
type Variant = 'feature' | 'standard' | 'compact'
const VARIANT: Record<string, Variant> = { partner: 'feature', sponsor: 'standard', supporter: 'compact' }
const BASIS: Partial<Record<Variant, string>> = { feature: 'basis-[20rem]', standard: 'basis-[19rem]' }

function PartnerCard({ p, variant }: { p: Partner; variant: Variant }) {
  const logo = asMedia(p.logo)
  const image = logo && (
    <Image
      src={mediaUrl(logo, 'card') || ''}
      alt={`Logótipo ${p.name}`}
      width={logo.width || 300}
      height={logo.height || 150}
      sizes={variant === 'feature' ? '200px' : '120px'}
      className={`w-auto max-w-full object-contain ${variant === 'feature' ? 'max-h-14' : variant === 'standard' ? 'max-h-10' : 'max-h-9'}`}
    />
  )
  const name = p.website ? (
    <a href={p.website} target="_blank" rel="noopener noreferrer" className="after:absolute after:inset-0 focus-visible:outline-none group-hover:underline">
      {p.name}
    </a>
  ) : (
    p.name
  )
  const arrow = p.website && <Arrow className="absolute top-4 right-4 h-4 w-4 -rotate-45 text-sun" />

  const base = `group relative h-full bg-raise transition-colors ${
    p.website ? 'hover:bg-raise-2 has-[a:focus-visible]:outline has-[a:focus-visible]:outline-[3px] has-[a:focus-visible]:outline-sun' : ''
  }`

  if (variant === 'feature') {
    return (
      <article className={`${base} grid gap-4 p-3 @xl:grid-cols-[13rem_1fr] @xl:items-center`}>
        <div className="flex h-28 items-center justify-center bg-ground/60 p-5 @xl:h-full @xl:min-h-32">{image}</div>
        <div className="min-w-0 px-2 pb-3 @xl:py-3 @xl:pr-10 @xl:pl-0">
          <h3 className="font-sans text-xl leading-tight font-medium tracking-normal">{name}</h3>
          {p.description && <p className="mt-2 line-clamp-3 leading-snug text-muted">{p.description}</p>}
        </div>
        {arrow}
      </article>
    )
  }
  if (variant === 'compact') {
    return (
      <article className={`${base} flex flex-col gap-3 p-3`}>
        <div className="flex h-20 items-center justify-center bg-ground/60 p-4">{image}</div>
        <div className="min-w-0 px-1 pb-1">
          <h3 className="font-sans text-base leading-tight font-medium tracking-normal">{name}</h3>
          {p.description && <p className="mt-1 line-clamp-2 text-sm leading-snug text-muted">{p.description}</p>}
        </div>
        {arrow}
      </article>
    )
  }
  return (
    <article className={`${base} grid grid-cols-[6.5rem_1fr] items-center gap-4 p-3 pr-5`}>
      <div className="flex aspect-[3/2] items-center justify-center bg-ground/60 p-3">{image}</div>
      <div className="min-w-0 pr-5">
        <h3 className="font-sans text-lg leading-tight font-medium tracking-normal">{name}</h3>
        {p.description && <p className="mt-1 line-clamp-2 text-[0.95rem] leading-snug text-muted">{p.description}</p>}
      </div>
      {arrow}
    </article>
  )
}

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

      {groups.map((g, gi) => {
        const variant = VARIANT[g.value] ?? 'standard'
        return (
          <section key={g.value} aria-labelledby={`h-${g.value}`} className="frame axis-grid gap-3 pb-8 md:pb-10">
            <h2
              id={`h-${g.value}`}
              className="eyebrow reveal self-start font-sans leading-normal tracking-widest lg:pt-4"
              style={{ '--eyebrow': `var(--color-${TIER_TONES[gi % TIER_TONES.length]})` } as React.CSSProperties}
            >
              {g.label}
            </h2>
            <ul className={variant === 'compact' ? 'grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-2' : 'flex flex-wrap gap-2'}>
              {g.items.map((p, i) => (
                <li
                  key={p.id}
                  className={`reveal @container min-w-0 ${variant === 'compact' ? '' : `grow ${BASIS[variant]}`}`}
                  style={{ '--i': (i + gi) % 3 } as React.CSSProperties}
                >
                  <PartnerCard p={p} variant={variant} />
                </li>
              ))}
            </ul>
          </section>
        )
      })}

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
