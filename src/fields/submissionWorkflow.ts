import type { Field } from 'payload'

import { readRetentionSettings, retentionInfo } from '../lib/retention'

export const SUBMISSION_STATUSES = [
  { value: 'new', label: 'Nova' },
  { value: 'reviewing', label: 'Em análise' },
  { value: 'approved', label: 'Aprovada' },
  { value: 'rejected', label: 'Rejeitada' },
  { value: 'archived', label: 'Arquivada' },
] as const

/** Campos internos de triagem, nunca expostos ao público. */
export const submissionWorkflowFields: Field[] = [
  {
    name: 'status',
    label: 'Estado',
    type: 'select',
    required: true,
    defaultValue: 'new',
    index: true,
    options: [...SUBMISSION_STATUSES],
    admin: { position: 'sidebar' },
  },
  {
    name: 'assignedTo',
    label: 'Responsável',
    type: 'relationship',
    relationTo: 'users',
    admin: { position: 'sidebar' },
  },
  { name: 'internalNotes', label: 'Notas internas', type: 'textarea', admin: { position: 'sidebar' } },
  {
    name: 'retentionHold',
    label: 'Manter (não apagar automaticamente)',
    type: 'checkbox',
    defaultValue: false,
    admin: { position: 'sidebar', description: 'Marque para este registo ficar de fora da limpeza automática de dados.' },
  },
  {
    // Só informativo: diz o que vai acontecer a este registo, conforme as Definições do site.
    name: 'retentionInfo',
    label: 'Conservação dos dados',
    type: 'textarea',
    virtual: true,
    admin: { position: 'sidebar', readOnly: true },
    hooks: {
      afterRead: [
        async ({ data, req }) => {
          const ctx = req.context as { retention?: ReturnType<typeof readRetentionSettings> }
          ctx.retention ??= readRetentionSettings(await req.payload.findGlobal({ slug: 'site-settings', depth: 0, overrideAccess: true }))
          return data ? retentionInfo(data, ctx.retention) : ''
        },
      ],
    },
  },
  {
    name: 'retentionWarnedAt',
    label: 'Equipa avisada da limpeza em',
    type: 'date',
    admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
  },
  {
    name: 'consentAt',
    label: 'Consentimento dado em',
    type: 'date',
    admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
  },
]
