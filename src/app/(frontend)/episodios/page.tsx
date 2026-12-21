import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { Arrow } from '@/components/Arrow'
import { EmptyState } from '@/components/EmptyState'
import { PageHeader } from '@/components/PageHeader'
import { asMedia, formatDate, mediaUrl, youtubeThumb } from '@/lib/media'
import { getEpisodes, getSettings } from '@/lib/queries'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Episódios',
  description: 'Todos os episódios do Angola Digital, conversas sobre o que se faz em tecnologia em Angola e lá fora.',
}

export default async function EpisodesPage() {
  const [{ docs, totalDocs }, settings] = await Promise.all([getEpisodes(100, 1), getSettings()])
  const youtube = settings?.socials?.youtube || 'https://www.youtube.com/@ANGOLADIGITAL-y3k'
  const [latest, ...rest] = docs

  return (
    <>
      <PageHeader
        compact
        title="Episódios"
        intro={`${totalDocs} ${totalDocs === 1 ? 'conversa' : 'conversas'} sobre tecnologia, do código às startups, passando pela segurança, pelas redes e pela carreira.`}
      />
      {!latest ? (
        <EmptyState title="Os episódios estão a caminho" text="Ainda não publicámos episódios aqui. Entretanto, veja o canal no YouTube." />
      ) : (
        <div className="frame pb-12 md:pb-16">
          {/* episódio mais recente em destaque: imagem de um lado, conversa do outro */}
          <article className="reveal group relative grid bg-raise lg:grid-cols-[minmax(0,40rem)_1fr]">
            <div className="relative aspect-video overflow-hidden bg-raise-2">
              <EpisodeImage ep={latest} priority sizes="(min-width:1024px) 640px, 100vw" />
            </div>
            <div className="flex flex-col justify-center gap-3 p-5 md:p-8">
              <p className="eyebrow" style={{ '--eyebrow': 'var(--color-flame)' } as React.CSSProperties}>
                Mais recente{latest.episodeNumber ? ` · episódio ${latest.episodeNumber}` : ''}
              </p>
              <h2 className="text-[clamp(1.6rem,1.2rem+1.3vw,2.4rem)] leading-[1.05]">
                <Link href={`/episodios/${latest.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
                  {latest.title}
                </Link>
              </h2>
              <p className="line-clamp-3 max-w-[56ch] text-muted">{latest.summary}</p>
              <p className="t-small text-muted">{formatDate(latest.publishedAt)}</p>
              <span className="btn mt-2 self-start group-hover:bg-[#ffd36e]">
                Ver episódio <Arrow />
              </span>
            </div>
          </article>

          {rest.length > 0 && (
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {rest.map((ep, i) => (
                <li key={ep.id} className="reveal" style={{ '--i': i % 4 } as React.CSSProperties}>
                  <article className="lift group relative flex h-full flex-col bg-raise has-[a:focus-visible]:outline has-[a:focus-visible]:outline-[3px] has-[a:focus-visible]:outline-sun">
                    <div className="relative aspect-video overflow-hidden bg-raise-2">
                      <EpisodeImage ep={ep} sizes="(min-width:1280px) 25vw, (min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" />
                      {ep.episodeNumber ? (
                        <span className="absolute bottom-2 left-2 bg-sun px-2 py-0.5 text-sm font-medium text-on-sun">Episódio {ep.episodeNumber}</span>
                      ) : null}
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <h2 className="line-clamp-2 font-sans text-lg leading-snug font-medium tracking-normal">
                        <Link href={`/episodios/${ep.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
                          {ep.title}
                        </Link>
                      </h2>
                      <p className="t-small mt-auto pt-3 text-muted">{formatDate(ep.publishedAt)}</p>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          )}

          {/* o site mostra os episódios mais recentes; o resto vive no canal */}
          <aside className="reveal mt-3 flex flex-col gap-4 bg-raise p-4 sm:flex-row sm:items-center sm:justify-between md:p-5" aria-label="Mais episódios no YouTube">
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center bg-flame text-ground">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6">
                  <rect x="3" y="6" width="18" height="12" rx="3" fill="none" stroke="currentColor" strokeWidth="2" />
                  <path d="m10.5 9.5 4 2.5-4 2.5Z" fill="currentColor" />
                </svg>
              </span>
              <div>
                <p className="font-display text-[1.5rem] leading-none">Há mais episódios no nosso canal do YouTube</p>
                <p className="mt-1.5 text-[0.95rem] text-muted">Veja a lista completa, os cortes e subscreva para não perder o próximo.</p>
              </div>
            </div>
            <a href={youtube} target="_blank" rel="noopener noreferrer" className="btn btn-ghost group shrink-0">
              Ver no YouTube <Arrow />
            </a>
          </aside>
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
  // As miniaturas do YouTube já vêm otimizadas do CDN deles: carregam direto, sem passar pelo servidor.
  return <Image src={src} alt="" fill sizes={sizes} priority={priority} unoptimized={!custom} className="drift object-cover" />
}
