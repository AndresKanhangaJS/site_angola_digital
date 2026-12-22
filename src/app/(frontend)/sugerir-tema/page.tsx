import type { Metadata } from 'next'
import Link from 'next/link'

import { Arrow } from '@/components/Arrow'
import { Chips, Steps } from '@/components/forms/FormAside'
import { TopicForm } from '@/components/forms/TopicForm'
import { PageHeader } from '@/components/PageHeader'
import { TOPICS } from '@/lib/constants'
import { turnstileSiteKey } from '@/lib/turnstile'

export const metadata: Metadata = {
  title: 'Sugerir um tema',
  description: 'Diga-nos que tema de tecnologia quer ver discutido no próximo episódio do Angola Digital.',
}

export default function SuggestTopicPage() {
  return (
    <>
      <PageHeader compact title="Sugira um tema" intro="Há um assunto que devíamos discutir? Diga-nos qual e porquê. Lemos todas as sugestões." />
      <div className="frame axis-grid gap-12 pb-24 md:pb-36">
        {/* a coluna fica fixa ao descer o formulário, para não ficar vazia */}
        <aside className="max-lg:order-last lg:pr-10">
          <div className="space-y-10 lg:sticky lg:top-8">
            <Steps
              title="O que acontece a seguir"
              items={[
                'A equipa lê a sugestão e junta-a às ideias para próximos episódios.',
                'Se o tema for escolhido, procuramos a pessoa certa para o discutir.',
                'Se deixar o email, avisamos quando o episódio sair.',
              ]}
            />
            <Chips title="Áreas de que já falamos" items={TOPICS.map((t) => t.title)} />
            <p className="text-muted">
              Trabalha na área e prefere vir à conversa?{' '}
              <Link href="/participar" className="group link inline-flex items-center gap-1.5 whitespace-nowrap font-medium text-ink">
                Candidate-se a convidado <Arrow />
              </Link>
            </p>
          </div>
        </aside>
        <div className="max-w-[46rem] border-t-4 border-sun pt-8 sm:pt-10">
          <TopicForm turnstileSiteKey={turnstileSiteKey()} />
        </div>
      </div>
    </>
  )
}
