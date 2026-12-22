'use client'

import { useActionState } from 'react'

import { submitTopicSuggestion } from '@/lib/actions/forms'
import type { FormState } from '@/lib/formSchemas'

import { Consent, Field, Honeypot } from './Field'
import { FocusOnError } from './FocusOnError'
import { Arrow } from '../Arrow'
import { FormStatus, FormSuccess } from './FormStatus'
import { Turnstile } from './Turnstile'

const initial: FormState = { status: 'idle' }

export function TopicForm({ turnstileSiteKey }: { turnstileSiteKey?: string }) {
  const [state, action, pending] = useActionState(submitTopicSuggestion, initial)
  const e = state.fieldErrors ?? {}
  const v = state.values ?? {}

  if (state.status === 'success') {
    return (
      <FormSuccess message={state.message}>
        <a href="/sugerir-tema" className="link font-medium">
          Sugerir outro tema
        </a>
      </FormSuccess>
    )
  }

  return (
    <form action={action} className="relative space-y-7" noValidate>
      <FormStatus state={state} />
      <FocusOnError state={state} />
      <Honeypot />
      <Field name="topic" label="Que tema devíamos discutir?" required maxLength={160} defaultValue={v.topic} error={e.topic} />
      <Field
        as="textarea"
        name="description"
        label="Porquê este tema?"
        required
        maxLength={2000}
        hint="O que gostaria de ver discutido, que perguntas fazer, porque importa para Angola."
        defaultValue={v.description}
        error={e.description}
      />
      <Field
        name="suggestedGuest"
        label="Quem devíamos convidar?"
        maxLength={200}
        hint="Nome, cargo ou link de alguém que domina o tema."
        defaultValue={v.suggestedGuest}
        error={e.suggestedGuest}
      />
      <div className="grid gap-7 sm:grid-cols-2">
        <Field name="name" label="O seu nome" autoComplete="name" maxLength={120} defaultValue={v.name} error={e.name} />
        <Field
          name="email"
          type="email"
          label="O seu email"
          autoComplete="email"
          maxLength={254}
          hint="Só para lhe dizermos se o tema for ao ar."
          defaultValue={v.email}
          error={e.email}
        />
      </div>
      <Consent error={e.consent} />
      <Turnstile siteKey={turnstileSiteKey} resetKey={state} />
      <button type="submit" className="btn group w-full sm:w-auto" disabled={pending} aria-disabled={pending}>
        {pending ? 'A enviar' : <>Enviar sugestão <Arrow /></>}
      </button>
    </form>
  )
}
