import { beforeEach, describe, expect, it, vi } from 'vitest'

import { Users } from '@/collections/Users'
import { __resetRateLimit } from '@/lib/rateLimit'

type Hook = (args: Record<string, unknown>) => unknown
const hooks = Users.hooks as Record<string, Hook[]>
const hook = (name: string) => hooks[name]![0]!

const superadmin = { id: 1, collection: 'users', roles: ['superadmin'] }
const admin = { id: 2, collection: 'users', roles: ['admin'] }

/** Pedido falso com um "payload" que responde às contagens e leituras que os hooks fazem. */
const req = (opts: { user?: unknown; others?: number; target?: unknown; headers?: Record<string, string> } = {}) => ({
  user: opts.user ?? null,
  headers: new Headers(opts.headers),
  payload: {
    count: vi.fn(async () => ({ totalDocs: opts.others ?? 0 })),
    findByID: vi.fn(async () => opts.target),
  },
})

describe('criação de contas', () => {
  const create = (r: ReturnType<typeof req>, context: Record<string, unknown> = {}) =>
    hook('beforeValidate')({ req: r, operation: 'create', data: { name: 'X' }, context })

  it('recusa criar contas sem sessão (não há registo público)', () => {
    expect(() => create(req())).toThrow(/desactivada/)
  })

  it('recusa criar contas a um admin: só o superadmin cria', () => {
    expect(() => create(req({ user: admin }))).toThrow(/desactivada/)
  })

  it('permite ao superadmin', () => {
    expect(create(req({ user: superadmin }))).toEqual({ name: 'X' })
  })

  it('permite o script de arranque (create-superadmin) sem sessão', () => {
    expect(create(req(), { bootstrap: true })).toEqual({ name: 'X' })
  })

  it('não interfere com atualizações', () => {
    expect(hook('beforeValidate')({ req: req(), operation: 'update', data: { name: 'Y' }, context: {} })).toEqual({ name: 'Y' })
  })
})

describe('o último superadmin é protegido', () => {
  const change = (r: ReturnType<typeof req>, roles: string[]) =>
    hook('beforeChange')({ req: r, operation: 'update', data: { roles }, originalDoc: { id: 1, roles: ['superadmin'] } })

  it('não deixa retirar o perfil ao último superadmin', async () => {
    await expect(change(req({ user: superadmin, others: 0 }), ['admin'])).rejects.toThrow(/pelo menos um super administrador/)
  })

  it('deixa retirar o perfil se houver outro superadmin', async () => {
    await expect(change(req({ user: superadmin, others: 1 }), ['admin'])).resolves.toEqual({ roles: ['admin'] })
  })

  it('não conta o próprio utilizador ao verificar os outros', async () => {
    const r = req({ user: superadmin, others: 1 })
    await change(r, ['editor'])
    expect(r.payload.count).toHaveBeenCalledWith(
      expect.objectContaining({ where: { and: [{ roles: { contains: 'superadmin' } }, { id: { not_equals: 1 } }] } }),
    )
  })

  it('não bloqueia quem mantém o perfil de superadmin', async () => {
    await expect(change(req({ user: superadmin, others: 0 }), ['superadmin', 'admin'])).resolves.toBeDefined()
  })
})

describe('eliminar contas', () => {
  const del = (r: ReturnType<typeof req>, id: number) => hook('beforeDelete')({ req: r, id })

  it('ninguém elimina a própria conta', async () => {
    await expect(del(req({ user: superadmin }), 1)).rejects.toThrow(/própria conta/)
  })

  it('não elimina o último superadmin', async () => {
    const r = req({ user: { ...superadmin, id: 9 }, others: 0, target: { id: 1, roles: ['superadmin'] } })
    await expect(del(r, 1)).rejects.toThrow(/pelo menos um super administrador/)
  })

  it('elimina um superadmin se houver outro', async () => {
    const r = req({ user: { ...superadmin, id: 9 }, others: 1, target: { id: 1, roles: ['superadmin'] } })
    await expect(del(r, 1)).resolves.toBeUndefined()
  })

  it('elimina contas normais sem contar superadmins', async () => {
    const r = req({ user: superadmin, target: { id: 5, roles: ['author'] } })
    await expect(del(r, 5)).resolves.toBeUndefined()
    expect(r.payload.count).not.toHaveBeenCalled()
  })
})

describe('limite de tentativas de login por IP', () => {
  beforeEach(() => __resetRateLimit())
  const login = (ip: string) => hook('beforeOperation')({ args: { ok: true }, operation: 'login', req: req({ headers: { 'cf-connecting-ip': ip } }) })

  it('deixa 4 tentativas e à 5.ª responde 429 (antes de a conta bloquear)', () => {
    for (let i = 0; i < 4; i++) expect(login('203.0.113.9')).toEqual({ ok: true })
    try {
      login('203.0.113.9')
      expect.unreachable('devia ter lançado')
    } catch (e) {
      expect((e as { status: number }).status).toBe(429)
    }
  })

  it('outro IP não é afetado', () => {
    for (let i = 0; i < 5; i++) try { login('203.0.113.9') } catch { /* esperado */ }
    expect(login('203.0.113.10')).toEqual({ ok: true })
  })

  it('só atua no login', () => {
    for (let i = 0; i < 10; i++) {
      expect(hook('beforeOperation')({ args: 1, operation: 'read', req: req({ headers: { 'cf-connecting-ip': '203.0.113.9' } }) })).toBe(1)
    }
  })

  it('um login com sucesso repõe o contador', () => {
    for (let i = 0; i < 3; i++) login('203.0.113.9')
    hook('afterLogin')({ req: req({ headers: { 'cf-connecting-ip': '203.0.113.9' } }) })
    for (let i = 0; i < 4; i++) expect(login('203.0.113.9')).toEqual({ ok: true })
  })

  it('o limite por IP é inferior ao bloqueio da conta', () => {
    expect(Users.auth).toMatchObject({ maxLoginAttempts: 5 })
  })
})
