import type { CollectionConfig } from 'payload'

import { anyone, editors } from '../access'
import { PARTNER_TIERS } from '../lib/constants'
import { revalidateTagAfterChange, revalidateTagAfterDelete } from '../hooks/revalidate'


export const Partners: CollectionConfig = {
  slug: 'partners',
  labels: { singular: 'Parceiro / Apoiador', plural: 'Parceiros e Apoiadores' },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'tier', 'order', 'active'], group: 'Pessoas' },
  defaultSort: 'order',
  access: { read: anyone, create: editors, update: editors, delete: editors },
  fields: [
    { name: 'name', label: 'Nome', type: 'text', required: true },
    {
      name: 'tier',
      label: 'Tipo',
      type: 'select',
      required: true,
      defaultValue: 'partner',
      options: PARTNER_TIERS.map((t) => ({ value: t.value, label: t.label })),
    },
    { name: 'logo', label: 'Logótipo', type: 'upload', relationTo: 'media', required: true },
    { name: 'website', label: 'Website', type: 'text' },
    { name: 'description', label: 'Descrição curta', type: 'textarea', maxLength: 300 },
    { name: 'order', label: 'Ordem', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
    { name: 'active', label: 'Visível no site', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
  ],
  hooks: {
    afterChange: [revalidateTagAfterChange('partners')],
    afterDelete: [revalidateTagAfterDelete('partners')],
  },
}
