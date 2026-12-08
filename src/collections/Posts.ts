import type { CollectionConfig } from 'payload'
import { APIError } from 'payload'

import { editorsOrOwnAuthor, hasRole, isEditorOrAdmin, publishedOrStaff, staff } from '../access'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { viewsField } from '../fields/views'
import { revalidateTagAfterChange, revalidateTagAfterDelete } from '../hooks/revalidate'


export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Artigo', plural: 'Artigos' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'author', 'views', '_status', 'publishedAt'],
    group: 'Conteúdo',
  },
  versions: {
    drafts: { autosave: { interval: 2000 }, schedulePublish: true },
    maxPerDoc: 30,
  },
  access: {
    read: publishedOrStaff,
    create: staff,
    update: editorsOrOwnAuthor,
    delete: editorsOrOwnAuthor,
  },
  fields: [
    { name: 'title', label: 'Título', type: 'text', required: true, maxLength: 140 },
    {
      name: 'excerpt',
      label: 'Resumo',
      type: 'textarea',
      required: true,
      maxLength: 280,
      admin: { description: 'Aparece nas listagens e na partilha em redes sociais.' },
    },
    { name: 'coverImage', label: 'Imagem de capa', type: 'upload', relationTo: 'media' },
    { name: 'content', label: 'Conteúdo', type: 'richText', required: true },
    seoField,
    viewsField,
    slugField(),
    {
      name: 'author',
      label: 'Autor',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      admin: { position: 'sidebar' },
      defaultValue: ({ user }) => user?.id,
      // Só editores podem atribuir o artigo a outra pessoa.
      access: { update: ({ req: { user } }) => isEditorOrAdmin(user) },
    },
    {
      name: 'categories',
      label: 'Categorias',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'relatedEpisode',
      label: 'Episódio relacionado',
      type: 'relationship',
      relationTo: 'episodes',
      admin: { position: 'sidebar' },
    },
    {
      name: 'publishedAt',
      label: 'Data de publicação',
      type: 'date',
      index: true,
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
    },
  ],
  hooks: {
    beforeChange: [
      ({ data, req }) => {
        // Autores escrevem, mas só editores/admins publicam.
        if (data._status === 'published' && hasRole(req.user, 'author') && !isEditorOrAdmin(req.user)) {
          throw new APIError('Só os editores podem publicar artigos. Guarde-o como rascunho e peça a um editor para o rever.', 403)
        }
        if (data._status === 'published' && !data.publishedAt) data.publishedAt = new Date().toISOString()
        return data
      },
    ],
    afterChange: [revalidateTagAfterChange('posts')],
    afterDelete: [revalidateTagAfterDelete('posts')],
  },
}
