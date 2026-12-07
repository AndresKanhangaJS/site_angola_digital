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
      <PageHeader title="A equipa" intro="Quem prepara, grava, edita e conduz cada conversa." />
      {team.length === 0 ? (
        <EmptyState title="Apresentações em breve" text="Estamos a preparar as apresentações da equipa." />
      ) : (
        <div className="frame pb-28 md:pb-40">
          <ul className="grid gap-x-6 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((m, i) => {
              const photo = asMedia(m.photo)
              const links = [
                { label: 'LinkedIn', href: m.socials?.linkedin },
                { label: 'Instagram', href: m.socials?.instagram },
                { label: 'X', href: m.socials?.x },
              ].filter((l): l is { label: string; href: string } => Boolean(l.href))
              return (
                <li key={m.id} className="reveal" style={{ '--i': i % 3 } as React.CSSProperties}>
                  <div className={`relative flex aspect-[4/5] items-end overflow-hidden ${photo ? 'bg-raise' : TONES[i % TONES.length]}`}>
                    {photo ? (
                      <Image src={mediaUrl(photo, 'card') || ''} alt={photo.alt} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover" />
                    ) : (
                      <span aria-hidden="true" className="p-6 font-display text-[7rem] leading-none">
                        {m.name
                          .split(/\s+/)
                          .map((w) => w[0])
                          .slice(0, 2)
                          .join('')}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-5 text-[1.9rem] leading-none">{m.name}</h2>
                  <p className="mt-2 font-medium text-sun">{m.role}</p>
                  {m.bio && <p className="mt-3 max-w-[42ch]">{m.bio}</p>}
                  {links.length > 0 && (
                    <ul className="mt-4 flex gap-5">
                      {links.map((l) => (
                        <li key={l.label}>
                          <a className="link" href={l.href} target="_blank" rel="noopener noreferrer">
                            {l.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      )}
      <section aria-labelledby="h-juntar" className="bg-raise py-20 md:py-28">
        <div className="frame axis-grid gap-8">
          <h2 id="h-juntar" className="t-head max-w-[12ch]">
            Quer vir à conversa?
          </h2>
          <div>
            <p className="max-w-[44ch] text-lg">
              Procuramos pessoas que estão a construir tecnologia em Angola e fora dela. Conte-nos o que faz e
              o que gostaria de discutir.
            </p>
            <Link className="btn mt-8" href="/participar">
              Candidatar-me a convidado
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
