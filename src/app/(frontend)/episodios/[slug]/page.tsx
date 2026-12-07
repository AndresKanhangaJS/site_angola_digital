import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { LiteYouTube } from '@/components/LiteYouTube'
import { RichText } from '@/components/RichText'
import { asMedia, formatDate, mediaUrl, youtubeThumb } from '@/lib/media'
import { getEpisodeBySlug, getEpisodes } from '@/lib/queries'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const ep = await getEpisodeBySlug((await params).slug)
  if (!ep) return {}
  const image = mediaUrl(asMedia(ep.seo?.image), 'large') || (ep.youtubeId ? youtubeThumb(ep.youtubeId, 'max') : undefined)
  return {
    title: ep.seo?.title || ep.title,
    description: ep.seo?.description || ep.summary,
    alternates: { canonical: `/episodios/${ep.slug}` },
    openGraph: { type: 'video.episode', images: image ? [image] : undefined },
  }
}

export default async function EpisodePage({ params }: Props) {
  const { slug } = await params
  const ep = await getEpisodeBySlug(slug)
  if (!ep) notFound()

  const { docs } = await getEpisodes(12, 1)
  const others = docs.filter((d) => d.id !== ep.id).slice(0, 3)
  const SITE = process.env.NEXT_PUBLIC_SERVER_URL || ''

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'PodcastEpisode',
    name: ep.title,
    description: ep.summary,
    datePublished: ep.publishedAt,
    url: `${SITE}/episodios/${ep.slug}`,
    ...(ep.youtubeId && {
      associatedMedia: {
        '@type': 'VideoObject',
        name: ep.title,
        description: ep.summary,
        uploadDate: ep.publishedAt,
        thumbnailUrl: youtubeThumb(ep.youtubeId, 'max'),
        embedUrl: `https://www.youtube-nocookie.com/embed/${ep.youtubeId}`,
      },
    }),
    partOfSeries: { '@type': 'PodcastSeries', name: 'Angola Digital', url: SITE },
  }

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <header className="frame pt-14 pb-10 md:pt-24">
        <div className="lg:ml-[calc(var(--axis)-var(--margin))]">
          <h1 className="max-w-[26ch] text-[clamp(2rem,1.2rem+2.6vw,3.6rem)] leading-[1] tracking-[-0.03em]">{ep.title}</h1>
          <p className="mt-4 text-muted">
            {[ep.episodeNumber ? `Episódio ${ep.episodeNumber}` : null, formatDate(ep.publishedAt), ep.durationMinutes ? `${ep.durationMinutes} min` : null]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>
      </header>

      <div className="frame">
        {ep.youtubeId && <LiteYouTube id={ep.youtubeId} title={ep.title} priority />}
      </div>

      <div className="frame axis-grid gap-10 py-16 md:py-24">
        <aside className="space-y-8 lg:pr-10">
          {ep.guests && ep.guests.length > 0 && (
            <div>
              <h2 className="font-sans text-base font-medium">Convidados</h2>
              <ul className="mt-3 space-y-3">
                {ep.guests.map((g) => (
                  <li key={g.id}>
                    {g.link ? (
                      <a className="link" href={g.link} target="_blank" rel="noopener noreferrer">
                        {g.name}
                      </a>
                    ) : (
                      g.name
                    )}
                    {g.role && <span className="block text-muted">{g.role}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {ep.youtubeId && (
            <a className="btn btn-ghost" href={`https://www.youtube.com/watch?v=${ep.youtubeId}`} target="_blank" rel="noopener noreferrer">
              Ver no YouTube
            </a>
          )}
        </aside>
        <div>
          <p className="t-lead max-w-[40ch]">{ep.summary}</p>
          {ep.showNotes ? <RichText data={ep.showNotes} className="mt-10" /> : null}
        </div>
      </div>

      {others.length > 0 && (
        <section aria-labelledby="h-mais" className="bg-raise py-20 md:py-28">
          <div className="frame">
            <h2 id="h-mais" className="t-head">
              Mais conversas
            </h2>
            <ul className="mt-10 grid gap-6 md:grid-cols-3">
              {others.map((o) => (
                <li key={o.id} className="reveal">
                  <Link href={`/episodios/${o.slug}`} className="group block">
                    <span className="block text-xl font-medium leading-snug group-hover:underline">{o.title}</span>
                    <span className="mt-2 block text-muted">{formatDate(o.publishedAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </article>
  )
}
