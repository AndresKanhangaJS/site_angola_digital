import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  addMonths,
  ELIGIBLE_STATUSES,
  MAX_DELETIONS_PER_RUN,
  readRetentionSettings,
  resetWarningWhenHoldRemoved,
  retentionInfo,
  runRetention,
} from '@/lib/retention'

const NOW = new Date('2026-12-22T10:00:00.000Z')
const DAY = 24 * 60 * 60 * 1000

describe('definições de retenção', () => {
  it('por omissão está desligada, a 12 meses e com 30 dias de aviso', () => {
    expect(readRetentionSettings(null)).toEqual({ enabled: false, months: 12, warnDays: 30 })
    expect(readRetentionSettings({})).toEqual({ enabled: false, months: 12, warnDays: 30 })
  })

  it('só liga com enabled === true (valores truthy não bastam)', () => {
    expect(readRetentionSettings({ retention: { enabled: 'true' } }).enabled).toBe(false)
    expect(readRetentionSettings({ retention: { enabled: true } }).enabled).toBe(true)
  })

  it('limita meses e dias a valores sensatos e ignora lixo', () => {
    expect(readRetentionSettings({ retention: { months: 0, warnDays: 0 } })).toMatchObject({ months: 1, warnDays: 1 })
    expect(readRetentionSettings({ retention: { months: 999, warnDays: 999 } })).toMatchObject({ months: 60, warnDays: 180 })
    expect(readRetentionSettings({ retention: { months: 'abc', warnDays: null } })).toMatchObject({ months: 12, warnDays: 30 })
  })
})

describe('texto mostrado no painel', () => {
  const on = { enabled: true, months: 12, warnDays: 30 }
  const doc = { createdAt: '2026-06-01T00:00:00.000Z', status: 'new' }

  it('explica cada situação', () => {
    expect(retentionInfo(doc, { ...on, enabled: false }, NOW)).toMatch(/desligada/)
    expect(retentionInfo({ ...doc, status: 'approved' }, on, NOW)).toMatch(/Aprovada/)
    expect(retentionInfo({ ...doc, retentionHold: true }, on, NOW)).toMatch(/Manter|manter/)
    expect(retentionInfo(doc, on, NOW)).toMatch(/01\/06\/2027/)
    expect(retentionInfo({ ...doc, createdAt: '2025-01-01T00:00:00.000Z' }, on, NOW)).toMatch(/passou o prazo/)
    expect(retentionInfo({ ...doc, retentionWarnedAt: '2026-12-01T00:00:00.000Z' }, on, NOW)).toMatch(/já foi avisada/)
  })
})

describe('retirar o "Manter"', () => {
  it('limpa o aviso anterior para a equipa voltar a ser avisada', () => {
    expect(resetWarningWhenHoldRemoved({ retentionHold: false }, { retentionHold: true, retentionWarnedAt: 'x' })).toEqual({
      retentionHold: false,
      retentionWarnedAt: null,
    })
  })
  it('não mexe em mais nada', () => {
    const d = { status: 'new' }
    expect(resetWarningWhenHoldRemoved(d, { retentionHold: false })).toBe(d)
    expect(resetWarningWhenHoldRemoved({ retentionHold: true }, { retentionHold: false })).toEqual({ retentionHold: true })
  })
})

/** "Payload" falso: devolve o que se lhe der para avisos e para apagar, conforme a pergunta. */
function fake(opts: { settings?: object; toWarn?: Record<string, object[]>; due?: Record<string, object[]> } = {}) {
  const calls = { find: [] as { collection: string; where: unknown; limit?: number }[], update: [] as unknown[], delete: [] as unknown[] }
  const payload = {
    findGlobal: vi.fn(async () => ({ retention: { enabled: true, months: 12, warnDays: 30 }, ...opts.settings })),
    find: vi.fn(async (a: { collection: string; where: unknown; limit?: number }) => {
      calls.find.push(a)
      const isWarn = JSON.stringify(a.where).includes('"retentionWarnedAt":{"exists":false}')
      const docs = (isWarn ? opts.toWarn : opts.due)?.[a.collection] ?? []
      return { docs: docs.slice(0, a.limit ?? docs.length) }
    }),
    update: vi.fn(async (a: unknown) => (calls.update.push(a), {})),
    delete: vi.fn(async (a: unknown) => (calls.delete.push(a), {})),
    sendEmail: vi.fn(async () => ({})),
    logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn() },
  }
  return { payload: payload as never, p: payload, calls }
}

beforeEach(() => {
  process.env.NOTIFY_EMAILS = 'equipa@example.com'
  process.env.SITE_URL = 'https://angoladigital.example'
})
afterEach(() => {
  delete process.env.NOTIFY_EMAILS
})

