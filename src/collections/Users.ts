import { APIError, type Access, type CollectionConfig, type PayloadRequest } from 'payload'

import { clientIpFrom } from '../lib/clientIp'
import { rateLimit, resetRateLimit } from '../lib/rateLimit'
import {
  adminsOrSelf,
  isEditorOrAdmin,
  isSuperAdmin,
  ROLES,
  superAdminFieldOnly,
  superAdmins,
  superAdminsOrSelf,
} from '../access'

const editorsOrSelf: Access = (args) => (isEditorOrAdmin(args.req.user) ? true : adminsOrSelf(args))

/** Tentativas de login por IP e janela: tem de ficar abaixo de `maxLoginAttempts` (5) da conta. */
const LOGIN_ATTEMPTS_PER_IP = 4
const LOGIN_WINDOW_MS = 15 * 60 * 1000

const forbidden = (message: string) => new APIError(message, 403, undefined, true)

/** Quantos superadmins existem (opcionalmente sem contar um id). */
async function countSuperAdmins(req: PayloadRequest, exceptId?: number | string) {
  const { totalDocs } = await req.payload.count({
    collection: 'users',
    where: {
      and: [{ roles: { contains: 'superadmin' } }, ...(exceptId !== undefined ? [{ id: { not_equals: exceptId } }] : [])],
    },
    req,
    overrideAccess: true,
  })
  return totalDocs
}

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Utilizador', plural: 'Utilizadores' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'roles'],
    group: 'Administração',
  },
  auth: {
    tokenExpiration: 60 * 60 * 8, // sessão de 8h
    maxLoginAttempts: 5, // bloqueio após 5 tentativas falhadas...
    lockTime: 15 * 60 * 1000, // ...durante 15 minutos
    cookies: {
      sameSite: 'Lax',
      secure: process.env.NODE_ENV === 'production',
    },
  },
  access: {
    // Só o superadmin cria contas. Não existe registo público.
    create: superAdmins,
    // Editores vêem a equipa (para saber quem escreveu cada artigo). Autores só vêem a própria conta.
    read: editorsOrSelf,
    update: superAdminsOrSelf,
    delete: superAdmins,
    admin: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    { name: 'name', label: 'Nome', type: 'text', required: true },
    {
      name: 'roles',
      label: 'Perfis',
      type: 'select',
      hasMany: true,
      required: true,
      defaultValue: ['author'],
      saveToJWT: true,
      options: ROLES.map((r) => ({
        value: r,
        label: { superadmin: 'Super administrador', admin: 'Administrador', editor: 'Editor', author: 'Autor' }[r],
      })),
      // Só o superadmin atribui perfis: ninguém consegue promover-se a si próprio.
      access: { create: superAdminFieldOnly, update: superAdminFieldOnly },
    },
  ],
  hooks: {
    // A conta bloqueia após 5 tentativas falhadas. Sem um limite por IP, qualquer pessoa que soubesse o email do
    // superadmin conseguia mantê-lo bloqueado. Com 4 tentativas por IP e janela, um único IP nunca chega às 5.
    // Contra ataques de muitos IPs, a defesa é o Cloudflare (regra de limite em /api/users/login + Access em /admin).
    beforeOperation: [
      ({ args, operation, req }) => {
        if (operation === 'login') {
          const ip = clientIpFrom((name) => req.headers.get(name))
          if (!rateLimit(`login:${ip}`, LOGIN_ATTEMPTS_PER_IP, LOGIN_WINDOW_MS).ok) {
            throw new APIError('Demasiadas tentativas de entrada. Tente novamente dentro de 15 minutos.', 429, undefined, true)
          }
        }
        return args
      },
    ],
    afterLogin: [
      ({ req }) => {
        resetRateLimit(`login:${clientIpFrom((name) => req.headers.get(name))}`)
      },
    ],
    beforeValidate: [
      // Fecha o ecrã público "criar o primeiro utilizador": sem sessão de superadmin, só o script
      // `pnpm create-superadmin` (que passa context.bootstrap) consegue criar contas.
      ({ req, operation, data, context }) => {
        if (operation === 'create' && !context?.bootstrap && !isSuperAdmin(req.user)) {
          throw forbidden('A criação de contas está desactivada. Peça ao super administrador.')
        }
        return data
      },
    ],
    beforeChange: [
      // Nunca deixar o sistema sem superadmin: ninguém retira o perfil ao último.
      async ({ req, operation, data, originalDoc }) => {
        if (operation === 'update' && originalDoc?.roles?.includes('superadmin') && data.roles && !data.roles.includes('superadmin')) {
          if ((await countSuperAdmins(req, originalDoc.id)) === 0) {
            throw forbidden('Tem de existir pelo menos um super administrador.')
          }
        }
        return data
      },
    ],
    beforeDelete: [
      async ({ req, id }) => {
        if (req.user && String(req.user.id) === String(id)) {
          throw forbidden('Não pode eliminar a sua própria conta.')
        }
        const target = await req.payload.findByID({ collection: 'users', id, depth: 0, req, overrideAccess: true })
        if (target.roles?.includes('superadmin') && (await countSuperAdmins(req, id)) === 0) {
          throw forbidden('Tem de existir pelo menos um super administrador.')
        }
      },
    ],
  },
}
