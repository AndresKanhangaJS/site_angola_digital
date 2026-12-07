import { describe, expect, it } from 'vitest'

import { echoValues, flattenErrors, guestApplicationSchema, topicSuggestionSchema } from '@/lib/formSchemas'

describe('topicSuggestionSchema', () => {
  it('aceita uma sugestão mínima com consentimento', () => {
    const r = topicSuggestionSchema.safeParse({ topic: 'Fintech', description: 'Pagamentos móveis em Angola', consent: 'on' })
    expect(r.success).toBe(true)
    if (r.success) expect(r.data.email).toBeUndefined()
  })

  it('rejeita sem consentimento e com email inválido', () => {
    const r = topicSuggestionSchema.safeParse({ topic: 'Fintech', description: 'Pagamentos móveis', email: 'nao-e-email' })
    expect(r.success).toBe(false)
    if (!r.success) {
      const e = flattenErrors(r.error)
      expect(e.consent).toBeDefined()
      expect(e.email).toBe('Email inválido.')
    }
  })

  it('limita o tamanho dos campos', () => {
    const r = topicSuggestionSchema.safeParse({ topic: 'x'.repeat(161), description: 'descrição longa o suficiente', consent: 'on' })
    expect(r.success).toBe(false)
  })
})

describe('guestApplicationSchema', () => {
  const base = {
    fullName: 'Pessoa Teste',
    email: 'p@example.com',
    jobTitle: 'Engenheira',
    expertiseArea: 'ai',
    proposedTopic: 'IA no sector público',
    pitch: 'Uma proposta com mais de trinta caracteres, claramente.',
    consent: 'on',
  }

  it('aceita uma candidatura válida', () => {
    expect(guestApplicationSchema.safeParse(base).success).toBe(true)
  })

  it('exige especificar a área quando é "outra"', () => {
    const r = guestApplicationSchema.safeParse({ ...base, expertiseArea: 'other' })
    expect(r.success).toBe(false)
    if (!r.success) expect(flattenErrors(r.error).expertiseOther).toBeDefined()
  })

  it('rejeita links que não são http(s) (ex.: javascript:)', () => {
    const r = guestApplicationSchema.safeParse({ ...base, links: ['javascript:alert(1)'] })
    expect(r.success).toBe(false)
  })

  it('rejeita áreas fora da lista', () => {
    expect(guestApplicationSchema.safeParse({ ...base, expertiseArea: 'hacking' }).success).toBe(false)
  })
})

describe('echoValues', () => {
  it('não devolve campos técnicos (token, honeypot, ids de action)', () => {
    const fd = new FormData()
    fd.set('topic', 'Olá')
    fd.set('cf-turnstile-response', 'token')
    fd.set('contact_hp', 'x')
    fd.set('$ACTION_ID_abc', '')
    expect(echoValues(fd)).toEqual({ topic: 'Olá' })
  })
})
