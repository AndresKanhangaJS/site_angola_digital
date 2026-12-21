import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { EmptyState } from '@/components/EmptyState'
import { PageHeader } from '@/components/PageHeader'
import { asMedia, mediaUrl } from '@/lib/media'
import { getTeam } from '@/lib/queries'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Equipa',
  description: 'As pessoas por trás do podcast Angola Digital.',
}

const TONES = ['bg-sun text-on-sun', 'bg-teal text-ground', 'bg-ember text-ground', 'bg-volt text-ink'] as const

export default async function TeamPage() {
  const team = await getTeam()
  return (
    <>
      <PageHeader compact title="A equipa" intro="Quem prepara, grava, edita e conduz cada conversa." />
      {team.length === 0 ? (
        <EmptyState title="Apresentações em breve" text="Estamos a preparar as apresentações da equipa." />
      ) : (
        <div className="frame pb-10 md:pb-12">
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,13.5rem),1fr))] gap-3">
            {team.map((m, i) => {
              const photo = asMedia(m.photo)
              const links = [
                { label: 'LinkedIn', href: m.socials?.linkedin },
                { label: 'Instagram', href: m.socials?.instagram },
                { label: 'X', href: m.socials?.x },
              ].filter((l): l is { label: string; href: string } => Boolean(l.href))
              return (
                <li key={m.id} className="reveal" style={{ '--i': i % 4 } as React.CSSProperties}>
                  <article className="flex h-full flex-col bg-raise">
                    {/* retrato 5:4; sem fotografia, as iniciais num bloco de cor da marca */}
                    <div className={`relative flex aspect-[5/4] items-end overflow-hidden ${photo ? 'bg-raise-2' : TONES[i % TONES.length]}`}>
                      {photo ? (
                        <Image
                          src={mediaUrl(photo, 'card') || ''}
                          alt={photo.alt}
                          fill
                          sizes="(min-width:1280px) 25vw, (min-width:768px) 33vw, (min-width:640px) 50vw, 100vw"
                          className="object-cover"
                        />
                      ) : (
                        <span aria-hidden="true" className="p-4 font-display text-[4.5rem] leading-none">
                          {m.name
                            .split(/\s+/)
                            .map((w) => w[0])
                            .slice(0, 2)
                            .join('')}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <h2 className="text-[1.5rem] leading-none">{m.name}</h2>
                      <p className="mt-1.5 text-[0.95rem] font-medium text-sun">{m.role}</p>
                      {m.bio && <p className="mt-2.5 line-clamp-4 text-[0.95rem] leading-snug text-muted">{m.bio}</p>}
                      {links.length > 0 && (
                        <ul className="mt-auto flex gap-4 pt-3 t-small">
                          {links.map((l) => (
                            <li key={l.label}>
                              <a className="link" href={l.href} target="_blank" rel="noopener noreferrer">
                                {l.label}
                              </a>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </article>
                </li>
              )
            })}
          </ul>
        </div>
      )}
      <section aria-labelledby="h-juntar" className="bg-raise py-10 md:py-12">
        <div className="frame axis-grid gap-6 lg:items-center">
          <h2 id="h-juntar" className="t-sec max-w-[14ch]">
            Quer vir à conversa?
          </h2>
          <div className="flex flex-col items-start gap-5 md:flex-row md:items-center md:justify-between md:gap-10">
            <p className="max-w-[48ch] text-lg">
              Procuramos pessoas que estão a construir tecnologia em Angola e fora dela. Conte-nos o que faz e o que
              gostaria de discutir.
            </p>
            <Link className="btn shrink-0" href="/participar">
              Candidatar-me a convidado
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
