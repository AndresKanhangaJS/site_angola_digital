import Image from 'next/image'
import Link from 'next/link'

import { AngolaMap } from '@/components/AngolaMap'
import { EpisodeShowcase, type ShowcaseEpisode } from '@/components/EpisodeShowcase'
import { asMedia, formatDate, mediaUrl, youtubeThumb } from '@/lib/media'
import { getEpisodes, getPartners, getPosts, getSettings } from '@/lib/queries'

// Renderizado por pedido; os dados vêm da cache (invalidada ao publicar no painel).
export const dynamic = 'force-dynamic'

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
/** "24 nov" — curto e legível nos separadores. */
function shortDate(iso: string) {
  const d = new Date(new Date(iso).toLocaleString('en-US', { timeZone: 'Africa/Luanda' }))
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`
}

const POST_TONES = ['bg-deep-teal', 'bg-[#135f61]', 'bg-[#1a7471]'] as const

export default async function HomePage() {
  const [episodes, posts, partners, settings] = await Promise.all([
    getEpisodes(12, 1),
    getPosts(6, 1),
    getPartners(),
    getSettings(),
  ])

  const showcase: ShowcaseEpisode[] = episodes.docs
    .filter((e) => e.youtubeId)
    .slice(0, 4)
    .map((e) => ({
      slug: e.slug,
      title: e.title,
      summary: e.summary,
      youtubeId: e.youtubeId!,
      dateLabel: [e.episodeNumber ? `Episódio ${e.episodeNumber}` : null, formatDate(e.publishedAt)]
        .filter(Boolean)
        .join(' · '),
      shortDate: shortDate(e.publishedAt),
    }))

  const sortedAsc = [...episodes.docs].sort((a, b) => +new Date(a.publishedAt) - +new Date(b.publishedAt))
  const first = sortedAsc[0]
  const aboutEpisode = episodes.docs[1] ?? episodes.docs[0]
  const youtube = settings?.socials?.youtube || 'https://www.youtube.com/@ANGOLADIGITAL-y3k'

  return (
    <>
      {/* 1. Abertura: vazio composto, declaração no eixo */}
      <section className="frame flex min-h-[calc(100svh-88px)] flex-col justify-end pb-16 md:pb-[72px]">
        <div className="axis-grid lg:items-end gap-8">
          <p className="fade-up order-2 max-w-[32ch] text-lg text-muted lg:order-1 lg:pr-8">
            Um podcast angolano sobre tecnologia, inteligência artificial e startups, com quem está a
            fazer acontecer.
          </p>
          <div className="order-1 lg:order-2">
            <h1 className="t-display">
              <span className="mask-line" style={{ '--i': 0 } as React.CSSProperties}>
                <span>Tecnologia</span>
              </span>
              <span className="mask-line" style={{ '--i': 1 } as React.CSSProperties}>
                <span>sem complicar.</span>
              </span>
            </h1>
          </div>
        </div>
        <div className="fade-up mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 lg:ml-[calc(var(--axis)-var(--margin))]">
          <Link href={showcase.length ? '#episodios' : '/episodios'} className="btn">
            Ouvir o último episódio
          </Link>
          <Link href="/sugerir-tema" className="link min-h-11 content-center">
            Sugerir um tema
          </Link>
        </div>
      </section>

      {/* 2. Episódios: o anel emoldura cada conversa */}
      {showcase.length > 0 && (
        <section id="episodios" aria-labelledby="h-episodios" className="frame scroll-mt-6 bg-ground py-20 md:py-32">
          <div className="reveal mb-10 flex flex-wrap items-end justify-between gap-4">
            <h2 id="h-episodios" className="t-head">
              Episódios recentes
            </h2>
            <Link href="/episodios" className="link">
              Todos os {episodes.totalDocs} episódios
            </Link>
          </div>
          <div className="reveal" style={{ '--i': 1 } as React.CSSProperties}>
            <EpisodeShowcase episodes={showcase} />
          </div>

          {/* mosaico sem calhas: todos os episódios, lado a lado */}
          <ul className="mt-20 grid grid-cols-2 md:mt-28 lg:grid-cols-4" aria-label="Todos os episódios">
            {episodes.docs.slice(0, 8).map((e, i) =>
              e.youtubeId ? (
                <li key={e.id} className="reveal" style={{ '--i': i % 4 } as React.CSSProperties}>
                  <Link href={`/episodios/${e.slug}`} className="group relative block aspect-video overflow-hidden bg-raise">
                    <Image
                      src={youtubeThumb(e.youtubeId, 'hq')}
                      alt={e.title}
                      fill
                      sizes="(min-width:1024px) 25vw, 50vw"
                      className="drift object-cover"
                    />
                  </Link>
                </li>
              ) : null,
            )}
          </ul>
        </section>
      )}

      {/* 3. Sobre: não é aula, é conversa */}
      <section aria-labelledby="h-sobre" className="frame py-20 md:py-36">
        <h2 id="h-sobre" className="reveal t-head max-w-[14ch]">
          Não é aula. É conversa.
        </h2>
        <p className="reveal t-lead mt-6 max-w-[48ch]" style={{ '--i': 1 } as React.CSSProperties}>
          {settings?.about ||
            'O Angola Digital é um podcast onde a gente conversa sobre tecnologia, inteligência artificial, startups e tudo o que está a mudar a forma como vivemos e trabalhamos.'}
        </p>

        <div className="mt-16 grid gap-4 lg:grid-cols-12">
          <div className="reveal relative lg:col-span-8" style={{ '--i': 2 } as React.CSSProperties}>
            {aboutEpisode?.youtubeId ? (
              <div className="group relative aspect-[16/10] overflow-hidden bg-raise">
                <Image
                  src={youtubeThumb(aboutEpisode.youtubeId, 'max')}
                  alt={`Imagem do episódio “${aboutEpisode.title}”`}
                  fill
                  sizes="(min-width:1024px) 66vw, 100vw"
                  className="drift object-cover"
                />
              </div>
            ) : (
              <div className="aspect-[16/10] bg-raise" />
            )}
            <p className="bg-ink p-5 text-base text-ground lg:absolute lg:right-0 lg:top-0 lg:w-[320px]">
              Trazemos pessoas que estão a fazer coisas na área, ouvimos as histórias delas e tentamos
              perceber o que isso quer dizer para nós, aqui.
            </p>
          </div>

          <div className="reveal lg:col-span-4" style={{ '--i': 3 } as React.CSSProperties}>
            <div className="flex aspect-[3/2] items-center justify-center bg-teal p-8 lg:aspect-auto lg:h-[60%]">
              <AngolaMap className="h-full max-h-56 w-auto text-deep-teal" />
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5">
              <div>
                <dt className="t-small text-muted">Episódios</dt>
                <dd className="mt-1 text-2xl font-medium">{episodes.totalDocs}</dd>
              </div>
              <div>
                <dt className="t-small text-muted">No ar desde</dt>
                <dd className="mt-1 text-2xl font-medium capitalize">
                  {first
                    ? new Intl.DateTimeFormat('pt-AO', { month: 'short', year: 'numeric', timeZone: 'Africa/Luanda' }).format(
                        new Date(first.publishedAt),
                      )
                    : '—'}
                </dd>
              </div>
              <div>
                <dt className="t-small text-muted">Formato</dt>
                <dd className="mt-1 text-2xl font-medium">Vídeo</dd>
              </div>
              <div>
                <dt className="t-small text-muted">Onde ver</dt>
                <dd className="mt-1 text-2xl font-medium">
                  <a className="link" href={youtube} target="_blank" rel="noopener noreferrer">
                    YouTube
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* 4. Blog */}
      {posts.docs.length > 0 && (
        <section aria-labelledby="h-blog" className="frame py-20 md:py-32">
          <div className="reveal mb-10 flex flex-wrap items-end justify-between gap-4">
            <h2 id="h-blog" className="t-head">
              Do blog
            </h2>
            <Link href="/blog" className="link">
              Ver todos os artigos
            </Link>
          </div>
          <ul className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-4 max-md:flex-col max-md:overflow-visible">
            {posts.docs.map((p, i) => (
              <li
                key={p.id}
                className={`reveal ${POST_TONES[i % 3]} flex min-h-[360px] shrink-0 snap-start flex-col justify-between p-8 md:w-[620px]`}
                style={{ '--i': i } as React.CSSProperties}
              >
                <h3 className="text-[clamp(1.6rem,1.3rem+1vw,1.9rem)] leading-[1.1]">
                  <Link href={`/blog/${p.slug}`} className="hover:underline">
                    {p.title}
                  </Link>
                </h3>
                <p className="mt-4 line-clamp-3 max-w-[48ch]">{p.excerpt}</p>
                <div className="mt-6 flex justify-between gap-4">
                  <span>{formatDate(p.publishedAt)}</span>
                  <Link href={`/blog/${p.slug}`} className="link" aria-label={`Ler: ${p.title}`}>
                    Ler artigo
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 5. Participar: bloco de cor inteiro */}
      <section aria-labelledby="h-participar" className="bg-sun py-20 text-on-sun md:py-32">
        <div className="frame axis-grid gap-10">
          <h2 id="h-participar" className="reveal t-head max-w-[11ch]">
            A conversa também é sua.
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link
              href="/sugerir-tema"
              className="reveal group flex min-h-[260px] flex-col justify-between bg-ground p-8 text-ink transition-transform duration-200 hover:-translate-y-1"
              style={{ '--i': 1 } as React.CSSProperties}
            >
              <span className="font-display text-[2rem] leading-none">Sugira um tema</span>
              <span className="max-w-[30ch] text-muted">
                Há um assunto que devíamos discutir? Diga-nos qual e porquê.
              </span>
              <span className="font-medium text-sun">Sugerir tema →</span>
            </Link>
            <Link
              href="/participar"
              className="reveal group flex min-h-[260px] flex-col justify-between bg-ground p-8 text-ink transition-transform duration-200 hover:-translate-y-1"
              style={{ '--i': 2 } as React.CSSProperties}
            >
              <span className="font-display text-[2rem] leading-none">Seja convidado</span>
              <span className="max-w-[30ch] text-muted">
                Trabalha em tecnologia e tem uma história para contar? Candidate-se.
              </span>
              <span className="font-medium text-sun">Candidatar-me →</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Parceiros (só aparece quando existirem) */}
      {partners.length > 0 && (
        <section aria-labelledby="h-parceiros" className="frame py-20 md:py-28">
          <div className="axis-grid gap-10">
            <h2 id="h-parceiros" className="reveal t-head">
              Quem nos apoia
            </h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {partners.slice(0, 9).map((p, i) => {
                const logo = asMedia(p.logo)
                return (
                  <li key={p.id} className="reveal flex aspect-[3/2] items-center justify-center bg-raise p-6" style={{ '--i': i } as React.CSSProperties}>
                    {logo && (
                      <Image
                        src={mediaUrl(logo, 'card') || ''}
                        alt={p.name}
                        width={logo.width || 240}
                        height={logo.height || 120}
                        className="max-h-16 w-auto object-contain"
                      />
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
          <Link href="/parceiros" className="link mt-8 inline-block lg:ml-[calc(var(--axis)-var(--margin))]">
            Ver todos os parceiros e apoiadores
          </Link>
        </section>
      )}

      {/* 7. Fecho invertido */}
      <section aria-labelledby="h-subscrever" className="flex flex-col justify-between gap-16 bg-ink py-16 text-ground md:min-h-[90svh] md:py-20">
        <h2 id="h-subscrever" className="frame reveal font-display text-[11vw] leading-[0.9] tracking-[-0.04em] md:text-[9.5vw]">
          Há sempre um episódio para si.
        </h2>
        <div className="frame mt-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <p className="max-w-[40ch] text-xl">
            Subscreva o canal e diga-nos nos comentários que tema quer ver a seguir.
          </p>
          <a href={youtube} target="_blank" rel="noopener noreferrer" className="btn min-h-14 bg-ground text-ink hover:bg-[#2a2a2a] max-md:w-full">
            Subscrever no YouTube
          </a>
        </div>
      </section>
    </>
  )
}
