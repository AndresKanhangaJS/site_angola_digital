import type { Metadata } from 'next'

import { PageHeader } from '@/components/PageHeader'
import { getSettings } from '@/lib/queries'
import { readRetentionSettings } from '@/lib/retention'

export const metadata: Metadata = {
  title: 'Política de privacidade',
  description: 'Como o Angola Digital recolhe, usa e protege os seus dados pessoais.',
}

// NOTA: texto-base a rever por um jurista antes do lançamento.
export default async function PrivacyPage() {
  // O prazo de conservação acompanha o que a equipa definiu no painel: o texto nunca promete o que a app não faz.
  const retention = readRetentionSettings(await getSettings().catch(() => null))
  return (
    <>
      <PageHeader title="Privacidade" intro="Como tratamos os dados que nos envia pelos formulários deste site." />
      <div className="frame pb-28 md:pb-40">
        <div className="prose-ad lg:ml-[calc(var(--axis)-var(--margin))]">
          <h2>Que dados recolhemos</h2>
          <p>
            Apenas os que escreve nos formulários de sugestão de temas e de candidatura a convidado: nome, email,
            telefone (opcional), informação profissional e o conteúdo da sua mensagem. Não usamos cookies de
            publicidade nem rastreadores de terceiros.
          </p>
          <h2>Para que os usamos</h2>
          <p>
            Para analisar a sua sugestão ou candidatura e, se for o caso, entrar em contacto consigo. Não vendemos nem
            partilhamos os seus dados com terceiros para fins comerciais.
          </p>
          <h2>Base legal e prazo</h2>
          <p>
            Tratamos os dados com base no seu consentimento, nos termos da Lei n.º 22/11 da Protecção de Dados
            Pessoais de Angola.{' '}
            {retention.enabled
              ? `Sugestões e candidaturas que não forem aproveitadas são eliminadas ao fim de ${retention.months} ${retention.months === 1 ? 'mês' : 'meses'}, depois de a equipa ser avisada. As aprovadas são conservadas enquanto forem necessárias.`
              : 'Conservamos as sugestões e candidaturas até a equipa as eliminar ou até pedir a sua eliminação.'}
          </p>
          <h2>Os seus direitos</h2>
          <p>
            Pode pedir acesso, correcção ou eliminação dos seus dados a qualquer momento, escrevendo para o contacto
            indicado no rodapé do site.
          </p>
          <h2>Segurança</h2>
          <p>
            Os dados são guardados em servidores com acesso restrito à equipa, transmitidos sempre por ligação cifrada
            (HTTPS) e protegidos por controlo de acessos por perfil.
          </p>
        </div>
      </div>
    </>
  )
}
