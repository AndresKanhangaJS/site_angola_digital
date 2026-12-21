import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { Arrow } from '@/components/Arrow'
import { EmptyState } from '@/components/EmptyState'
import { PageHeader } from '@/components/PageHeader'
import { SectionHead } from '@/components/SectionHead'
import { asMedia, formatDate, mediaUrl } from '@/lib/media'
import { getEvents } from '@/lib/queries'
import type { Event } from '@/payload-types'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Eventos e galeria',
  description: 'Gravações ao vivo, encontros e eventos do Angola Digital, com fotografias.',
}

const TZ = 'Africa/Luanda'
const fmt = (opts: Intl.DateTimeFormatOptions, iso: string) => new Intl.DateTimeFormat('pt-AO', { ...opts, timeZone: TZ }).format(new Date(iso))
const dayOf = (iso: string) => fmt({ day: '2-digit' }, iso)
const monthOf = (iso: string) => fmt({ month: 'short' }, iso).replace('.', '')
const timeOf = (iso: string) => fmt({ hour: '2-digit', minute: '2-digit' }, iso)

export default async function EventsPage() {
  const { upcoming, past } = await getEvents()

  return (
    <>
      <PageHeader compact title="Eventos" intro="Gravações ao vivo, encontros e conversas fora do estúdio, com as fotografias de cada um." />

      {upcoming.length === 0 && past.length === 0 && (
        <EmptyState
          title="Sem eventos por agora"
          text="Quando marcarmos o próximo encontro, aparece aqui primeiro. Siga-nos no Instagram para saber antes."
        />
      )}

      {upcoming.length > 0 && (
        <section aria-labelledby="h-proximos" className="bg-teal py-10 text-ground md:py-12">
          <div className="frame">
            <h2 id="h-proximos" className="t-sec mb-6">
              Próximos
            </h2>
            <ul className="grid gap-3 lg:grid-cols-2">
              {upcoming.map((e, i) => (
                <li key={e.id} className="reveal" style={{ '--i': i % 2 } as React.CSSProperties}>
                  <article className="grid h-full grid-cols-[auto_1fr] gap-x-5 bg-ink p-5">
                    {/* bloco de data: dia grande, mês por baixo */}
                    <time dateTime={e.startsAt} className="flex h-[4.75rem] w-[4.75rem] flex-col items-center justify-center bg-ground leading-none text-ink">
                      <span className="font-display text-[2rem]">{dayOf(e.startsAt)}</span>
                      <span className="mt-1 text-xs font-medium tracking-wider uppercase">{monthOf(e.startsAt)}</span>
                    </time>
                    <div className="min-w-0">
                      <p className="t-small font-medium">
                        {timeOf(e.startsAt)} · {e.isOnline ? 'Online' : e.location || 'Local a anunciar'}
                      </p>
                      <h3 className="mt-1 text-[clamp(1.35rem,1.2rem+0.6vw,1.7rem)] leading-[1.05]">
                        <Link href={`/eventos/${e.slug}`} className="hover:underline">
                          {e.title}
                        </Link>
                      </h3>
                      <p className="mt-2 line-clamp-2 text-[0.95rem] leading-snug text-[#4a4741]">{e.summary}</p>
                      {e.registrationUrl && (
                        <a className="btn mt-4 min-h-10 bg-ground px-4 text-ink hover:bg-[#2a2a2a]" href={e.registrationUrl} target="_blank" rel="noopener noreferrer">
                          Inscrever-me
                        </a>
                      )}
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {past.length > 0 && (
        <section aria-labelledby="h-passados" className="frame py-10 md:py-12">
          <SectionHead id="h-passados" eyebrow="Galeria" title="Já aconteceu" tone="ember" />
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {past.map((e, i) => (
              <PastEvent key={e.id} event={e} i={i} />
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

function PastEvent({ event, i }: { event: Event; i: number }) {
  const cover = asMedia(event.coverImage) || asMedia(event.gallery?.[0])
  const photos = event.gallery?.length ?? 0
  return (
    <li className="reveal" style={{ '--i': i % 4 } as React.CSSProperties}>
      <article className="lift group relative flex h-full flex-col overflow-hidden bg-raise has-[a:focus-visible]:outline has-[a:focus-visible]:outline-[3px] has-[a:focus-visible]:outline-sun">
        <div className="relative aspect-[16/9] overflow-hidden bg-raise-2">
          {cover && (
            <Image src={mediaUrl(cover, 'card') || ''} alt={cover.alt} fill sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className="drift object-cover" />
          )}
          {photos > 0 && (
            <span className="absolute bottom-2 left-2 bg-sun px-2 py-0.5 text-sm font-medium text-on-sun">{photos} fotografias</span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-4">
          <p className="t-small text-muted">
            {formatDate(event.startsAt)}
            {event.location && !event.isOnline ? `, em ${event.location}` : ''}
          </p>
          <h3 className="mt-1.5 line-clamp-2 text-[clamp(1.2rem,1.1rem+0.4vw,1.4rem)] leading-[1.08]">
            <Link href={`/eventos/${event.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
              {event.title}
            </Link>
          </h3>
          <span className="mt-auto flex items-center gap-2 pt-4 text-[0.95rem] font-medium text-sun">
            Ver galeria <Arrow />
          </span>
        </div>
      </article>
    </li>
  )
}
