import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { EmptyState } from '@/components/EmptyState'
import { PageHeader } from '@/components/PageHeader'
import { asMedia, formatDate, mediaUrl } from '@/lib/media'
import { getCategories, getPosts } from '@/lib/queries'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Blog',
  description: 'Artigos, notas e reflexões da equipa Angola Digital sobre tecnologia em Angola.',
}

const PER_PAGE = 12

type Props = { searchParams: Promise<{ categoria?: string; pagina?: string }> }

export default async function BlogPage({ searchParams }: Props) {
  const sp = await searchParams
  const categoria = typeof sp.categoria === 'string' ? sp.categoria.slice(0, 96) : undefined
  const page = Math.max(1, Math.min(500, Number.parseInt(sp.pagina ?? '1', 10) || 1))
  const [posts, categories] = await Promise.all([getPosts(PER_PAGE, page, categoria), getCategories()])

  const qs = (p: number) => {
    const params = new URLSearchParams()
    if (categoria) params.set('categoria', categoria)
    if (p > 1) params.set('pagina', String(p))
    const s = params.toString()
    return s ? `/blog?${s}` : '/blog'
  }

  return (
    <>
      <PageHeader title="Blog" intro="Notas, entrevistas e ideias que continuam a conversa depois do episódio.">
        {categories.length > 0 && (
          <nav aria-label="Categorias">
            <ul className="flex flex-wrap gap-2">
              <li>
                <Link href="/blog" aria-current={!categoria ? 'page' : undefined} className={chip(!categoria)}>
                  Todos
                </Link>
              </li>
              {categories.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/blog?categoria=${encodeURIComponent(c.slug)}`}
                    aria-current={categoria === c.slug ? 'page' : undefined}
                    className={chip(categoria === c.slug)}
                  >
                    {c.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </PageHeader>

      {posts.docs.length === 0 ? (
        <EmptyState
          title="Ainda não há artigos aqui"
          text="Estamos a preparar os primeiros textos. Enquanto isso, veja os episódios ou sugira um tema que gostaria de ler."
          href="/sugerir-tema"
          cta="Sugerir um tema"
        />
      ) : (
        <div className="frame pb-28 md:pb-40">
          <ul className="grid gap-x-6 gap-y-16 md:grid-cols-2">
            {posts.docs.map((p, i) => {
              const cover = asMedia(p.coverImage)
              return (
                <li key={p.id} className={`reveal group ${i === 0 && page === 1 ? 'md:col-span-2' : ''}`}>
                  {cover && (
                    <Link href={`/blog/${p.slug}`} className="relative mb-6 block aspect-[16/9] overflow-hidden bg-raise">
                      <Image
                        src={mediaUrl(cover, i === 0 ? 'large' : 'card') || ''}
                        alt={cover.alt}
                        fill
                        sizes={i === 0 ? '100vw' : '(min-width:768px) 50vw, 100vw'}
                        className="drift object-cover"
                        priority={i === 0}
                      />
                    </Link>
                  )}
                  <p className="t-small text-muted">{formatDate(p.publishedAt)}</p>
                  <h2 className={`mt-2 leading-[1.02] ${i === 0 && page === 1 ? 'text-[clamp(2.2rem,1.4rem+2.4vw,3.6rem)]' : 'text-[clamp(1.7rem,1.4rem+1vw,2.2rem)]'}`}>
                    <Link href={`/blog/${p.slug}`} className="hover:underline">
                      {p.title}
                    </Link>
                  </h2>
                  <p className="mt-4 max-w-[60ch]">{p.excerpt}</p>
                </li>
              )
            })}
          </ul>

          {posts.totalPages > 1 && (
            <nav aria-label="Paginação" className="mt-20 flex items-center justify-between gap-4">
              {page > 1 ? (
                <Link className="btn btn-ghost" href={qs(page - 1)}>
                  ← Mais recentes
                </Link>
              ) : (
                <span />
              )}
              <span className="text-muted">
                Página {page} de {posts.totalPages}
              </span>
              {page < posts.totalPages ? (
                <Link className="btn btn-ghost" href={qs(page + 1)}>
                  Mais antigos →
                </Link>
              ) : (
                <span />
              )}
            </nav>
          )}
        </div>
      )}
    </>
  )
}

function chip(active: boolean) {
  return `inline-flex min-h-11 items-center px-4 transition-colors ${
    active ? 'bg-ink text-ground' : 'bg-raise text-ink hover:bg-raise-2'
  }`
}
