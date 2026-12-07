import type { Metadata } from 'next'

import { TopicForm } from '@/components/forms/TopicForm'
import { PageHeader } from '@/components/PageHeader'

export const metadata: Metadata = {
  title: 'Sugerir um tema',
  description: 'Diga-nos que tema de tecnologia quer ver discutido no próximo episódio do Angola Digital.',
}

export default function SuggestTopicPage() {
  return (
    <>
      <PageHeader title="Sugira um tema" intro="Há um assunto que devíamos discutir? Diga-nos qual e porquê. Lemos todas as sugestões." />
      <div className="frame axis-grid gap-12 pb-28 md:pb-40">
        <aside className="lg:pr-10">
          <h2 className="font-sans text-base font-medium">O que acontece a seguir</h2>
          <ol className="mt-4 list-decimal space-y-3 pl-5">
            <li>A equipa lê a sugestão e junta-a às ideias para próximos episódios.</li>
            <li>Se o tema for escolhido, procuramos a pessoa certa para o discutir.</li>
            <li>Se deixar o email, avisamos quando o episódio sair.</li>
          </ol>
        </aside>
        <div className="max-w-[44rem]">
          <TopicForm />
        </div>
      </div>
    </>
  )
}
