import type { CollectionConfig } from 'payload'

import { editors, isEditorOrAdmin, publishedOrStaff } from '../access'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { syncEpisodesFromYouTube } from '../lib/syncEpisodes'
import { revalidateTagAfterChange, revalidateTagAfterDelete } from '../hooks/revalidate'


/** Extrai o ID de um URL do YouTube (watch?v=, youtu.be/, /live/, /shorts/, /embed/) ou aceita o ID directo. */
export function parseYouTubeId(input: string): string | null {
  const trimmed = input.trim()
  if (/^[\w-]{11}$/.test(trimmed)) return trimmed
  try {
    const url = new URL(trimmed)
    if (url.hostname === 'youtu.be') return url.pathname.slice(1, 12) || null
    if (url.hostname.endsWith('youtube.com')) {
      const v = url.searchParams.get('v')
      if (v) return v
      const m = url.pathname.match(/\/(?:embed|live|shorts)\/([\w-]{11})/)
      return m?.[1] ?? null
    }
  } catch {
    /* não é URL */
  }
  return null
}

export const Episodes: CollectionConfig = {
  slug: 'episodes',
  labels: { singular: 'Episódio', plural: 'Episódios' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['episodeNumber', 'title', '_status', 'publishedAt'],
    group: 'Podcast',
  },
  defaultSort: '-publishedAt',
  versions: { drafts: true, maxPerDoc: 20 },
  access: { read: publishedOrStaff, create: editors, update: editors, delete: editors },
  endpoints: [
    {
      // POST /api/episodes/sync-youtube: importa vídeos novos do canal como rascunhos.
      path: '/sync-youtube',
      method: 'post',
      handler: async (req) => {
        if (!isEditorOrAdmin(req.user)) {
          return Response.json({ error: 'Sem permissão' }, { status: 403 })
        }
        try {
          const result = await syncEpisodesFromYouTube(req.payload)
          return Response.json(result)
        } catch (err) {
          req.payload.logger.error({ err }, 'Falha na sincronização com o YouTube')
          return Response.json({ error: 'Falha ao ler o feed do YouTube' }, { status: 502 })
        }
      },
    },
  ],
  fields: [
    { name: 'title', label: 'Título', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        { name: 'episodeNumber', label: 'Nº do episódio', type: 'number', min: 0 },
        { name: 'season', label: 'Temporada', type: 'number', min: 1, defaultValue: 1 },
        { name: 'durationMinutes', label: 'Duração (min)', type: 'number', min: 0 },
      ],
    },
    {
      name: 'youtubeUrl',
      label: 'Link do YouTube',
      type: 'text',
      required: true,
      validate: (value: string | null | undefined) =>
        (value && parseYouTubeId(value) ? true : 'Indique um link válido do YouTube.'),
    },
    {
      name: 'youtubeId',
      type: 'text',
      index: true,
      admin: { readOnly: true, position: 'sidebar', description: 'Preenchido automaticamente.' },
      hooks: {
        beforeChange: [({ siblingData }) => parseYouTubeId(String(siblingData.youtubeUrl ?? '')) ?? undefined],
      },
    },
    { name: 'summary', label: 'Resumo', type: 'textarea', required: true, maxLength: 400 },
    { name: 'showNotes', label: 'Notas do episódio', type: 'richText' },
    {
      name: 'thumbnail',
      label: 'Miniatura personalizada',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Opcional. Se vazio, usamos a miniatura do YouTube.' },
    },
    {
      name: 'guests',
      label: 'Convidados',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', label: 'Nome', type: 'text', required: true },
            { name: 'role', label: 'Função / organização', type: 'text' },
          ],
        },
        { name: 'link', label: 'Link (LinkedIn, site, etc.)', type: 'text' },
      ],
    },
    {
      name: 'topics',
      label: 'Temas',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    { name: 'featured', label: 'Destacar na página inicial', type: 'checkbox', admin: { position: 'sidebar' } },
    {
      name: 'publishedAt',
      label: 'Data de publicação',
      type: 'date',
      required: true,
      index: true,
      defaultValue: () => new Date().toISOString(),
      admin: { position: 'sidebar' },
    },
    seoField,
    slugField(),
  ],
  hooks: {
    afterChange: [revalidateTagAfterChange('episodes')],
    afterDelete: [revalidateTagAfterDelete('episodes')],
  },
}
