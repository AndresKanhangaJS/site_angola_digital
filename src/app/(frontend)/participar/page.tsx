import type { Metadata } from 'next'
import Link from 'next/link'

import { Arrow } from '@/components/Arrow'
import { Steps } from '@/components/forms/FormAside'
import { GuestForm } from '@/components/forms/GuestForm'
import { PageHeader } from '@/components/PageHeader'
import { turnstileSiteKey } from '@/lib/turnstile'

export const metadata: Metadata = {
  title: 'Quero participar',
  description: 'Candidate-se a convidado do podcast Angola Digital e traga a sua área de actuação para a conversa.',
}

export default function ApplyPage() {
  return (
    <>
      <PageHeader
        compact
        title="Seja convidado"
        intro="Trabalha em tecnologia, inovação ou empreendedorismo e tem uma história para contar? Candidate-se."
      />
      <div className="frame axis-grid gap-12 pb-24 md:pb-36">
        <aside className="max-lg:order-last lg:pr-10">
          <div className="space-y-10 lg:sticky lg:top-8">
            <div>
              <h2 className="eyebrow font-sans">Quem procuramos</h2>
              <p className="mt-5">
                Pessoas que constroem, ensinam ou tomam decisões em tecnologia, seja em programação, redes, segurança, dados, produto ou
                negócio. Experiência em podcasts não é necessária, basta conhecer bem o seu tema.
              </p>
            </div>
            <Steps
              title="Como funciona"
              items={[
                'Lemos todas as candidaturas.',
                'Se houver encaixe, marcamos uma conversa curta de preparação.',
                'Gravamos o episódio e partilhamos consigo antes de publicar.',
              ]}
            />
            <p className="text-muted">
              Só tem uma ideia de tema?{' '}
              <Link href="/sugerir-tema" className="group link inline-flex items-center gap-1.5 whitespace-nowrap font-medium text-ink">
                Sugira um tema <Arrow />
              </Link>
            </p>
          </div>
        </aside>
        <div className="max-w-[46rem] border-t-4 border-teal pt-8 sm:pt-10">
          <p className="mb-8 text-muted">Os campos sem a indicação «opcional» são obrigatórios.</p>
          <GuestForm turnstileSiteKey={turnstileSiteKey()} />
        </div>
      </div>
    </>
  )
}
