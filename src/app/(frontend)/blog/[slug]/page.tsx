import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { RichText } from '@/components/RichText'
import { asMedia, formatDate, mediaUrl } from '@/lib/media'
import { getPostBySlug } from '@/lib/queries'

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
  const author = post.author && typeof post.author === 'object' ? post.author : null
  const categories = (post.categories ?? []).filter((c) => typeof c === 'object')
  const SITE = process.env.NEXT_PUBLIC_SERVER_URL || ''

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: author ? { '@type': 'Person', name: author.name } : undefined,
    image: cover ? mediaUrl(cover, 'large') : undefined,
    mainEntityOfPage: `${SITE}/blog/${post.slug}`,
    publisher: { '@type': 'Organization', name: 'Angola Digital' },
  }

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <header className="frame pt-14 pb-12 md:pt-24">
        <div className="lg:ml-[calc(var(--axis)-var(--margin))]">
          <p className="t-small text-muted">
            {post.publishedAt && `Publicado a ${formatDate(post.publishedAt)}`}
            {author?.name && ` por ${author.name}`}. Leitura de {readingMinutes(post.content)} min.
          </p>
          <h1 className="mt-4 max-w-[20ch] text-[clamp(2.4rem,1.2rem+3.6vw,4.5rem)] leading-[0.98] tracking-[-0.03em]">{post.title}</h1>
          <p className="t-lead mt-6 max-w-[44ch] text-muted">{post.excerpt}</p>
        </div>
      </header>

      {cover && (
        <div className="frame">
          <div className="relative aspect-[16/9] overflow-hidden bg-raise">
            <Image src={mediaUrl(cover, 'large') || ''} alt={cover.alt} fill priority sizes="100vw" className="object-cover" />
          </div>
          {cover.credit && <p className="t-small mt-2 text-muted">{cover.credit}</p>}
        </div>
      )}

      <div className="frame axis-grid gap-10 py-16 md:py-24">
        <aside className="lg:pr-10">
          {categories.length > 0 && (
            <ul className="flex flex-wrap gap-2 md:flex-col md:items-start">
              {categories.map((c) =>
                typeof c === 'object' ? (
                  <li key={c.id}>
                    <Link className="link" href={`/blog?categoria=${encodeURIComponent(c.slug)}`}>
                      {c.title}
                    </Link>
                  </li>
                ) : null,
              )}
            </ul>
          )}
        </aside>
        <RichText data={post.content} />
      </div>
    </article>
  )
}
