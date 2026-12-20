import Image from 'next/image'
import Link from 'next/link'

import type { Category, Post } from '@/payload-types'
import { asMedia, formatDate, mediaUrl } from '@/lib/media'

import { toneFor } from './PostCard'

type Item = Pick<Post, 'id' | 'slug' | 'title' | 'excerpt' | 'publishedAt' | 'coverImage' | 'categories' | 'views'>

const firstCategory = (p: Item) => (p.categories ?? []).find((c): c is Category => typeof c === 'object' && c !== null)
const reads = (n: number) => `${n.toLocaleString('pt-PT')} ${n === 1 ? 'leitura' : 'leituras'}`

/** Barra proporcional ao artigo mais lido: dá uma ideia do peso de cada um sem precisar de ler números. */
function ReadsBar({ views, max }: { views: number; max: number }) {
  return (
    <div className="flex items-center gap-3">
      <span aria-hidden="true" className="relative h-2 flex-1 bg-ground/15">
        <span className="absolute inset-y-0 left-0 bg-ground" style={{ width: `${Math.max(4, Math.round((views / max) * 100))}%` }} />
      </span>
      <span className="t-small shrink-0 font-medium tabular-nums">{reads(views)}</span>
    </div>
  )
}

function Tag({ post }: { post: Item }) {
  const category = firstCategory(post)
  const tone = toneFor(category?.slug ?? undefined)
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      {category && <span className={`px-2 py-0.5 text-sm font-medium ${tone.tag}`}>{category.title}</span>}
      <span className="t-small opacity-80">{formatDate(post.publishedAt)}</span>
    </div>
  )
}

/**
 * "Os mais lidos": o primeiro em destaque (com capa), os restantes em linhas.
 * Cada artigo tem um único link (o título) que cobre todo o bloco.
 */
export function MostRead({ posts }: { posts: Item[] }) {
  if (posts.length === 0) return null
  const max = Math.max(1, ...posts.map((p) => p.views ?? 0))
  const focus =
    'has-[a:focus-visible]:outline has-[a:focus-visible]:outline-[3px] has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ground'

  return (
    <section aria-labelledby="h-mais-lidos" className="bg-ember py-12 text-ground md:py-16">
      <div className="frame">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h2 id="h-mais-lidos" className="t-head reveal">
            Os mais lidos
          </h2>
          <p className="max-w-[34ch]">Os artigos que mais leitores abriram no Angola Digital.</p>
        </div>

        <ol className="mt-8 grid gap-3 md:grid-cols-2 md:gap-4">
          {posts.map((p, i) => {
            const views = p.views ?? 0
            if (i === 0) {
              const cover = asMedia(p.coverImage)
              return (
                <li
                  key={p.id}
                  className={`reveal group relative flex flex-col overflow-hidden bg-ground text-ink md:col-span-2 md:flex-row ${focus}`}
                >
                  {cover && (
                    <div className="relative aspect-[16/9] shrink-0 overflow-hidden md:aspect-auto md:w-[34%]">
                      <Image
                        src={mediaUrl(cover, 'card') || ''}
                        alt=""
                        fill
                        sizes="(min-width:768px) 30vw, 100vw"
                        className="drift object-cover"
                      />
                    </div>
                  )}
                  <div className="flex min-w-0 flex-1 gap-5 p-5 md:p-6">
                    <span aria-hidden="true" className="font-display text-[clamp(3.5rem,2.5rem+3vw,5.5rem)] leading-[0.8] text-ember">
                      1
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <Tag post={p} />
                      <h3 className="mt-2 text-[clamp(1.4rem,1.2rem+0.9vw,2rem)] leading-[1.05]">
                        <Link href={`/blog/${p.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
                          {p.title}
                        </Link>
                      </h3>
                      <p className="mt-2 line-clamp-2 text-muted">{p.excerpt}</p>
                      <div className="mt-auto pt-4">
                        <ReadsBar views={views} max={max} />
                      </div>
                    </div>
                  </div>
                </li>
              )
            }
            return (
              <li
                key={p.id}
                className={`reveal group relative grid grid-cols-[auto_1fr] items-center gap-x-4 bg-ground/10 p-4 transition-colors hover:bg-ground/20 md:p-5 ${focus}`}
                style={{ '--i': i } as React.CSSProperties}
              >
                <span aria-hidden="true" className="font-display text-[clamp(2.25rem,1.8rem+1.5vw,3rem)] leading-none">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <Tag post={p} />
                  <h3 className="mt-1.5 text-[clamp(1.1rem,1rem+0.4vw,1.3rem)] leading-[1.1]">
                    <Link href={`/blog/${p.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none group-hover:underline">
                      {p.title}
                    </Link>
                  </h3>
                  <div className="mt-2">
                    <ReadsBar views={views} max={max} />
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
