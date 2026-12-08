import type { CollectionConfig } from 'payload'

import { anyone, editors } from '../access'
import { revalidateTagAfterChange, revalidateTagAfterDelete } from '../hooks/revalidate'


export const TeamMembers: CollectionConfig = {
  slug: 'team-members',
  labels: { singular: 'Membro da equipa', plural: 'Equipa' },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'role', 'order', 'active'], group: 'Pessoas' },
  defaultSort: 'order',
  access: { read: anyone, create: editors, update: editors, delete: editors },
  fields: [
    { name: 'name', label: 'Nome', type: 'text', required: true },
    { name: 'role', label: 'Função', type: 'text', required: true },
    { name: 'photo', label: 'Fotografia', type: 'upload', relationTo: 'media' },
    { name: 'bio', label: 'Biografia curta', type: 'textarea', maxLength: 500 },
    {
      name: 'socials',
      label: 'Redes sociais',
      type: 'group',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'linkedin', type: 'text', label: 'LinkedIn' },
            { name: 'instagram', type: 'text', label: 'Instagram' },
            { name: 'x', type: 'text', label: 'X (Twitter)' },
          ],
        },
      ],
    },
    {
      name: 'order',
      label: 'Ordem',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar', description: 'Os números mais baixos aparecem primeiro.' },
    },
    { name: 'active', label: 'Visível no site', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
  ],
  hooks: {
    afterChange: [revalidateTagAfterChange('team')],
    afterDelete: [revalidateTagAfterDelete('team')],
  },
}
