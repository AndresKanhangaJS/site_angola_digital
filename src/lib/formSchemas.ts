import { z } from 'zod'

import { EXPERTISE_AREAS } from './constants'

const trimmed = (max: number) => z.string().trim().max(max, `Máximo de ${max} caracteres.`)
const optionalText = (max: number) =>
  trimmed(max)
    .optional()
    .transform((v) => (v ? v : undefined))

const httpUrl = z
  .string()
  .trim()
  .max(300)
  .refine((v) => {
    try {
      const u = new URL(v)
      return u.protocol === 'https:' || u.protocol === 'http:'
    } catch {
      return false
    }
  }, 'Link inválido (deve começar por https://).')

const consent = z
  .union([z.literal('on'), z.literal('true'), z.boolean()])
  .refine((v) => v === true || v === 'on' || v === 'true', {
    message: 'Precisa de aceitar a política de privacidade.',
  })

export const topicSuggestionSchema = z.object({
  topic: trimmed(160).min(3, 'Indique o tema (mín. 3 caracteres).'),
  description: trimmed(2000).min(10, 'Conte-nos um pouco mais (mín. 10 caracteres).'),
  suggestedGuest: optionalText(200),
  name: optionalText(120),
  email: z
    .string()
    .trim()
    .max(254)
    .optional()
    .transform((v) => (v ? v : undefined))
    .pipe(z.email('Email inválido.').optional()),
  consent,
})
export type TopicSuggestionInput = z.infer<typeof topicSuggestionSchema>

const expertiseValues = EXPERTISE_AREAS.map((a) => a.value) as [string, ...string[]]

export const guestApplicationSchema = z
  .object({
    fullName: trimmed(120).min(3, 'Indique o seu nome completo.'),
    email: z.string().trim().max(254).pipe(z.email('Email inválido.')),
    phone: optionalText(30).refine((v) => !v || /^[+\d\s()-]{6,30}$/.test(v), 'Telefone inválido.'),
    jobTitle: trimmed(120).min(2, 'Indique a sua profissão ou cargo.'),
    organization: optionalText(120),
    location: optionalText(120),
    expertiseArea: z.enum(expertiseValues, { message: 'Escolha uma área.' }),
    expertiseOther: optionalText(120),
    proposedTopic: trimmed(160).min(3, 'Indique o tema que gostaria de trazer.'),
    pitch: trimmed(3000).min(30, 'Descreva a sua proposta (mín. 30 caracteres).'),
    bio: optionalText(1500),
    links: z.array(httpUrl).max(5).default([]),
    previousExperience: z
      .union([z.literal('on'), z.literal('true'), z.boolean()])
      .optional()
      .transform((v) => v === true || v === 'on' || v === 'true'),
    consent,
  })
  .refine((d) => d.expertiseArea !== 'other' || Boolean(d.expertiseOther), {
    path: ['expertiseOther'],
    message: 'Especifique a sua área.',
  })
export type GuestApplicationInput = z.infer<typeof guestApplicationSchema>

/** Estado devolvido pelas server actions aos formulários. */
export type FormState = {
  status: 'idle' | 'success' | 'error'
  message?: string
  fieldErrors?: Record<string, string>
  /** Valores enviados, devolvidos em caso de erro para não obrigar a reescrever tudo. */
  values?: Record<string, string>
}

/** Extrai os valores de texto de um FormData (ignora campos técnicos). */
export function echoValues(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [k, v] of formData.entries()) {
    if (typeof v !== 'string' || k.startsWith('$') || k === 'cf-turnstile-response' || k === 'contact_hp') continue
    out[k] = k in out ? `${out[k]}\n${v}` : v.slice(0, 3000)
  }
  return out
}

export function flattenErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form')
    if (!out[key]) out[key] = issue.message
  }
  return out
}
