import type { Metadata } from 'next'
import Link from 'next/link'

import { PageHeader } from '@/components/PageHeader'
import { getSettings } from '@/lib/queries'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Sobre',
  description: 'Quem somos e porque fazemos o Angola Digital, um podcast de conversas sobre tecnologia.',
}

export default async function AboutPage() {
  const settings = await getSettings()
  return (
    <>
      <PageHeader title="Sobre nós" intro={settings?.tagline || 'A gente conversa sobre tecnologia sem complicar.'} />
      <div className="frame pb-28 md:pb-40">
        <div className="prose-ad text-lg lg:ml-[calc(var(--axis)-var(--margin))]">
          <p className="t-lead">
            O Angola Digital é um podcast onde a gente conversa sobre tecnologia, inteligência artificial, startups e
            tudo o que está a mudar a forma como vivemos e trabalhamos.
          </p>
          <p>
            Não é aula e não é palestra. É conversa. Trazemos pessoas que estão a fazer coisas na área, ouvimos as
            histórias delas e tentamos perceber o que isso quer dizer para nós, aqui.
          </p>
          <p>Se gosta de tecnologia, ou só tem curiosidade, fique à vontade. Há sempre um episódio para si.</p>
        </div>
        <div className="mt-12 flex flex-wrap gap-3 lg:ml-[calc(var(--axis)-var(--margin))]">
          <Link href="/episodios" className="btn">
            Ver episódios
          </Link>
          <Link href="/sugerir-tema" className="btn btn-ghost">
            Sugerir um tema
          </Link>
        </div>
      </div>
    </>
  )
}
