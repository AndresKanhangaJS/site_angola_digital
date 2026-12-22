import { describe, expect, it } from 'vitest'

import {
  adminsOrSelf,
  editorsOrOwnAuthor,
  hasRole,
  isAdmin,
  isEditorOrAdmin,
  isStaff,
  isSuperAdmin,
  publishedOrStaff,
  superAdminsOrSelf,
} from '@/access'
import { Categories } from '@/collections/Categories'
import { Episodes } from '@/collections/Episodes'
import { Events } from '@/collections/Events'
import { GuestApplications } from '@/collections/GuestApplications'
import { Media } from '@/collections/Media'
import { Partners } from '@/collections/Partners'
import { Posts } from '@/collections/Posts'
import { TeamMembers } from '@/collections/TeamMembers'
import { TopicSuggestions } from '@/collections/TopicSuggestions'
import { Users } from '@/collections/Users'
import { SiteSettings } from '@/globals/SiteSettings'

type Who = 'anónimo' | 'autor' | 'editor' | 'admin' | 'superadmin'
const WHO: Who[] = ['anónimo', 'autor', 'editor', 'admin', 'superadmin']

const user = (who: Who) => {
  const roles = { anónimo: null, autor: ['author'], editor: ['editor'], admin: ['admin'], superadmin: ['superadmin'] }[who]
  return roles ? { id: 7, collection: 'users', roles } : null
}

/** Resultado de uma regra de acesso: tudo, nada, ou só alguns documentos (filtro). */
type Outcome = 'tudo' | 'nada' | 'filtrado'
const run = (access: unknown, who: Who): Outcome => {
  const r = (access as (a: unknown) => unknown)({ req: { user: user(who) } })
  return r === true ? 'tudo' : r === false ? 'nada' : 'filtrado'
}

describe('funções de perfil', () => {
  const ana = (roles: string[]) => ({ id: 1, collection: 'users', roles }) as never

  it('o superadmin tem implicitamente todos os perfis', () => {
    const s = ana(['superadmin'])
    expect(isSuperAdmin(s) && isAdmin(s) && isEditorOrAdmin(s) && isStaff(s)).toBe(true)
    expect(hasRole(s, 'author')).toBe(true)
  })

  it('cada perfil só tem o que lhe cabe', () => {
    expect(isAdmin(ana(['admin']))).toBe(true)
    expect(isAdmin(ana(['editor']))).toBe(false)
    expect(isEditorOrAdmin(ana(['editor']))).toBe(true)
    expect(isEditorOrAdmin(ana(['author']))).toBe(false)
    expect(isStaff(ana(['author']))).toBe(true)
  })

  it('sem sessão ou sem perfis, ninguém passa', () => {
    expect(isStaff(null)).toBe(false)
    expect(isStaff(ana([]))).toBe(false)
    expect(hasRole(undefined as never, 'admin')).toBe(false)
  })
})

describe('regras de acesso reutilizáveis', () => {
  it('o público só vê publicado, a equipa vê tudo', () => {
    expect(run(publishedOrStaff, 'anónimo')).toBe('filtrado')
    expect((publishedOrStaff as never as (a: unknown) => unknown)({ req: { user: null } })).toEqual({ _status: { equals: 'published' } })
    expect(run(publishedOrStaff, 'autor')).toBe('tudo')
  })

  it('o autor só mexe nos seus artigos, filtrando pelo próprio id', () => {
    expect(run(editorsOrOwnAuthor, 'editor')).toBe('tudo')
    expect(run(editorsOrOwnAuthor, 'anónimo')).toBe('nada')
    expect((editorsOrOwnAuthor as never as (a: unknown) => unknown)({ req: { user: user('autor') } })).toEqual({ author: { equals: 7 } })
  })

  it('cada pessoa vê só a própria conta, exceto quem administra', () => {
    expect((adminsOrSelf as never as (a: unknown) => unknown)({ req: { user: user('autor') } })).toEqual({ id: { equals: 7 } })
    expect(run(adminsOrSelf, 'admin')).toBe('tudo')
    expect(run(adminsOrSelf, 'anónimo')).toBe('nada')
  })

  it('o admin NÃO altera contas de outros (só o superadmin)', () => {
    expect(run(superAdminsOrSelf, 'admin')).toBe('filtrado')
    expect(run(superAdminsOrSelf, 'superadmin')).toBe('tudo')
    expect(run(superAdminsOrSelf, 'anónimo')).toBe('nada')
  })
})

/**
 * Matriz completa de permissões por colecção. Se alguém mudar uma regra (ou criar uma colecção sem regras),
 * este teste falha e obriga a decidir de propósito.
 */
