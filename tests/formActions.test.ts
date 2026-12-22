import { beforeEach, describe, expect, it, vi } from 'vitest'

// ---- dobles das dependências do servidor (cabeçalhos, base de dados, Turnstile) ----
let requestHeaders: Record<string, string> = {}
vi.mock('next/headers', () => ({ headers: async () => new Headers(requestHeaders) }))

const payload = {
  create: vi.fn(),
  sendEmail: vi.fn(),
  logger: { error: vi.fn() },
}
vi.mock('@/lib/payload', () => ({ getPayloadClient: async () => payload }))

const verifyTurnstile = vi.fn()
vi.mock('@/lib/turnstile', () => ({ verifyTurnstile: (...a: unknown[]) => verifyTurnstile(...a) }))

import { submitGuestApplication, submitTopicSuggestion } from '@/lib/actions/forms'
import { __resetRateLimit } from '@/lib/rateLimit'

const idle = { status: 'idle' as const }
const form = (fields: Record<string, string | string[]>) => {
  const fd = new FormData()
  for (const [k, v] of Object.entries(fields)) for (const x of Array.isArray(v) ? v : [v]) fd.append(k, x)
  return fd
}

const topic = (extra: Record<string, string> = {}) =>
  form({ topic: 'Fintech em Angola', description: 'Pagamentos móveis e o que muda.', consent: 'on', 'cf-turnstile-response': 'tok', ...extra })
const guest = (extra: Record<string, string | string[]> = {}) =>
  form({
    fullName: 'Pessoa Teste',
    email: 'pessoa@example.com',
    jobTitle: 'Engenheira',
    expertiseArea: 'ai',
    proposedTopic: 'IA no sector público',
    pitch: 'Uma proposta com mais de trinta caracteres, claramente.',
    consent: 'on',
    'cf-turnstile-response': 'tok',
    ...extra,
  })

beforeEach(() => {
  __resetRateLimit()
  requestHeaders = { 'cf-connecting-ip': '203.0.113.5' }
  payload.create.mockReset().mockResolvedValue({})
  payload.sendEmail.mockReset().mockResolvedValue({})
  payload.logger.error.mockReset()
  verifyTurnstile.mockReset().mockResolvedValue(true)
  process.env.NOTIFY_EMAILS = 'equipa@example.com'
})

describe('sugerir tema', () => {
  it('grava a sugestão, avisa a equipa e confirma a quem enviou', async () => {
    const r = await submitTopicSuggestion(idle, topic({ email: 'ana@example.com', name: 'Ana' }))
    expect(r.status).toBe('success')
    expect(payload.create).toHaveBeenCalledOnce()
    const call = payload.create.mock.calls[0]![0]
    expect(call.collection).toBe('topic-suggestions')
    expect(call.overrideAccess).toBe(true) // a criação pública passa só por esta action
    expect(call.data).toMatchObject({ topic: 'Fintech em Angola', status: 'new', email: 'ana@example.com' })
    expect(call.data.consentAt).toBeTruthy()
    expect(call.data).not.toHaveProperty('consent')
    expect(payload.sendEmail).toHaveBeenCalledTimes(2)
  })

  it('devolve os erros por campo e os valores escritos, sem gravar nem gastar o Turnstile', async () => {
    const r = await submitTopicSuggestion(idle, form({ topic: 'x', description: 'curto', email: 'mau', 'cf-turnstile-response': 'tok' }))
    expect(r.status).toBe('error')
    expect(Object.keys(r.fieldErrors!).sort()).toEqual(['consent', 'description', 'email', 'topic'])
    expect(r.values).toMatchObject({ topic: 'x', email: 'mau' })
    expect(r.values).not.toHaveProperty('cf-turnstile-response')
    expect(payload.create).not.toHaveBeenCalled()
    expect(verifyTurnstile).not.toHaveBeenCalled()
  })

  it('o honeypot preenchido finge sucesso mas não grava nada', async () => {
    const r = await submitTopicSuggestion(idle, topic({ contact_hp: 'http://spam' }))
    expect(r.status).toBe('success')
    expect(payload.create).not.toHaveBeenCalled()
    expect(payload.sendEmail).not.toHaveBeenCalled()
  })

  it('sem Turnstile válido não grava e conserva o que a pessoa escreveu', async () => {
    verifyTurnstile.mockResolvedValue(false)
    const r = await submitTopicSuggestion(idle, topic())
    expect(r.status).toBe('error')
    expect(r.message).toMatch(/humano/)
    expect(r.values?.topic).toBe('Fintech em Angola')
    expect(payload.create).not.toHaveBeenCalled()
  })

  it('envia ao Turnstile o token e o IP do visitante', async () => {
    await submitTopicSuggestion(idle, topic())
    expect(verifyTurnstile).toHaveBeenCalledWith('tok', '203.0.113.5')
  })

  it('um erro da base de dados dá mensagem genérica (sem expor detalhes) e fica nos registos', async () => {
    payload.create.mockRejectedValue(new Error('duplicate key value violates unique constraint "segredo"'))
    const r = await submitTopicSuggestion(idle, topic())
    expect(r.status).toBe('error')
    expect(r.message).not.toMatch(/duplicate|segredo/)
    expect(payload.logger.error).toHaveBeenCalled()
    expect(payload.sendEmail).not.toHaveBeenCalled()
  })

  it('uma falha no email não estraga o envio', async () => {
    payload.sendEmail.mockRejectedValue(new Error('SMTP em baixo'))
    const r = await submitTopicSuggestion(idle, topic({ email: 'ana@example.com' }))
    expect(r.status).toBe('success')
    expect(payload.logger.error).toHaveBeenCalled()
  })

  it('escapa o HTML do que a pessoa escreveu no email para a equipa', async () => {
    await submitTopicSuggestion(idle, topic({ topic: '<img src=x onerror=alert(1)>' }))
    const html = payload.sendEmail.mock.calls.map((c) => c[0].html).join('')
    expect(html).not.toContain('<img')
    expect(html).toContain('&lt;img')
  })

  it('só confirma ao remetente se ele deixou email, e só avisa a equipa se houver destinatários', async () => {
    delete process.env.NOTIFY_EMAILS
    await submitTopicSuggestion(idle, topic())
    expect(payload.sendEmail).not.toHaveBeenCalled()
  })

  it('limita a 5 envios gravados por IP e hora', async () => {
    for (let i = 0; i < 5; i++) expect((await submitTopicSuggestion(idle, topic())).status).toBe('success')
    const r = await submitTopicSuggestion(idle, topic())
    expect(r.status).toBe('error')
    expect(r.message).toMatch(/vários envios/)
    expect(payload.create).toHaveBeenCalledTimes(5)
  })

  it('outro IP não é afetado pelo limite do primeiro', async () => {
    for (let i = 0; i < 6; i++) await submitTopicSuggestion(idle, topic())
    requestHeaders = { 'cf-connecting-ip': '203.0.113.6' }
    expect((await submitTopicSuggestion(idle, topic())).status).toBe('success')
  })

  it('o teto global trava mesmo quem muda de IP a cada pedido', async () => {
    let saved = 0
    for (let i = 0; i < 130; i++) {
      requestHeaders = { 'cf-connecting-ip': `198.51.100.${(i % 250) + 1}` }
      const r = await submitTopicSuggestion(idle, topic())
      if (r.status === 'success') saved++
    }
    expect(saved).toBe(100)
  })

  it('limita as tentativas (mesmo com erros de preenchimento) a 20 por hora e IP', async () => {
    for (let i = 0; i < 20; i++) await submitTopicSuggestion(idle, form({ topic: 'x' }))
    const r = await submitTopicSuggestion(idle, topic())
    expect(r.status).toBe('error')
    expect(r.message).toMatch(/vários envios/)
  })
})

