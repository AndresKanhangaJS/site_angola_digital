import type { Field } from 'payload'

/** Metadados SEO opcionais; se vazios, o site usa título/resumo/imagem do próprio conteúdo. */
export const seoField: Field = {
  name: 'seo',
  label: 'SEO',
  type: 'group',
  admin: {
    description: 'Opcional. Se ficar vazio usamos o título, o resumo e a imagem de capa.',
  },
  fields: [
    { name: 'title', label: 'Título SEO', type: 'text', maxLength: 70 },
    { name: 'description', label: 'Descrição SEO', type: 'textarea', maxLength: 160 },
    { name: 'image', label: 'Imagem de partilha', type: 'upload', relationTo: 'media' },
  ],
}
