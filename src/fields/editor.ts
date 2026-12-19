import {
  BlocksFeature,
  EXPERIMENTAL_TableFeature,
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
  LinkFeature,
  UploadFeature,
} from '@payloadcms/richtext-lexical'
import type { Block } from 'payload'

import { parseYouTubeId } from '../lib/youtube'

/** Destaque: caixa de dica, aviso ou nota dentro do artigo. */
const Callout: Block = {
  slug: 'callout',
  labels: { singular: 'Destaque', plural: 'Destaques' },
  fields: [
    {
      name: 'tone',
      label: 'Tipo',
      type: 'select',
      required: true,
      defaultValue: 'info',
      options: [
        { label: 'Nota', value: 'info' },
        { label: 'Dica', value: 'tip' },
        { label: 'Atenção', value: 'warning' },
      ],
    },
    { name: 'title', label: 'Título (opcional)', type: 'text', maxLength: 80 },
    { name: 'text', label: 'Texto', type: 'textarea', required: true, maxLength: 600 },
  ],
}

/** Bloco de código. Textarea simples (o editor Monaco do campo "code" carrega ficheiros de um CDN externo). */
const CodeSnippet: Block = {
  slug: 'codeSnippet',
  labels: { singular: 'Código', plural: 'Blocos de código' },
  fields: [
    {
      name: 'language',
      label: 'Linguagem',
      type: 'select',
      defaultValue: 'text',
      options: [
        { label: 'Texto simples', value: 'text' },
        { label: 'JavaScript / TypeScript', value: 'js' },
        { label: 'Python', value: 'python' },
        { label: 'PHP', value: 'php' },
        { label: 'SQL', value: 'sql' },
        { label: 'Bash / terminal', value: 'bash' },
        { label: 'JSON', value: 'json' },
        { label: 'HTML / CSS', value: 'html' },
      ],
    },
    { name: 'code', label: 'Código', type: 'textarea', required: true, admin: { rows: 10 } },
  ],
}

/** Vídeo do YouTube (carrega o leitor só quando o visitante carrega em "Ver"). */
const YouTubeVideo: Block = {
  slug: 'youtubeVideo',
  labels: { singular: 'Vídeo do YouTube', plural: 'Vídeos do YouTube' },
  fields: [
    {
      name: 'url',
      label: 'Link do YouTube',
      type: 'text',
      required: true,
      validate: (value: string | null | undefined) =>
        value && parseYouTubeId(value) ? true : 'Indique um link válido do YouTube.',
    },
    { name: 'caption', label: 'Legenda', type: 'text', maxLength: 160 },
  ],
}

/**
 * Editor de texto dos artigos, eventos e notas de episódio (Lexical).
 * Barra fixa no topo, barra flutuante ao seleccionar texto, títulos, listas (com caixas de marcar),
 * citações, tabelas, imagens com legenda, ligações a páginas do site, destaques, código e vídeo.
 */
export const editor = lexicalEditor({
  features: ({ defaultFeatures }) => [
    // Mantém o que já vem por omissão (negrito, itálico, listas, citação, linha, alinhamento, avanço...)
    // e troca por versões configuradas as peças abaixo. "Relação" sai: não tem representação no site.
    ...defaultFeatures.filter((f) => !['relationship', 'heading', 'link', 'upload', 'toolbarFixed', 'toolbarInline'].includes(f.key)),
    // O <h1> é o título do artigo; no corpo só h2 a h4.
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
    LinkFeature({ enabledCollections: ['posts', 'episodes', 'events'] }),
    UploadFeature({
      collections: {
        media: { fields: [{ name: 'caption', label: 'Legenda', type: 'text', maxLength: 200 }] },
      },
    }),
    EXPERIMENTAL_TableFeature(),
    BlocksFeature({ blocks: [Callout, CodeSnippet, YouTubeVideo] }),
    FixedToolbarFeature(),
    InlineToolbarFeature(),
  ],
})