describe('runRetention', () => {
  it('desligada: não consulta, não avisa e não apaga nada', async () => {
    const f = fake({ settings: { retention: { enabled: false } } })
    expect(await runRetention(f.payload, NOW)).toEqual({ skipped: 'desligada', warned: 0, deleted: 0 })
    expect(f.p.find).not.toHaveBeenCalled()
    expect(f.p.sendEmail).not.toHaveBeenCalled()
    expect(f.p.delete).not.toHaveBeenCalled()
  })

  it('primeiro AVISA por email e marca os registos; ainda não apaga', async () => {
    const f = fake({ toWarn: { 'topic-suggestions': [{ id: 1, topic: 'Fintech', createdAt: '2025-12-01T00:00:00.000Z' }] } })
    const r = await runRetention(f.payload, NOW)
    expect(r).toEqual({ warned: 1, deleted: 0 })
    expect(f.p.sendEmail).toHaveBeenCalledOnce()
    expect(f.p.update).toHaveBeenCalledWith(
      expect.objectContaining({ collection: 'topic-suggestions', where: { id: { in: [1] } }, data: { retentionWarnedAt: NOW.toISOString() } }),
    )
    expect(f.p.delete).not.toHaveBeenCalled()
  })

  it('o email escapa o conteúdo e diz quantos dias faltam', async () => {
    const f = fake({ toWarn: { 'guest-applications': [{ id: 3, fullName: '<script>alert(1)</script>', createdAt: '2025-11-01T00:00:00.000Z' }] } })
    await runRetention(f.payload, NOW)
    const mail = (f.p.sendEmail.mock.calls[0] as unknown as [{ html: string; subject: string; to: string[] }])[0]
    expect(mail.to).toEqual(['equipa@example.com'])
    expect(mail.html).not.toContain('<script>')
    expect(mail.html).toContain('&lt;script&gt;')
    expect(mail.subject).toMatch(/30 dias/)
  })

  it('se o email falhar, não marca como avisado e não apaga (volta a tentar amanhã)', async () => {
    const f = fake({
      toWarn: { 'topic-suggestions': [{ id: 1, topic: 'X', createdAt: '2025-01-01T00:00:00.000Z' }] },
      due: { 'topic-suggestions': [{ id: 9 }] },
    })
    f.p.sendEmail.mockRejectedValue(new Error('SMTP em baixo'))
    const r = await runRetention(f.payload, NOW)
    expect(r.emailFailed).toBe(true)
    expect(r.warned).toBe(0)
    expect(f.p.update).not.toHaveBeenCalled()
    expect(f.p.logger.error).toHaveBeenCalled()
  })

  it('sem destinatários configurados, o aviso fica no painel e o registo é marcado na mesma', async () => {
    delete process.env.NOTIFY_EMAILS
    const f = fake({ toWarn: { 'topic-suggestions': [{ id: 1, topic: 'X', createdAt: '2025-01-01T00:00:00.000Z' }] } })
    const r = await runRetention(f.payload, NOW)
    expect(r.warned).toBe(1)
    expect(f.p.sendEmail).not.toHaveBeenCalled()
    expect(f.p.logger.warn).toHaveBeenCalled()
  })

  it('apaga só o que já foi avisado há pelo menos warnDays e passou o prazo', async () => {
    const f = fake({ due: { 'topic-suggestions': [{ id: 4 }, { id: 5 }], 'guest-applications': [{ id: 6 }] } })
    const r = await runRetention(f.payload, NOW)
    expect(r.deleted).toBe(3)
    const query = f.calls.find.find((c) => JSON.stringify(c.where).includes('"retentionWarnedAt":{"less_than"'))!
    const w = JSON.stringify(query.where)
    expect(w).toContain(addMonths(NOW, -12).toISOString()) // prazo: 12 meses
    expect(w).toContain(new Date(NOW.getTime() - 30 * DAY).toISOString()) // avisado há 30 dias
    expect(f.p.delete).toHaveBeenCalledWith(expect.objectContaining({ collection: 'topic-suggestions', where: { id: { in: [4, 5] } }, overrideAccess: true }))
    expect(f.p.delete).toHaveBeenCalledWith(expect.objectContaining({ collection: 'guest-applications', where: { id: { in: [6] } } }))
  })

  it('só considera estados por aproveitar e nunca os marcados "Manter"', async () => {
    const f = fake()
    await runRetention(f.payload, NOW)
    expect(ELIGIBLE_STATUSES).not.toContain('approved')
    for (const c of f.calls.find) {
      const w = JSON.stringify(c.where)
      expect(w).toContain('"status":{"in":["new","reviewing","rejected","archived"]}')
      expect(w).toContain('"retentionHold":{"equals":false}')
      expect(w).toContain('"retentionHold":{"exists":false}')
    }
  })

  it('a janela de aviso abre warnDays dias antes do prazo', async () => {
    const f = fake()
    await runRetention(f.payload, NOW)
    const warn = f.calls.find.find((c) => JSON.stringify(c.where).includes('"retentionWarnedAt":{"exists":false}'))!
    expect(JSON.stringify(warn.where)).toContain(new Date(addMonths(NOW, -12).getTime() + 30 * DAY).toISOString())
  })

  it(`nunca apaga mais de ${MAX_DELETIONS_PER_RUN} por corrida, mesmo com muitos vencidos`, async () => {
    const many = (n: number, from: number) => Array.from({ length: n }, (_, i) => ({ id: from + i }))
    const f = fake({ due: { 'topic-suggestions': many(150, 0), 'guest-applications': many(50, 1000) } })
    const r = await runRetention(f.payload, NOW)
    expect(r.deleted).toBe(MAX_DELETIONS_PER_RUN)
    expect(f.calls.delete).toHaveLength(1) // as candidaturas ficam para outro dia
  })
})
