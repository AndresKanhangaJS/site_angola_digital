import type { CollectionConfig } from 'payload'

import { admins, editors, nobody } from '../access'
import { submissionWorkflowFields } from '../fields/submissionWorkflow'
import { resetWarningWhenHoldRemoved } from '../lib/retention'
import { EXPERTISE_AREAS } from '../lib/constants'

/** Candidaturas de oradores / convidados para participar no podcast. */
export const GuestApplications: CollectionConfig = {
  slug: 'guest-applications',
  labels: { singular: 'Candidatura', plural: 'Candidaturas de convidados' },
  admin: {
    useAsTitle: 'fullName',
    defaultColumns: ['fullName', 'expertiseArea', 'proposedTopic', 'status', 'createdAt'],
    group: 'Submissões',
  },
  defaultSort: '-createdAt',
  access: { create: nobody, read: editors, update: editors, delete: admins },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'fullName', label: 'Nome completo', type: 'text', required: true, maxLength: 120 },
        { name: 'email', label: 'Email', type: 'email', required: true },
        { name: 'phone', label: 'Telefone ou WhatsApp', type: 'text', maxLength: 30 },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'jobTitle', label: 'Profissão ou cargo', type: 'text', required: true, maxLength: 120 },
        { name: 'organization', label: 'Organização', type: 'text', maxLength: 120 },
        { name: 'location', label: 'Cidade e país', type: 'text', maxLength: 120 },
      ],
    },
    {
      name: 'expertiseArea',
      label: 'Área de actuação',
      type: 'select',
      required: true,
      options: EXPERTISE_AREAS.map((a) => ({ value: a.value, label: a.label })),
    },
    { name: 'expertiseOther', label: 'Qual é a outra área', type: 'text', maxLength: 120 },
    { name: 'proposedTopic', label: 'Tema que gostaria de trazer', type: 'text', required: true, maxLength: 160 },
    { name: 'pitch', label: 'Sobre o que quer falar', type: 'textarea', required: true, maxLength: 3000 },
    { name: 'bio', label: 'Biografia curta', type: 'textarea', maxLength: 1500 },
    {
      name: 'links',
      label: 'Links para conhecer o trabalho',
      type: 'array',
      maxRows: 5,
      fields: [{ name: 'url', type: 'text', required: true }],
    },
    { name: 'previousExperience', label: 'Já participou em podcasts ou palestras', type: 'checkbox' },
    ...submissionWorkflowFields,
  ],
  hooks: {
    beforeChange: [({ data, originalDoc }) => resetWarningWhenHoldRemoved(data, originalDoc)],
  },
}
