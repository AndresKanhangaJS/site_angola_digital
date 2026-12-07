import type { CollectionConfig } from 'payload'

import { anyone, editors, staff } from '../access'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Imagem', plural: 'Imagens' },
  admin: { group: 'Conteúdo', defaultColumns: ['filename', 'alt', 'updatedAt'] },
  access: {
    read: anyone,
    create: staff,
    update: staff,
    delete: editors,
  },
  fields: [
    {
      name: 'alt',
      label: 'Texto alternativo',
      type: 'text',
      required: true,
      admin: { description: 'Descreva a imagem para leitores de ecrã e SEO (obrigatório).' },
    },
    { name: 'credit', label: 'Crédito / fotógrafo', type: 'text' },
  ],
  upload: {
    // Só imagens raster (SVG excluído: pode conter scripts -> XSS). O sharp re-codifica (remove EXIF/GPS) e gera tamanhos responsivos.
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    staticDir: 'media',
    focalPoint: true,
    formatOptions: { format: 'webp', options: { quality: 82 } },
    resizeOptions: { width: 2400, withoutEnlargement: true },
    imageSizes: [
      { name: 'thumb', width: 400, height: 400, position: 'centre' },
      { name: 'card', width: 768, height: 432, position: 'centre' },
      { name: 'large', width: 1600, withoutEnlargement: true },
    ],
    adminThumbnail: 'thumb',
  },
}
