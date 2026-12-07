import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { Arrow } from '@/components/Arrow'
import { EmptyState } from '@/components/EmptyState'
import { PageHeader } from '@/components/PageHeader'
import { asMedia, formatDate, formatDateTime, mediaUrl } from '@/lib/media'
import { getEvents } from '@/lib/queries'
import type { Event } from '@/payload-types'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Eventos e galeria',
  description: 'Gravações ao vivo, encontros e eventos do Angola Digital, com fotografias.',
}

export default async function EventsPage() {
  const { upcoming, past } = await getEvents()

  return (
    <>
      <PageHeader title="Eventos" intro="Gravações ao vivo, encontros e conversas fora do estúdio, com as fotografias de cada um." />

      {upcoming.length === 0 && past.length === 0 && (
        <EmptyState
          title="Sem eventos por agora"
          text="Quando marcarmos o próximo encontro, aparece aqui primeiro. Siga-nos no Instagram para saber antes."
        />
      )}

      {upcoming.length > 0 && (
        <section aria-labelledby="h-proximos" className="bg-teal py-20 text-ground md:py-28">
          <div className="frame axis-grid gap-10">
            <h2 id="h-proximos" className="t-head">
              Próximos
            </h2>
            <ul className="space-y-3">
              {upcoming.map((e) => (
                <li key={e.id} className="reveal bg-ink p-6 md:p-8">
                  <p className="font-medium">{formatDateTime(e.startsAt)}</p>
                  <h3 className="mt-2 text-[clamp(1.8rem,1.4rem+1.2vw,2.5rem)] leading-[1.02]">
                    <Link href={`/eventos/${e.slug}`} className="hover:underline">
                      {e.title}
                    </Link>
                  </h3>
                  <p className="mt-3 max-w-[56ch]">{e.summary}</p>
                  <p className="mt-3 text-[#4a4741]">{e.isOnline ? 'Online' : e.location}</p>
                  {e.registrationUrl && (
                    <a className="btn mt-6 bg-ground text-ink hover:bg-[#2a2a2a]" href={e.registrationUrl} target="_blank" rel="noopener noreferrer">
                      Inscrever-me
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {past.length > 0 && (
        <section aria-labelledby="h-passados" className="frame py-20 md:py-32">
          <h2 id="h-passados" className="t-head">
            Já aconteceu
          </h2>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
    <li className="reveal" style={{ '--i': i % 3 } as React.CSSProperties}>
      <article className="lift group relative flex h-full flex-col overflow-hidden bg-raise ring-1 ring-white/5 hover:ring-white/15 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-sun">
        <div className="relative aspect-[16/10] overflow-hidden">
          {cover && (
            <Image src={mediaUrl(cover, 'card') || ''} alt={cover.alt} fill sizes="(min-width:1024px) 30vw, (min-width:640px) 50vw, 100vw" className="drift object-cover" />
          )}
          {photos > 0 && (
            <span className="absolute bottom-3 left-3 bg-sun px-2.5 py-1 text-sm font-medium text-on-sun">{photos} fotografias</span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-6">
          <p className="t-small text-muted">
            {formatDate(event.startsAt)}
            {event.location && !event.isOnline ? `, em ${event.location}` : ''}
          </p>
          <h3 className="mt-2 text-[clamp(1.45rem,1.25rem+0.6vw,1.8rem)] leading-[1.05]">
            <Link href={`/eventos/${event.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
              {event.title}
            </Link>
          </h3>
          <span className="mt-auto flex items-center gap-2 pt-6 font-medium text-sun">
            Ver galeria <Arrow />
          </span>
        </div>
      </article>
    </li>
  )
}
