import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'

import { Gallery } from '@/components/Gallery'
import { RichText } from '@/components/RichText'
import { ViewTracker } from '@/components/ViewTracker'
import { asMedia, formatDateTime, isFuture, mediaUrl } from '@/lib/media'
import { getEventBySlug } from '@/lib/queries'
import { siteUrl } from '@/lib/site'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const ev = await getEventBySlug((await params).slug)
  if (!ev) return {}
  const image = mediaUrl(asMedia(ev.seo?.image) || asMedia(ev.coverImage), 'large')
  return {
    title: ev.seo?.title || ev.title,
    description: ev.seo?.description || ev.summary,
    alternates: { canonical: `/eventos/${ev.slug}` },
    openGraph: { images: image ? [image] : undefined },
  }
}

export default async function EventPage({ params }: Props) {
  const { slug } = await params
  const ev = await getEventBySlug(slug)
  if (!ev) notFound()

  const cover = asMedia(ev.coverImage)
  const photos = (ev.gallery ?? []).map(asMedia).filter((m): m is NonNullable<typeof m> => Boolean(m))
  const upcoming = isFuture(ev.startsAt)
  const SITE = siteUrl()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: ev.title,
    description: ev.summary,
    startDate: ev.startsAt,
    endDate: ev.endsAt ?? undefined,
    eventAttendanceMode: ev.isOnline
      ? 'https://schema.org/OnlineEventAttendanceMode'
      : 'https://schema.org/OfflineEventAttendanceMode',
    location: ev.isOnline
      ? { '@type': 'VirtualLocation', url: ev.registrationUrl || `${SITE}/eventos/${ev.slug}` }
      : { '@type': 'Place', name: ev.location, address: ev.location },
    organizer: { '@type': 'Organization', name: 'Angola Digital', url: SITE },
    image: cover ? mediaUrl(cover, 'large') : undefined,
  }

  return (
    <article>
      <ViewTracker type="event" slug={ev.slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <header className="frame pt-14 pb-12 md:pt-24">
        <div className="lg:ml-[calc(var(--axis)-var(--margin))]">
          <p className="font-medium">
            {formatDateTime(ev.startsAt)}, {ev.isOnline ? 'online' : `em ${ev.location}`}
          </p>
          <h1 className="mt-4 max-w-[20ch] text-[clamp(2.4rem,1.2rem+3.6vw,4.5rem)] leading-[0.98] tracking-[-0.03em]">{ev.title}</h1>
          <p className="t-lead mt-6 max-w-[44ch]">{ev.summary}</p>
          {upcoming && ev.registrationUrl && (
            <a className="btn mt-8" href={ev.registrationUrl} target="_blank" rel="noopener noreferrer">
              Inscrever-me
            </a>
          )}
        </div>
      </header>

      {cover && (
        <div className="frame">
          <div className="relative aspect-[16/9] max-h-[30rem] w-full overflow-hidden bg-raise lg:aspect-[21/9]">
            <Image src={mediaUrl(cover, 'large') || ''} alt={cover.alt} fill priority sizes="100vw" className="object-cover" />
          </div>
        </div>
      )}

      {ev.description ? (
        <div className="frame py-16 md:py-24">
          <RichText data={ev.description} className="lg:ml-[calc(var(--axis)-var(--margin))]" />
        </div>
      ) : null}

      {photos.length > 0 && (
        <section aria-labelledby="h-galeria" className="frame pb-28 md:pb-40">
          <h2 id="h-galeria" className="t-head mb-10">
            Galeria
          </h2>
          <Gallery
            photos={photos.map((p) => ({
              id: String(p.id),
              thumb: mediaUrl(p, 'card') || '',
              full: mediaUrl(p, 'large') || '',
              alt: p.alt,
              credit: p.credit ?? undefined,
              width: p.width ?? 1600,
              height: p.height ?? 1067,
            }))}
          />
        </section>
      )}
    </article>
  )
}
