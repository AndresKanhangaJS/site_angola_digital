import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Arrow } from '@/components/Arrow'
import { PostCard, toneFor } from '@/components/PostCard'
import { RichText } from '@/components/RichText'
import { ViewTracker } from '@/components/ViewTracker'
import { asMedia, formatDate, mediaUrl, youtubeThumb } from '@/lib/media'
import { getPostBySlug, getPosts } from '@/lib/queries'
import { siteUrl } from '@/lib/site'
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

/** Ligações de partilha: o mesmo bloco aparece na coluna lateral (computador) e no fim do texto (telemóvel). */
function ShareList({ links }: { links: { label: string; href: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {links.map((s) => (
        <li key={s.label}>
          <a className="btn btn-ghost py-2" href={s.href} target="_blank" rel="noopener noreferrer">
            {s.label}
          </a>
        </li>
      ))}
    </ul>
  )
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) notFound()

  const cover = asMedia(post.coverImage)
  const categories = (post.categories ?? []).filter((c): c is Category => typeof c === 'object' && c !== null)
  const episode = post.relatedEpisode && typeof post.relatedEpisode === 'object' ? post.relatedEpisode : null
  const SITE = siteUrl()
  const url = encodeURIComponent(`${SITE}/blog/${post.slug}`)
  const text = encodeURIComponent(post.title)
  const share = [
    { label: 'WhatsApp', href: `https://wa.me/?text=${text}%20${url}` },
    { label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${url}` },
    { label: 'X', href: `https://x.com/intent/post?text=${text}&url=${url}` },
  ]

  // "Continuar a ler": primeiro os artigos da mesma categoria, depois os mais recentes.
  const categoryIds = new Set(categories.map((c) => c.id))
  const recent = (await getPosts(9)).docs.filter((p) => p.id !== post.id)
  const sharesCategory = (p: (typeof recent)[number]) =>
    (p.categories ?? []).some((c) => categoryIds.has(typeof c === 'object' && c ? c.id : (c as number)))
  const more = [...recent.filter(sharesCategory), ...recent.filter((p) => !sharesCategory(p))].slice(0, 3)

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
      {/* barra de progresso da leitura (CSS puro; nos navegadores sem suporte simplesmente não aparece) */}
      <div aria-hidden="true" className="read-progress" />

      <header className="frame axis-grid gap-x-10 gap-y-8 pt-10 pb-10 md:pt-14">
        <div className="flex flex-col gap-6 lg:pr-10">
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
        </div>

        <div>
          <h1 className="max-w-[20ch] text-[clamp(2.4rem,1.2rem+3.6vw,4.5rem)] leading-[0.98] tracking-[-0.03em]">{post.title}</h1>
          <p className="t-lead mt-6 max-w-[44ch] text-muted">{post.excerpt}</p>
        </div>
      </header>

      {/* ficha do artigo numa faixa: quem escreveu, quando e quanto demora a ler */}
      <div className="frame">
        <dl className="flex flex-wrap items-center gap-x-12 gap-y-4 border-y border-white/10 py-5">
          {post.authorName && (
            <div className="flex items-center gap-3">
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

      {cover && (
        <figure className="frame mt-8 md:mt-10">
          <div className="relative aspect-[16/9] max-h-[30rem] w-full overflow-hidden bg-raise lg:aspect-[21/9]">
            <Image src={mediaUrl(cover, 'large') || ''} alt={cover.alt} fill priority sizes="100vw" className="object-cover" />
          </div>
          {cover.credit && <figcaption className="t-small mt-2 text-muted">{cover.credit}</figcaption>}
        </figure>
      )}

      <div className="frame axis-grid gap-10 py-14 md:py-20">
        {/* no telemóvel esta coluna passa para o fim do texto */}
        <aside className="max-lg:order-last lg:pr-10">
          <div className="space-y-8 lg:sticky lg:top-8">
            {episode && (
              <Link href={`/episodios/${episode.slug}`} className="lift group block overflow-hidden bg-teal text-ground">
                {episode.youtubeId && (
                  <div className="relative aspect-video overflow-hidden bg-deep-teal">
                    <Image
                      src={youtubeThumb(episode.youtubeId)}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 38vw, 100vw"
                      className="drift object-cover"
                    />
                    <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
                      <span className="grid h-14 w-14 place-items-center rounded-full bg-ground/90 text-ink transition-transform duration-300 group-hover:scale-110">
                        <svg viewBox="0 0 24 24" className="ml-0.5 h-6 w-6">
                          <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
                        </svg>
                      </span>
                    </span>
                  </div>
                )}
                <div className="p-5">
                  <span className="t-small block font-medium">Veja também</span>
                  <span className="mt-1 block font-display text-xl leading-tight">{episode.title}</span>
                  <span className="mt-3 flex items-center gap-2 font-medium">
                    Ver episódio <Arrow />
                  </span>
                </div>
              </Link>
            )}
            <div className="max-lg:hidden">
              <h2 className="font-sans text-base font-medium">Partilhar</h2>
              <div className="mt-3">
                <ShareList links={share} />
              </div>
            </div>
          </div>
        </aside>

        <div>
          <RichText data={post.content} className="prose-article" />

          <footer className="mt-14 flex flex-wrap items-center justify-between gap-6 border-t border-white/10 pt-8">
            {post.authorName && (
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-sun font-display text-2xl text-on-sun">
                  {post.authorName.trim().charAt(0)}
                </span>
                <div>
                  <p className="t-small text-muted">Escrito por</p>
                  <p className="font-medium">{post.authorName}</p>
                </div>
              </div>
            )}
            <div className="lg:hidden">
              <h2 className="mb-3 font-sans text-base font-medium">Partilhar</h2>
              <ShareList links={share} />
            </div>
          </footer>
        </div>
      </div>

      {more.length > 0 && (
        <section aria-labelledby="h-mais-artigos" className="bg-raise py-14 md:py-20">
          <div className="frame">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="h-mais-artigos" className="t-sec">
                Continuar a ler
              </h2>
              <Link href="/blog" className="group inline-flex items-center gap-2 font-medium text-sun">
                Todos os artigos <Arrow />
              </Link>
            </div>
            <ul className="mt-8 grid gap-5 md:grid-cols-3">
              {more.map((p, i) => (
                <li key={p.id} className="reveal" style={{ '--i': i } as React.CSSProperties}>
                  <PostCard post={p} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section aria-labelledby="h-ideia" className="bg-sun py-12 text-on-sun md:py-16">
        <div className="frame axis-grid gap-8">
          <h2 id="h-ideia" className="t-sec max-w-[14ch]">
            Falta aqui um tema?
          </h2>
          <div className="flex flex-col items-start justify-center gap-5">
            <p className="t-lead max-w-[34ch]">Diga-nos o que gostaria de ler ou de ver discutido no próximo episódio.</p>
            <Link href="/sugerir-tema" className="group inline-flex items-center gap-2 bg-ground px-6 py-3.5 font-medium text-ink transition-transform duration-200 hover:-translate-y-1">
              Sugerir um tema <Arrow />
            </Link>
          </div>
        </div>
      </section>
    </article>
  )
}
