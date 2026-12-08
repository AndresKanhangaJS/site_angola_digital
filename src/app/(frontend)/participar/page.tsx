import type { Metadata } from 'next'

import { GuestForm } from '@/components/forms/GuestForm'
import { PageHeader } from '@/components/PageHeader'

export const metadata: Metadata = {
  title: 'Quero participar',
  description: 'Candidate-se a convidado do podcast Angola Digital e traga a sua área de actuação para a conversa.',
}

export default function ApplyPage() {
  return (
    <>
      <PageHeader
        title="Seja convidado"
        intro="Trabalha em tecnologia, inovação ou empreendedorismo e tem uma história para contar? Candidate-se."
      />
      <div className="frame axis-grid gap-12 pb-28 md:pb-40">
        <aside className="lg:pr-10">
          <h2 className="font-sans text-base font-medium">Quem procuramos</h2>
          <p className="mt-4">
            Pessoas que constroem, ensinam ou tomam decisões em tecnologia, seja em programação, redes,
            segurança, dados, produto ou negócio. Experiência em podcasts não é necessária, basta conhecer bem o
            seu tema.
          </p>
          <h2 className="mt-10 font-sans text-base font-medium">Como funciona</h2>
          <ol className="mt-4 list-decimal space-y-3 pl-5">
            <li>Lemos todas as candidaturas.</li>
            <li>Se houver encaixe, marcamos uma conversa curta de preparação.</li>
            <li>Gravamos o episódio e partilhamos consigo antes de publicar.</li>
          </ol>
        </aside>
        <div className="max-w-[44rem]">
          <GuestForm />
        </div>
      </div>
    </>
  )
}
