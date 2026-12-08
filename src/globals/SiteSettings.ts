import type { GlobalConfig } from 'payload'

import { anyone, editors } from '../access'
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
  ],
  hooks: { afterChange: [revalidateGlobal('settings')] },
}
