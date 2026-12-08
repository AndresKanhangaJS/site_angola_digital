import type { CollectionConfig } from 'payload'

import { editors, publishedOrStaff } from '../access'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { viewsField } from '../fields/views'
import { revalidateTagAfterChange, revalidateTagAfterDelete } from '../hooks/revalidate'


export const Events: CollectionConfig = {
  slug: 'events',
  labels: { singular: 'Evento', plural: 'Eventos' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'startsAt', 'location', 'views', '_status'],
    group: 'Conteúdo',
  },
  defaultSort: '-startsAt',
  versions: { drafts: true, maxPerDoc: 20 },
  access: { read: publishedOrStaff, create: editors, update: editors, delete: editors },
  fields: [
    { name: 'title', label: 'Título', type: 'text', required: true },
    { name: 'summary', label: 'Resumo', type: 'textarea', required: true, maxLength: 300 },
    {
      type: 'row',
      fields: [
        {
          name: 'startsAt',
          label: 'Início',
          type: 'date',
          required: true,
          index: true,
          admin: { date: { pickerAppearance: 'dayAndTime' } },
        },
        { name: 'endsAt', label: 'Fim', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'location', label: 'Local', type: 'text' },
        { name: 'isOnline', label: 'Evento online', type: 'checkbox' },
      ],
    },
    { name: 'registrationUrl', label: 'Link de inscrição', type: 'text' },
    { name: 'coverImage', label: 'Imagem de capa', type: 'upload', relationTo: 'media' },
    { name: 'description', label: 'Descrição', type: 'richText' },
    {
      name: 'gallery',
      label: 'Galeria de fotos',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      admin: { description: 'Pode escolher várias fotos de uma vez.' },
    },
    seoField,
    viewsField,
    slugField(),
  ],
  hooks: {
    afterChange: [revalidateTagAfterChange('events')],
    afterDelete: [revalidateTagAfterDelete('events')],
  },
}
