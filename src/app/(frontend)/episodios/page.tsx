import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { EmptyState } from '@/components/EmptyState'
import { PageHeader } from '@/components/PageHeader'
import { asMedia, formatDate, mediaUrl, youtubeThumb } from '@/lib/media'
import { getEpisodes } from '@/lib/queries'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Episódios',
  description: 'Todos os episódios do Angola Digital, conversas sobre o que se faz em tecnologia em Angola e lá fora.',
}

export default async function EpisodesPage() {
  const { docs, totalDocs } = await getEpisodes(100, 1)
  const [latest, ...rest] = docs

  return (
    <>
      <PageHeader
        title="Episódios"
        intro={`${totalDocs} ${totalDocs === 1 ? 'conversa' : 'conversas'} sobre tecnologia, do código às startups, passando pela segurança, pelas redes e pela carreira.`}
      />
      {!latest ? (
        <EmptyState title="Os episódios estão a caminho" text="Ainda não publicámos episódios aqui. Entretanto, veja o canal no YouTube." />
      ) : (
        <div className="frame pb-28 md:pb-40">
          {/* episódio mais recente em destaque, a toda a largura */}
          <article className="reveal group grid gap-8 lg:grid-cols-12 lg:items-end">
            <Link href={`/episodios/${latest.slug}`} className="relative block aspect-video overflow-hidden bg-raise lg:col-span-8">
              <EpisodeImage ep={latest} priority sizes="(min-width:1024px) 66vw, 100vw" />
            </Link>
            <div className="lg:col-span-4">
              <h2 className="text-[clamp(1.75rem,1.3rem+1.4vw,2.6rem)] leading-[1.02]">
                <Link href={`/episodios/${latest.slug}`} className="hover:underline">
                  {latest.title}
                </Link>
              </h2>
              <p className="mt-5 line-clamp-4">{latest.summary}</p>
              <p className="mt-4 text-muted">O mais recente, publicado a {formatDate(latest.publishedAt)}.</p>
            </div>
          </article>

          {rest.length > 0 && (
            <ul className="mt-20 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 md:mt-28">
              {rest.map((ep, i) => (
                <li key={ep.id} className="reveal group" style={{ '--i': i % 3 } as React.CSSProperties}>
                  <Link href={`/episodios/${ep.slug}`} className="relative block aspect-video overflow-hidden bg-raise">
                    <EpisodeImage ep={ep} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" />
                  </Link>
                  <h2 className="mt-4 font-sans text-xl font-medium leading-snug tracking-normal">
                    <Link href={`/episodios/${ep.slug}`} className="hover:underline">
                      {ep.title}
                    </Link>
                  </h2>
                  <p className="mt-2 text-muted">{formatDate(ep.publishedAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </>
  )
}

function EpisodeImage({
  ep,
  sizes,
  priority,
}: {
  ep: { title: string; youtubeId?: string | null; thumbnail?: unknown }
  sizes: string
  priority?: boolean
}) {
  const custom = mediaUrl(asMedia(ep.thumbnail), 'card')
  const src = custom || (ep.youtubeId ? youtubeThumb(ep.youtubeId, priority ? 'max' : 'hq') : null)
  if (!src) return null
  return <Image src={src} alt="" fill sizes={sizes} priority={priority} className="drift object-cover" />
}
