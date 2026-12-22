import type { CollectionConfig } from 'payload'

import { admins, editors, nobody } from '../access'
import { submissionWorkflowFields } from '../fields/submissionWorkflow'
import { resetWarningWhenHoldRemoved } from '../lib/retention'

/**
 * Sugestões de temas enviadas por visitantes.
 * A criação NÃO é feita pela API REST pública: passa pela server action do formulário,
 * que valida, aplica anti-spam (Turnstile + honeypot + rate limit) e só então grava.
 */
export const TopicSuggestions: CollectionConfig = {
  slug: 'topic-suggestions',
  labels: { singular: 'Sugestão de tema', plural: 'Sugestões de temas' },
  admin: {
    useAsTitle: 'topic',
    defaultColumns: ['topic', 'name', 'status', 'createdAt'],
    group: 'Submissões',
  },
  defaultSort: '-createdAt',
  access: { create: nobody, read: editors, update: editors, delete: admins },
  fields: [
    { name: 'topic', label: 'Tema sugerido', type: 'text', required: true, maxLength: 160 },
    { name: 'description', label: 'Porquê este tema?', type: 'textarea', required: true, maxLength: 2000 },
    { name: 'suggestedGuest', label: 'Convidado sugerido', type: 'text', maxLength: 200 },
    {
      type: 'row',
      fields: [
        { name: 'name', label: 'Nome', type: 'text', maxLength: 120 },
        { name: 'email', label: 'Email', type: 'email' },
      ],
    },
    ...submissionWorkflowFields,
  ],
  hooks: {
    beforeChange: [({ data, originalDoc }) => resetWarningWhenHoldRemoved(data, originalDoc)],
  },
}
