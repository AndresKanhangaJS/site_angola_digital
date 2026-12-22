import Image from 'next/image'
import Link from 'next/link'

import type { Category, Post } from '@/payload-types'
import { asMedia, formatDate, mediaUrl } from '@/lib/media'
import { BAR, BLOCK } from '@/lib/tones'

import { Arrow } from './Arrow'

/** Cada categoria fica sempre com a mesma cor da marca. */
const TONES = (['sun', 'teal', 'ember', 'volt', 'flame'] as const).map((t) => ({ tag: BLOCK[t], bar: BAR[t] }))

export function toneFor(slug = '') {
  let h = 0
  for (const c of slug) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return TONES[h % TONES.length]!
}

type Props = { post: Pick<Post, 'slug' | 'title' | 'excerpt' | 'publishedAt' | 'coverImage' | 'categories'>; featured?: boolean; priority?: boolean }

export function PostCard({ post, featured = false, priority = false }: Props) {
  const cover = asMedia(post.coverImage)
  const category = (post.categories ?? []).find((c): c is Category => typeof c === 'object' && c !== null)
  const tone = toneFor(category?.slug ?? undefined)

  return (
    <article
      className={`lift group relative flex h-full flex-col overflow-hidden bg-raise ring-1 ring-white/5 transition-shadow duration-300 hover:shadow-[0_24px_60px_-20px_rgba(0,0,0,0.8)] hover:ring-white/15 card-focus ${
        featured ? 'lg:grid lg:grid-cols-[7fr_5fr]' : ''
      }`}
    >
      {/* faixa de cor da categoria, cresce no hover */}
      <span aria-hidden="true" className={`absolute inset-x-0 top-0 z-10 h-1 origin-left scale-x-25 transition-transform duration-500 group-hover:scale-x-100 ${tone.bar}`} />

      {cover && (
        <div className={`relative overflow-hidden ${featured ? 'aspect-[16/10] lg:aspect-auto lg:min-h-[22rem]' : 'aspect-[16/10]'}`}>
          <Image
            src={mediaUrl(cover, featured ? 'large' : 'card') || ''}
            alt={cover.alt}
            fill
            sizes={featured ? '(min-width:1024px) 58vw, 100vw' : '(min-width:1024px) 30vw, (min-width:640px) 50vw, 100vw'}
            className="drift object-cover"
            priority={priority}
          />
        </div>
      )}

      <div className={`flex flex-1 flex-col ${featured ? 'p-7 md:p-10 lg:justify-center' : 'p-6'}`}>
        <div className="flex flex-wrap items-center gap-3">
          {category && <span className={`px-2.5 py-1 text-sm font-medium ${tone.tag}`}>{category.title}</span>}
          <span className="t-small text-muted">{formatDate(post.publishedAt)}</span>
        </div>

        <h2
          className={`mt-4 leading-[1.05] ${
            featured ? 'text-card-xl' : 'text-card-lg'
          }`}
        >
          {/* o link cobre o cartão inteiro */}
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 after:z-20 focus-visible:outline-none">
            {post.title}
          </Link>
        </h2>

        <p className={`mt-3 text-muted ${featured ? 't-lead max-w-[44ch]' : 'line-clamp-3'}`}>{post.excerpt}</p>

        <span className="mt-auto flex items-center gap-2 pt-6 font-medium text-sun">
          Ler artigo <Arrow />
        </span>
      </div>
    </article>
  )
}
