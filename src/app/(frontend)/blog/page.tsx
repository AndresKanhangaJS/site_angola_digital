import type { Metadata } from 'next'
import Link from 'next/link'

import { EmptyState } from '@/components/EmptyState'
import { PostCard } from '@/components/PostCard'
import { PageHeader } from '@/components/PageHeader'
import { getCategories, getMostReadPosts, getPosts } from '@/lib/queries'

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
  const [posts, categories, mostRead] = await Promise.all([getPosts(PER_PAGE, page, categoria), getCategories(), getMostReadPosts(5)])
  const showMostRead = !categoria && page === 1 && mostRead.length >= 3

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
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {posts.docs.map((p, i) => {
              const featured = i === 0 && page === 1
              return (
                <li key={p.id} className={`reveal ${featured ? 'sm:col-span-2 lg:col-span-3' : ''}`} style={{ '--i': i % 3 } as React.CSSProperties}>
                  <PostCard post={p} featured={featured} priority={featured} />
                </li>
              )
            })}
          </ul>

          {posts.totalPages > 1 && (
            <nav aria-label="Paginação" className="mt-20 flex items-center justify-between gap-4">
              {page > 1 ? (
                <Link className="btn btn-ghost" href={qs(page - 1)}>
                  Mais recentes
                </Link>
              ) : (
                <span />
              )}
              <span className="text-muted">
                Página {page} de {posts.totalPages}
              </span>
              {page < posts.totalPages ? (
                <Link className="btn btn-ghost" href={qs(page + 1)}>
                  Mais antigos
                </Link>
              ) : (
                <span />
              )}
            </nav>
          )}
        </div>
      )}

      {showMostRead && (
        <section aria-labelledby="h-mais-lidos" className="bg-ember py-20 text-ground md:py-28">
          <div className="frame">
            <h2 id="h-mais-lidos" className="t-head reveal">
              Os mais lidos
            </h2>
            <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
              {mostRead.map((p, i) => (
                <li key={p.id} className="reveal" style={{ '--i': i } as React.CSSProperties}>
                  <Link href={`/blog/${p.slug}`} className="group block">
                    <span aria-hidden="true" className="block font-display text-[clamp(3.5rem,2.5rem+3vw,5.5rem)] leading-none">
                      {i + 1}
                    </span>
                    <span className="mt-3 block text-lg font-medium leading-snug group-hover:underline">{p.title}</span>
                    <span className="mt-2 block t-small opacity-75">
                      {(p.views ?? 0).toLocaleString('pt-PT')} {p.views === 1 ? 'leitura' : 'leituras'}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}
    </>
  )
}

function chip(active: boolean) {
  return `inline-flex min-h-11 items-center px-4 transition-colors ${
    active ? 'bg-ink text-ground' : 'bg-raise text-ink hover:bg-raise-2'
  }`
}
