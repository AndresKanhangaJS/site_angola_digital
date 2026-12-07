import type { CollectionConfig } from 'payload'

import { anyone, editors } from '../access'
import { slugField } from '../fields/slug'
import { revalidateTagAfterChange, revalidateTagAfterDelete } from '../hooks/revalidate'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Categoria', plural: 'Categorias' },
  admin: { useAsTitle: 'title', group: 'Conteúdo' },
  access: { read: anyone, create: editors, update: editors, delete: editors },
  fields: [
    { name: 'title', label: 'Nome', type: 'text', required: true },
    { name: 'description', label: 'Descrição', type: 'textarea' },
    slugField(),
  ],
  hooks: {
    afterChange: [revalidateTagAfterChange('categories')],
    afterDelete: [revalidateTagAfterDelete('categories')],
  },
}
