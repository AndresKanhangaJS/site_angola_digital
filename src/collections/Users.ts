import type { Access, CollectionConfig } from 'payload'

import { adminFieldOnly, admins, adminsOrSelf, isAdmin, isEditorOrAdmin, ROLES } from '../access'

const editorsOrSelf: Access = (args) => (isEditorOrAdmin(args.req.user) ? true : adminsOrSelf(args))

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
    // Só administradores criam contas. Não existe registo público.
    create: admins,
    // Editores vêem a equipa (para saber quem escreveu cada artigo). Autores só vêem a própria conta.
    read: editorsOrSelf,
    update: adminsOrSelf,
    delete: admins,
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
        label: { admin: 'Administrador', editor: 'Editor', author: 'Autor' }[r],
      })),
      // Ninguém consegue promover-se a si próprio.
      access: { create: adminFieldOnly, update: adminFieldOnly },
    },
  ],
  hooks: {
    beforeChange: [
      // O primeiro utilizador criado (ecrã "create first user") torna-se administrador.
      async ({ req, operation, data }) => {
        if (operation !== 'create' || isAdmin(req.user)) return data
        const { totalDocs } = await req.payload.count({ collection: 'users', req })
        if (totalDocs === 0) data.roles = ['admin']
        return data
      },
    ],
  },
}
