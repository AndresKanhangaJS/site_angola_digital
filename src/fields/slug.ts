import type { Field } from 'payload'

import { slugify } from '../lib/slugify'

/**
 * Campo "slug" gerado automaticamente a partir de outro campo (por omissão "title"),
 * mas editável manualmente. Único e indexado.
 */
export const slugField = (sourceField = 'title'): Field => ({
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  admin: {
    position: 'sidebar',
    description: 'Endereço da página. Gerado automaticamente se ficar vazio.',
  },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        if (typeof value === 'string' && value.trim()) return slugify(value)
        const source = data?.[sourceField]
        return typeof source === 'string' ? slugify(source) : value
      },
    ],
  },
})