describe('candidatura de convidado', () => {
  it('grava a candidatura com os links como lista de objetos', async () => {
    const r = await submitGuestApplication(idle, guest({ links: ['https://exemplo.ao/a', '  ', 'https://exemplo.ao/b'] }))
    expect(r.status).toBe('success')
    const call = payload.create.mock.calls[0]![0]
    expect(call.collection).toBe('guest-applications')
    expect(call.overrideAccess).toBe(true)
    expect(call.data.links).toEqual([{ url: 'https://exemplo.ao/a' }, { url: 'https://exemplo.ao/b' }])
    expect(call.data).toMatchObject({ status: 'new', fullName: 'Pessoa Teste' })
  })

  it('rejeita links que não são http(s) (por exemplo javascript:)', async () => {
    const r = await submitGuestApplication(idle, guest({ links: ['javascript:alert(1)'] }))
    expect(r.status).toBe('error')
    expect(r.fieldErrors).toHaveProperty('links')
    expect(payload.create).not.toHaveBeenCalled()
  })

  it('exige especificar a área quando se escolhe "outra"', async () => {
    const r = await submitGuestApplication(idle, guest({ expertiseArea: 'other' }))
    expect(r.fieldErrors?.expertiseOther).toBeDefined()
    expect(payload.create).not.toHaveBeenCalled()
  })

  it('honeypot e Turnstile funcionam como no outro formulário', async () => {
    expect((await submitGuestApplication(idle, guest({ contact_hp: 'x' }))).status).toBe('success')
    expect(payload.create).not.toHaveBeenCalled()
    verifyTurnstile.mockResolvedValue(false)
    expect((await submitGuestApplication(idle, guest())).status).toBe('error')
    expect(payload.create).not.toHaveBeenCalled()
  })

  it('os limites dos dois formulários são independentes', async () => {
    for (let i = 0; i < 5; i++) await submitTopicSuggestion(idle, topic())
    expect((await submitTopicSuggestion(idle, topic())).status).toBe('error')
    expect((await submitGuestApplication(idle, guest())).status).toBe('success')
  })

  it('erro da base de dados: mensagem genérica', async () => {
    payload.create.mockRejectedValue(new Error('connection refused 10.0.0.5:5432'))
    const r = await submitGuestApplication(idle, guest())
    expect(r.status).toBe('error')
    expect(r.message).not.toMatch(/10\.0\.0\.5/)
  })
})
