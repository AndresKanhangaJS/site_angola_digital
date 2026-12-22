'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'

import { submitGuestApplication } from '@/lib/actions/forms'
import { EXPERTISE_AREAS } from '@/lib/constants'
import type { FormState } from '@/lib/formSchemas'

import { Consent, Field, Honeypot } from './Field'
import { FocusOnError } from './FocusOnError'
import { Arrow } from '../Arrow'
import { FormStatus, FormSuccess } from './FormStatus'
import { Turnstile } from './Turnstile'

const initial: FormState = { status: 'idle' }

export function GuestForm({ turnstileSiteKey }: { turnstileSiteKey?: string }) {
  const [state, action, pending] = useActionState(submitGuestApplication, initial)
  const e = state.fieldErrors ?? {}
  const v = state.values ?? {}
  const [area, setArea] = useState(v.expertiseArea ?? '')
  const initialLinks = v.links ? v.links.split('\n') : ['']
  const [links, setLinks] = useState<string[]>(initialLinks)

  if (state.status === 'success') {
    return (
      <FormSuccess message={state.message}>
        <Link href="/" className="link font-medium">
          Voltar ao início
        </Link>
      </FormSuccess>
    )
  }

  return (
    <form action={action} className="relative space-y-10" noValidate>
      <FormStatus state={state} />
      <FocusOnError state={state} />
      <Honeypot />

      <fieldset className="space-y-7">
        <legend className="mb-6 p-0">
          <span className="flex items-center gap-3 font-display text-num leading-none">
            <span aria-hidden="true" className="grid h-9 w-9 place-items-center bg-sun text-xl text-on-sun">1</span>
            Quem é
          </span>
        </legend>
        <Field name="fullName" label="Nome completo" required autoComplete="name" maxLength={120} defaultValue={v.fullName} error={e.fullName} />
        <div className="grid gap-7 sm:grid-cols-2">
          <Field name="email" type="email" label="Email" required autoComplete="email" maxLength={254} defaultValue={v.email} error={e.email} />
          <Field name="phone" type="tel" label="Telefone / WhatsApp" autoComplete="tel" maxLength={30} defaultValue={v.phone} error={e.phone} />
        </div>
        <div className="grid gap-7 sm:grid-cols-2">
          <Field name="jobTitle" label="Profissão ou cargo" required autoComplete="organization-title" maxLength={120} defaultValue={v.jobTitle} error={e.jobTitle} />
          <Field name="organization" label="Organização" autoComplete="organization" maxLength={120} defaultValue={v.organization} error={e.organization} />
        </div>
        <Field name="location" label="Cidade e país" maxLength={120} defaultValue={v.location} error={e.location} />
      </fieldset>

      <div aria-hidden="true" className="border-t border-white/10" />

      <fieldset className="space-y-7">
        <legend className="mb-6 p-0">
          <span className="flex items-center gap-3 font-display text-num leading-none">
            <span aria-hidden="true" className="grid h-9 w-9 place-items-center bg-teal text-xl text-ground">2</span>
            O que traz à conversa
          </span>
        </legend>
        <div className="field">
          <label htmlFor="expertiseArea">Área de actuação</label>
          <select
            id="expertiseArea"
            name="expertiseArea"
            required
            value={area}
            onChange={(ev) => setArea(ev.target.value)}
            aria-invalid={e.expertiseArea ? true : undefined}
            aria-describedby={e.expertiseArea ? 'expertiseArea-err' : undefined}
          >
            <option value="" disabled>
              Escolha uma área
            </option>
            {EXPERTISE_AREAS.map((a) => (
              <option key={a.value} value={a.value}>
                {a.label}
              </option>
            ))}
          </select>
          {e.expertiseArea && (
            <p id="expertiseArea-err" className="error">
              {e.expertiseArea}
            </p>
          )}
        </div>
        {area === 'other' && (
          <Field name="expertiseOther" label="Qual área?" required maxLength={120} defaultValue={v.expertiseOther} error={e.expertiseOther} />
        )}
        <Field name="proposedTopic" label="Tema que gostaria de trazer" required maxLength={160} defaultValue={v.proposedTopic} error={e.proposedTopic} />
        <Field
          as="textarea"
          name="pitch"
          label="Sobre o que quer falar"
          required
          maxLength={3000}
          hint="O que aprendeu, que histórias tem, o que o público vai levar desta conversa."
          defaultValue={v.pitch}
          error={e.pitch}
        />
        <Field as="textarea" name="bio" label="Mini-biografia" maxLength={1500} defaultValue={v.bio} error={e.bio} />

        <div className="field">
          <span className="mb-1.5 block font-medium">
            Links <span className="font-normal text-muted">(opcional)</span>
          </span>
          <p className="hint mb-3" id="links-hint">
            LinkedIn, portfólio, artigos ou palestras anteriores. Até 5 links, começados por https://.
          </p>
          <div className="space-y-3">
            {links.map((l, i) => (
              <input
                key={i}
                type="url"
                name="links"
                inputMode="url"
                placeholder="https://"
                aria-label={`Link ${i + 1}`}
                aria-describedby="links-hint"
                defaultValue={l}
                maxLength={300}
              />
            ))}
          </div>
          {links.length < 5 && (
            <button type="button" className="link mt-3 min-h-11" onClick={() => setLinks((x) => [...x, ''])}>
              Adicionar outro link
            </button>
          )}
          {e.links && <p className="error">{e.links}</p>}
        </div>

        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" name="previousExperience" defaultChecked={v.previousExperience === 'on'} className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-sun)]" />
          <span>Já participei noutros podcasts, painéis ou palestras.</span>
        </label>
      </fieldset>

      <div aria-hidden="true" className="border-t border-white/10" />

      <div className="space-y-7">
        <Consent error={e.consent} />
        <Turnstile siteKey={turnstileSiteKey} resetKey={state} />
        <button type="submit" className="btn group w-full sm:w-auto" disabled={pending} aria-disabled={pending}>
          {pending ? 'A enviar' : <>Enviar candidatura <Arrow /></>}
        </button>
      </div>
    </form>
  )
}
