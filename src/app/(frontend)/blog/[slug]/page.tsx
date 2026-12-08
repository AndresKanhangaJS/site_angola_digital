import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Arrow } from '@/components/Arrow'
import { toneFor } from '@/components/PostCard'
import { RichText } from '@/components/RichText'
import { ViewTracker } from '@/components/ViewTracker'
import { asMedia, formatDate, mediaUrl } from '@/lib/media'
import { getPostBySlug } from '@/lib/queries'
import type { Category } from '@/payload-types'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPostBySlug((await params).slug)
  if (!post) return {}
  const image = mediaUrl(asMedia(post.seo?.image) || asMedia(post.coverImage), 'large')
  return {
    title: post.seo?.title || post.title,
    description: post.seo?.description || post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: 'article',
      publishedTime: post.publishedAt ?? undefined,
      images: image ? [image] : undefined,
    },
  }
}

/** Estimativa de leitura a partir do JSON do editor (~220 palavras/min). */
function readingMinutes(content: unknown): number {
  const text = JSON.stringify(content ?? '').replace(/"[a-zA-Z]+":/g, ' ')
  const words = text.split(/\s+/).length
  return Math.max(1, Math.round(words / 220))
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) notFound()

  const cover = asMedia(post.coverImage)
  const categories = (post.categories ?? []).filter((c): c is Category => typeof c === 'object' && c !== null)
  const episode = post.relatedEpisode && typeof post.relatedEpisode === 'object' ? post.relatedEpisode : null
  const SITE_URL = process.env.NEXT_PUBLIC_SERVER_URL || ''
  const url = encodeURIComponent(`${SITE_URL}/blog/${post.slug}`)
  const text = encodeURIComponent(post.title)
  const share = [
    { label: 'WhatsApp', href: `https://wa.me/?text=${text}%20${url}` },
    { label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${url}` },
    { label: 'X', href: `https://x.com/intent/post?text=${text}&url=${url}` },
  ]
  const SITE = process.env.NEXT_PUBLIC_SERVER_URL || ''

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: post.authorName ? { '@type': 'Person', name: post.authorName } : undefined,
    image: cover ? mediaUrl(cover, 'large') : undefined,
    mainEntityOfPage: `${SITE}/blog/${post.slug}`,
    publisher: { '@type': 'Organization', name: 'Angola Digital' },
  }

  return (
    <article>
      <ViewTracker type="post" slug={post.slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <header className="frame axis-grid gap-10 pt-10 pb-12 md:pt-16">
        {/* ficha do artigo: ocupa a coluna da esquerda no computador e fica por cima do título no telemóvel */}
        <div className="flex flex-col gap-8 lg:pr-10">
          <Link href="/blog" className="group inline-flex w-fit items-center gap-2 text-muted hover:text-ink">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[1.1em] w-[1.1em] transition-transform duration-300 group-hover:-translate-x-1">
              <path d="M20 12H5m6-6-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Todos os artigos
          </Link>

          {categories.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/blog?categoria=${encodeURIComponent(c.slug)}`}
                    className={`inline-block px-3 py-1.5 text-sm font-medium transition-opacity hover:opacity-85 ${toneFor(c.slug).tag}`}
                  >
                    {c.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <dl className="grid grid-cols-3 gap-4 border-t border-white/10 pt-6 lg:grid-cols-1 lg:gap-5">
            {post.authorName && (
              <div className="flex items-center gap-3 max-lg:col-span-3">
                <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sun font-display text-xl text-on-sun">
                  {post.authorName.trim().charAt(0)}
                </span>
                <div>
                  <dt className="t-small text-muted">Escrito por</dt>
                  <dd className="font-medium">{post.authorName}</dd>
                </div>
              </div>
            )}
            {post.publishedAt && (
              <div>
                <dt className="t-small text-muted">Publicado</dt>
                <dd>
                  <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                </dd>
              </div>
            )}
            <div>
              <dt className="t-small text-muted">Leitura</dt>
              <dd>{readingMinutes(post.content)} min</dd>
            </div>
          </dl>
        </div>

        <div className="lg:pt-10">
          <h1 className="max-w-[20ch] text-[clamp(2.4rem,1.2rem+3.6vw,4.5rem)] leading-[0.98] tracking-[-0.03em]">{post.title}</h1>
          <p className="t-lead mt-6 max-w-[44ch] text-muted">{post.excerpt}</p>
        </div>
      </header>

      {cover && (
        <div className="frame">
          <div className="relative aspect-[16/9] max-h-[30rem] w-full overflow-hidden bg-raise lg:aspect-[21/9]">
            <Image src={mediaUrl(cover, 'large') || ''} alt={cover.alt} fill priority sizes="100vw" className="object-cover" />
          </div>
          {cover.credit && <p className="t-small mt-2 text-muted">{cover.credit}</p>}
        </div>
      )}

      <div className="frame axis-grid gap-10 py-16 md:py-24">
        <aside className="lg:pr-10">
          <div className="space-y-8 lg:sticky lg:top-28">
            <div>
              <h2 className="font-sans text-base font-medium">Partilhar</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {share.map((s) => (
                  <li key={s.label}>
                    <a className="btn btn-ghost py-2" href={s.href} target="_blank" rel="noopener noreferrer">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            {episode && (
              <Link href={`/episodios/${episode.slug}`} className="lift group block bg-teal p-5 text-ground">
                <span className="t-small block">Ouça também</span>
                <span className="mt-1 block font-display text-xl leading-tight">{episode.title}</span>
                <span className="mt-3 flex items-center gap-2 font-medium">
                  Ver episódio <Arrow />
                </span>
              </Link>
            )}
          </div>
        </aside>
        <RichText data={post.content} />
      </div>
    </article>
  )
}