type Op = 'read' | 'create' | 'update' | 'delete'
// ordem: anónimo, autor, editor, admin, superadmin
const MATRIX: [string, { access?: Record<string, unknown> }, Record<Op, Outcome[]>][] = [
  [
    'posts',
    Posts,
    {
      read: ['filtrado', 'tudo', 'tudo', 'tudo', 'tudo'],
      create: ['nada', 'tudo', 'tudo', 'tudo', 'tudo'],
      update: ['nada', 'filtrado', 'tudo', 'tudo', 'tudo'],
      delete: ['nada', 'filtrado', 'tudo', 'tudo', 'tudo'],
    },
  ],
  [
    'episodes',
    Episodes,
    {
      read: ['filtrado', 'tudo', 'tudo', 'tudo', 'tudo'],
      create: ['nada', 'nada', 'tudo', 'tudo', 'tudo'],
      update: ['nada', 'nada', 'tudo', 'tudo', 'tudo'],
      delete: ['nada', 'nada', 'tudo', 'tudo', 'tudo'],
    },
  ],
  [
    'events',
    Events,
    {
      read: ['filtrado', 'tudo', 'tudo', 'tudo', 'tudo'],
      create: ['nada', 'nada', 'tudo', 'tudo', 'tudo'],
      update: ['nada', 'nada', 'tudo', 'tudo', 'tudo'],
      delete: ['nada', 'nada', 'tudo', 'tudo', 'tudo'],
    },
  ],
  ...(
    [
      ['categories', Categories],
      ['partners', Partners],
      ['team-members', TeamMembers],
    ] as const
  ).map(
    ([slug, c]) =>
      [
        slug,
        c,
        {
          read: ['tudo', 'tudo', 'tudo', 'tudo', 'tudo'],
          create: ['nada', 'nada', 'tudo', 'tudo', 'tudo'],
          update: ['nada', 'nada', 'tudo', 'tudo', 'tudo'],
          delete: ['nada', 'nada', 'tudo', 'tudo', 'tudo'],
        },
      ] as [string, { access?: Record<string, unknown> }, Record<Op, Outcome[]>],
  ),
  [
    'media',
    Media,
    {
      read: ['tudo', 'tudo', 'tudo', 'tudo', 'tudo'],
      create: ['nada', 'tudo', 'tudo', 'tudo', 'tudo'],
      update: ['nada', 'tudo', 'tudo', 'tudo', 'tudo'],
      delete: ['nada', 'nada', 'tudo', 'tudo', 'tudo'],
    },
  ],
  // Submissões: ninguém cria pela API (só as server actions, com overrideAccess), nem o superadmin.
  ...(
    [
      ['topic-suggestions', TopicSuggestions],
      ['guest-applications', GuestApplications],
    ] as const
  ).map(
    ([slug, c]) =>
      [
        slug,
        c,
        {
          read: ['nada', 'nada', 'tudo', 'tudo', 'tudo'],
          create: ['nada', 'nada', 'nada', 'nada', 'nada'],
          update: ['nada', 'nada', 'tudo', 'tudo', 'tudo'],
          delete: ['nada', 'nada', 'nada', 'tudo', 'tudo'],
        },
      ] as [string, { access?: Record<string, unknown> }, Record<Op, Outcome[]>],
  ),
  [
    'users',
    Users,
    {
      read: ['nada', 'filtrado', 'tudo', 'tudo', 'tudo'],
      create: ['nada', 'nada', 'nada', 'nada', 'tudo'],
      update: ['nada', 'filtrado', 'filtrado', 'filtrado', 'tudo'],
      delete: ['nada', 'nada', 'nada', 'nada', 'tudo'],
    },
  ],
]

describe('permissões por colecção', () => {
  for (const [slug, config, expected] of MATRIX) {
    describe(slug, () => {
      for (const op of ['read', 'create', 'update', 'delete'] as Op[]) {
        it(`${op}: ${expected[op].map((o, i) => `${WHO[i]}=${o}`).join(', ')}`, () => {
          const rule = config.access?.[op]
          expect(rule, `a colecção "${slug}" não define a regra "${op}"`).toBeTypeOf('function')
          expect(WHO.map((w) => run(rule, w))).toEqual(expected[op])
        })
      }
    })
  }

  it('só o painel exige sessão (qualquer utilizador autenticado entra)', () => {
    const admin = Users.access!.admin as (a: unknown) => boolean
    expect(admin({ req: { user: null } })).toBe(false)
    expect(admin({ req: { user: user('autor') } })).toBe(true)
  })

  it('definições do site: público lê, editores alteram', () => {
    const acc = SiteSettings.access as Record<string, unknown>
    expect(WHO.map((w) => run(acc.read, w))).toEqual(['tudo', 'tudo', 'tudo', 'tudo', 'tudo'])
    expect(WHO.map((w) => run(acc.update, w))).toEqual(['nada', 'nada', 'tudo', 'tudo', 'tudo'])
  })

  it('o campo "perfis" só o superadmin consegue atribuir (ninguém se auto-promove)', () => {
    const roles = Users.fields.find((f) => 'name' in f && f.name === 'roles') as { access: Record<string, unknown> }
    for (const op of ['create', 'update']) {
      const rule = roles.access[op] as (a: unknown) => boolean
      expect(WHO.map((w) => rule({ req: { user: user(w) } }))).toEqual([false, false, false, false, true])
    }
  })

  it('o autor não consegue mudar o "autor" de um artigo para outra pessoa', () => {
    const author = Posts.fields.find((f) => 'name' in f && f.name === 'author') as { access?: { update?: (a: unknown) => boolean } }
    expect(author.access?.update).toBeTypeOf('function')
    expect(WHO.map((w) => author.access!.update!({ req: { user: user(w) } }))).toEqual([false, false, true, true, true])
  })
})
