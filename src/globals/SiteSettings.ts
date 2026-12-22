import type { GlobalConfig } from 'payload'

import { adminFieldOnly, anyone, editors } from '../access'
import { revalidateGlobal } from '../hooks/revalidate'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Definições do site',
  admin: { group: 'Administração' },
  access: { read: anyone, update: editors },
  fields: [
    {
      name: 'tagline',
      label: 'Frase de destaque',
      type: 'text',
      defaultValue: 'A gente conversa sobre tecnologia sem complicar.',
    },
    {
      name: 'about',
      label: 'Texto curto sobre o podcast',
      type: 'textarea',
      defaultValue:
        'O Angola Digital é um podcast onde a gente conversa sobre tecnologia, inteligência artificial, startups e tudo o que está a mudar a forma como vivemos e trabalhamos.',
    },
    {
      name: 'socials',
      label: 'Redes sociais',
      type: 'group',
      fields: [
        { name: 'youtube', type: 'text', defaultValue: 'https://www.youtube.com/@ANGOLADIGITAL-y3k' },
        { name: 'instagram', type: 'text', defaultValue: 'https://instagram.com/angoladigitalpodcast' },
        { name: 'linkedin', type: 'text' },
        { name: 'tiktok', type: 'text' },
        { name: 'spotify', type: 'text' },
      ],
    },
    { name: 'contactEmail', label: 'Email de contacto público', type: 'email' },
    {
      name: 'retention',
      label: 'Retenção de dados',
      type: 'group',
      // Só administradores alteram: decide o que acontece aos dados pessoais das pessoas que escreveram.
      access: { update: adminFieldOnly },
      admin: {
        description:
          'Apagar automaticamente sugestões de temas e candidaturas antigas que ninguém aproveitou. A equipa é avisada por email antes de se apagar o que quer que seja, e pode marcar "Manter" em cada registo. A página de privacidade acompanha esta escolha.',
      },
      fields: [
        {
          name: 'enabled',
          label: 'Apagar automaticamente registos antigos',
          type: 'checkbox',
          defaultValue: false,
          admin: { description: 'Desligado: os registos ficam guardados até alguém os apagar à mão.' },
        },
        {
          type: 'row',
          fields: [
            {
              name: 'months',
              label: 'Apagar passados (meses)',
              type: 'number',
              defaultValue: 12,
              min: 1,
              max: 60,
              admin: { width: '50%' },
            },
            {
              name: 'warnDays',
              label: 'Avisar a equipa com (dias de antecedência)',
              type: 'number',
              defaultValue: 30,
              min: 1,
              max: 180,
              admin: { width: '50%', description: 'Nada é apagado antes de passar este tempo desde o aviso.' },
            },
          ],
        },
      ],
    },
  ],
  hooks: { afterChange: [revalidateGlobal('settings')] },
}
