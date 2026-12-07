import type { Field } from 'payload'

export const SUBMISSION_STATUSES = [
  { value: 'new', label: 'Nova' },
  { value: 'reviewing', label: 'Em análise' },
  { value: 'approved', label: 'Aprovada' },
  { value: 'rejected', label: 'Rejeitada' },
  { value: 'archived', label: 'Arquivada' },
] as const

/** Campos internos de triagem — nunca expostos ao público. */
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
    name: 'consentAt',
    label: 'Consentimento dado em',
    type: 'date',
    admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
  },
]
