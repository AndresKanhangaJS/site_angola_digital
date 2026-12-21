import Image from 'next/image'
import Link from 'next/link'

import { AngolaMap } from '@/components/AngolaMap'
import { Arrow } from '@/components/Arrow'
import { HeroRing } from '@/components/HeroRing'
import { toneFor } from '@/components/PostCard'
import { SectionHead } from '@/components/SectionHead'
import { TopicMarquee } from '@/components/TopicMarquee'
import { TOPICS } from '@/lib/constants'
import { EpisodeShowcase, type ShowcaseEpisode } from '@/components/EpisodeShowcase'
import { asMedia, episodeMeta, formatDate, mediaUrl, youtubeThumb } from '@/lib/media'
import { getEpisodes, getPartners, getPosts, getSettings } from '@/lib/queries'
import type { Category } from '@/payload-types'

// Renderizado por pedido; os dados vêm da cache (invalidada ao publicar no painel).
export const dynamic = 'force-dynamic'

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
/** Formato "24 nov", curto e legível nos separadores. */
function shortDate(iso: string) {
  const d = new Date(new Date(iso).toLocaleString('en-US', { timeZone: 'Africa/Luanda' }))
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`
}

const TOPIC_TONES = [
  'bg-sun text-on-sun',
  'bg-teal text-ground',
  'bg-raise text-ink hover:bg-raise-2',
  'bg-ember text-ground',
  'bg-deep-teal text-ink',
  'bg-[#4a3bd6] text-ink',
  'bg-raise text-ink hover:bg-raise-2',
  'bg-[#c8321f] text-ink',
  'bg-sun text-on-sun',
] as const

const SIDE_TONES = ['bg-[#135f61]', 'bg-[#1a7471]'] as const

/** Contorno de foco no cartão inteiro quando o único link do cartão recebe foco. */
const CARD_FOCUS = 'has-[a:focus-visible]:outline has-[a:focus-visible]:outline-[3px] has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-sun'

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
      dateLabel: episodeMeta(e.episodeNumber, e.publishedAt),
      shortDate: shortDate(e.publishedAt),
      number: e.episodeNumber ?? null,
    }))

  const sortedAsc = [...episodes.docs].sort((a, b) => +new Date(a.publishedAt) - +new Date(b.publishedAt))
  const first = sortedAsc[0]
  const aboutEpisode = episodes.docs[1] ?? episodes.docs[0]
  const latestEp = episodes.docs[0]
  const youtube = settings?.socials?.youtube || 'https://www.youtube.com/@ANGOLADIGITAL-y3k'

  const [leadPost, ...restPosts] = posts.docs
  const sidePosts = restPosts.slice(0, 2)
  const leadCover = asMedia(leadPost?.coverImage)
  const leadCategory = (leadPost?.categories ?? []).find((c): c is Category => typeof c === 'object' && c !== null)

  return (
    <>
      {/* 1. Abertura: título, anel animado com os temas e o episódio mais recente */}
      <section className="frame grid min-h-[min(calc(100svh-88px),46rem)] grid-cols-1 items-center gap-8 pt-5 pb-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 lg:pb-14">
        <div className="min-w-0">
          <h1 className="t-hero">
            <span className="mask-line" style={{ '--i': 0 } as React.CSSProperties}>
              <span>Tecnologia</span>
            </span>
            <span className="mask-line" style={{ '--i': 1 } as React.CSSProperties}>
              <span>sem complicar.</span>
            </span>
          </h1>
          <p className="fade-up mt-6 max-w-[46ch] text-lg leading-relaxed md:text-xl">
            Um podcast angolano sobre tecnologia, contada por quem trabalha nela. Programação, cloud,
            segurança, dados, startups e o que mais estiver a mexer com a área. Puxe uma cadeira.
          </p>
          <div className="fade-up mt-8 flex flex-wrap items-center gap-3">
            <Link href={showcase.length ? '#episodios' : '/episodios'} className="btn group">
              Ver episódios
              <Arrow />
            </Link>
            <Link href="/sugerir-tema" className="btn btn-ghost group">
              Sugerir um tema
            </Link>
          </div>
          {latestEp && (
            <Link
              href={`/episodios/${latestEp.slug}`}
              className="fade-up group mt-8 flex max-w-[34rem] items-center gap-3 bg-raise p-2 pr-4 transition-colors hover:bg-raise-2 focus-visible:outline-3 focus-visible:outline-sun"
            >
              <span className="inline-flex shrink-0 items-center gap-2 bg-flame px-2.5 py-1.5 text-xs font-medium tracking-wider text-ground uppercase">
                <span className="pulse-dot h-2 w-2 rounded-full bg-ground" aria-hidden="true" />
                Novo
              </span>
              <span className="min-w-0 flex-1 truncate">{latestEp.title}</span>
              <Arrow className="shrink-0 text-sun transition-transform group-hover:translate-x-1" />
            </Link>
          )}
        </div>
        <div className="fade-up max-lg:order-first max-lg:mx-auto max-lg:w-[78%] max-lg:max-w-[360px]">
          <HeroRing />
        </div>
      </section>

      <TopicMarquee />

      {/* 2. Episódios: o anel emoldura cada conversa; os cartões escolhem o episódio */}
      {showcase.length > 0 && (
        <section id="episodios" aria-labelledby="h-episodios" className="frame scroll-mt-6 py-12 md:py-16">
          <SectionHead id="h-episodios" eyebrow="Podcast" title="Episódios recentes" tone="sun">
            <Link href="/episodios" className="link">
              Todos os {episodes.totalDocs} episódios
            </Link>
          </SectionHead>
          <div className="reveal" style={{ '--i': 1 } as React.CSSProperties}>
            <EpisodeShowcase episodes={showcase} />
          </div>
        </section>
      )}

      {/* 3. Sobre: não é aula, é conversa */}
      <section aria-labelledby="h-sobre" className="frame py-12 md:py-16">
        <div className="grid gap-3 lg:grid-cols-12">
          <div className="reveal flex flex-col justify-between gap-6 lg:col-span-5 lg:pr-6">
            <div>
              <p className="eyebrow" style={{ '--eyebrow': 'var(--color-teal)' } as React.CSSProperties}>
                Sobre o podcast
              </p>
              <h2 id="h-sobre" className="t-sec mt-3 max-w-[14ch]">
                Não é aula. É conversa.
              </h2>
              <p className="mt-4 max-w-[46ch] text-lg text-ink/90">
                {settings?.about ||
                  'O Angola Digital é um podcast onde a gente conversa sobre tecnologia, inteligência artificial, startups e tudo o que está a mudar a forma como vivemos e trabalhamos.'}
              </p>
            </div>

            <div className="grid grid-cols-[auto_1fr] items-center gap-5 bg-teal p-5 text-ground">
              <AngolaMap className="h-24 w-auto text-deep-teal" />
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
                <div>
                  <dt className="t-small text-ground/80">Episódios</dt>
                  <dd className="text-xl font-medium">{episodes.totalDocs}</dd>
                </div>
                <div>
                  <dt className="t-small text-ground/80">No ar desde</dt>
                  <dd className="text-xl font-medium capitalize">
                    {first
                      ? new Intl.DateTimeFormat('pt-AO', { month: 'short', year: 'numeric', timeZone: 'Africa/Luanda' }).format(
                          new Date(first.publishedAt),
                        )
                      : 'Em breve'}
                  </dd>
                </div>
                <div>
                  <dt className="t-small text-ground/80">Formato</dt>
                  <dd className="text-xl font-medium">Vídeo</dd>
                </div>
                <div>
                  <dt className="t-small text-ground/80">Onde ver</dt>
                  <dd className="text-xl font-medium">
                    <a className="link" href={youtube} target="_blank" rel="noopener noreferrer">
                      YouTube
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <figure className="reveal relative overflow-hidden lg:col-span-7 lg:min-h-[21rem]" style={{ '--i': 1 } as React.CSSProperties}>
            <div className="relative aspect-[16/10] overflow-hidden bg-raise lg:absolute lg:inset-0 lg:aspect-auto">
              {aboutEpisode?.youtubeId && (
                <Image
                  src={youtubeThumb(aboutEpisode.youtubeId, 'max')}
                  unoptimized
                  alt={`Imagem do episódio “${aboutEpisode.title}”`}
                  fill
                  sizes="(min-width:1024px) 58vw, 100vw"
                  className="object-cover"
                />
              )}
            </div>
            {/* em ecrãs pequenos fica por baixo da imagem; a partir de sm sobrepõe o canto */}
            <figcaption className="relative bg-ink p-4 text-[0.95rem] leading-snug text-ground sm:absolute sm:right-0 sm:bottom-0 sm:max-w-[22rem]">
              Trazemos pessoas que estão a fazer coisas na área, ouvimos as histórias delas e tentamos perceber o que
              isso quer dizer para nós, aqui.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* 4. Blog: um artigo em destaque e dois ao lado */}
      {leadPost && (
        <section aria-labelledby="h-blog" className="frame py-12 md:py-16">
          <SectionHead id="h-blog" eyebrow="Blog" title="Do blog" tone="teal">
            <Link href="/blog" className="link">
              Ver todos os artigos
            </Link>
          </SectionHead>

          <div className={`grid gap-3 ${sidePosts.length ? 'lg:grid-cols-[1.35fr_1fr]' : ''}`}>
            <article
              className={`reveal lift group relative flex flex-col overflow-hidden bg-deep-teal sm:flex-row ${CARD_FOCUS}`}
              style={{ '--i': 0 } as React.CSSProperties}
            >
              {leadCover && (
                <div className="relative aspect-[16/9] shrink-0 overflow-hidden sm:aspect-auto sm:w-[42%]">
                  <Image
                    src={mediaUrl(leadCover, 'card') || ''}
                    alt=""
                    fill
                    sizes="(min-width:1024px) 22vw, (min-width:640px) 40vw, 100vw"
                    className="drift object-cover"
                  />
                </div>
              )}
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-5 p-5 md:p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {leadCategory && (
                      <span className={`px-2 py-0.5 text-sm font-medium ${toneFor(leadCategory.slug ?? undefined).tag}`}>
                        {leadCategory.title}
                      </span>
                    )}
                    <span className="t-small opacity-80">{formatDate(leadPost.publishedAt)}</span>
                  </div>
                  <h3 className="mt-3 text-[clamp(1.5rem,1.25rem+0.9vw,2.05rem)] leading-[1.05]">
                    <Link href={`/blog/${leadPost.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none group-hover:underline">
                      {leadPost.title}
                    </Link>
                  </h3>
                  <p className="mt-3 line-clamp-3 max-w-[48ch] opacity-90">{leadPost.excerpt}</p>
                </div>
                <span className="flex items-center gap-2 font-medium text-sun">
                  Ler artigo <Arrow />
                </span>
              </div>
            </article>

            {sidePosts.length > 0 && (
              <div className="grid gap-3">
                {sidePosts.map((p, i) => (
                  <article
                    key={p.id}
                    className={`reveal lift group relative flex flex-col justify-between gap-4 p-5 ${SIDE_TONES[i % 2]} ${CARD_FOCUS}`}
                    style={{ '--i': i + 1 } as React.CSSProperties}
                  >
                    <h3 className="text-[clamp(1.2rem,1.1rem+0.5vw,1.5rem)] leading-[1.1]">
                      <Link href={`/blog/${p.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none group-hover:underline">
                        {p.title}
                      </Link>
                    </h3>
                    <div className="flex items-center justify-between gap-4 t-small">
                      <span className="opacity-80">{formatDate(p.publishedAt)}</span>
                      <span className="flex items-center gap-2 font-medium text-sun" aria-hidden="true">
                        Ler <Arrow />
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 5. Do que falamos: todas as áreas de TI */}
      <section aria-labelledby="h-temas" className="frame py-12 md:py-16">
        <SectionHead id="h-temas" eyebrow="Áreas" title="Do que falamos" tone="ember">
          <p className="max-w-[40ch] text-muted">
            Cada conversa encaixa numa destas áreas, e muitas passam por várias. Escolha uma e veja o que já se disse.
          </p>
        </SectionHead>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {TOPICS.map((t, i) => (
            <li key={t.slug} className="reveal" style={{ '--i': i % 3 } as React.CSSProperties}>
              <Link
                href={`/blog?categoria=${t.slug}`}
                className={`lift group relative flex h-full min-h-[8.75rem] flex-col justify-between gap-5 p-5 ${TOPIC_TONES[i % TOPIC_TONES.length]}`}
              >
                <span aria-hidden="true" className="absolute top-3 right-4 font-display text-3xl leading-none opacity-25">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="max-w-[16ch] pr-10 font-display text-[clamp(1.5rem,1.2rem+0.8vw,1.95rem)] leading-[1]">{t.title}</span>
                <span className="flex items-end justify-between gap-4">
                  <span className="line-clamp-2 max-w-[36ch] text-[0.95rem] leading-snug">{t.text}</span>
                  <Arrow className="h-5 w-5 shrink-0" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 6. Participar: bloco de cor inteiro */}
      <section aria-labelledby="h-participar" className="bg-sun py-12 text-on-sun md:py-16">
        <div className="frame axis-grid gap-8">
          <h2 id="h-participar" className="reveal t-sec max-w-[13ch]">
            A conversa também é sua.
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link
              href="/sugerir-tema"
              className="reveal group flex min-h-[11rem] flex-col justify-between gap-4 bg-ground p-6 text-ink transition-transform duration-200 hover:-translate-y-1.5"
              style={{ '--i': 1 } as React.CSSProperties}
            >
              <span className="font-display text-[1.75rem] leading-none">Sugira um tema</span>
              <span className="max-w-[30ch] text-muted">Há um assunto que devíamos discutir? Diga-nos qual e porquê.</span>
              <span className="flex items-center gap-2 font-medium text-sun">
                Sugerir tema <Arrow />
              </span>
            </Link>
            <Link
              href="/participar"
              className="reveal group flex min-h-[11rem] flex-col justify-between gap-4 bg-ground p-6 text-ink transition-transform duration-200 hover:-translate-y-1.5"
              style={{ '--i': 2 } as React.CSSProperties}
            >
              <span className="font-display text-[1.75rem] leading-none">Seja convidado</span>
              <span className="max-w-[30ch] text-muted">Trabalha em tecnologia e tem uma história para contar? Candidate-se.</span>
              <span className="flex items-center gap-2 font-medium text-sun">
                Candidatar-me <Arrow />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* 7. Parceiros (só aparece quando existirem) */}
      {partners.length > 0 && (
        <section aria-labelledby="h-parceiros" className="frame py-12 md:py-16">
          <SectionHead id="h-parceiros" eyebrow="Apoios" title="Quem nos apoia" tone="volt">
            <Link href="/parceiros" className="link">
              Ver todos os parceiros e apoiadores
            </Link>
          </SectionHead>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-2">
            {partners.slice(0, 9).map((p, i) => {
              const logo = asMedia(p.logo)
              return (
                <li key={p.id} className="reveal flex h-24 items-center justify-center bg-raise p-4" style={{ '--i': i % 4 } as React.CSSProperties}>
                  {logo && (
                    <Image
                      src={mediaUrl(logo, 'card') || ''}
                      alt={p.name}
                      width={logo.width || 240}
                      height={logo.height || 120}
                      className="max-h-12 w-auto object-contain"
                    />
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {/* 8. Fecho invertido */}
      <section aria-labelledby="h-subscrever" className="bg-ink py-12 text-ground md:py-16">
        <div className="frame grid items-end gap-8 lg:grid-cols-[1.5fr_1fr] lg:gap-12">
          <h2 id="h-subscrever" className="reveal font-display text-[clamp(2.5rem,1.4rem+4.6vw,5.5rem)] leading-[0.92] tracking-[-0.03em]">
            Há sempre um <span className="text-flame">episódio</span> para si.
          </h2>
          <div className="flex flex-col items-start gap-5">
            <p className="max-w-[40ch] text-lg">Subscreva o canal e diga-nos nos comentários que tema quer ver a seguir.</p>
            <a href={youtube} target="_blank" rel="noopener noreferrer" className="btn min-h-14 bg-ground text-ink hover:bg-[#2a2a2a] max-md:w-full">
              Subscrever no YouTube
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
