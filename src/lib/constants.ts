/** Constantes partilhadas entre CMS, servidor e cliente (sem dependências de servidor). */
export const EXPERTISE_AREAS = [
  { value: 'ai', label: 'Inteligência Artificial & Dados' },
  { value: 'software', label: 'Desenvolvimento de Software' },
  { value: 'startups', label: 'Startups & Empreendedorismo' },
  { value: 'fintech', label: 'Fintech & Pagamentos' },
  { value: 'security', label: 'Cibersegurança' },
  { value: 'telecom', label: 'Telecomunicações & Infraestrutura' },
  { value: 'gov', label: 'Governo Digital & Políticas Públicas' },
  { value: 'education', label: 'Educação & Carreiras em Tech' },
  { value: 'marketing', label: 'Marketing Digital & Criadores' },
  { value: 'other', label: 'Outra' },
] as const

export const PARTNER_TIERS = [
  { value: 'partner', label: 'Parceiros' },
  { value: 'sponsor', label: 'Patrocinadores' },
  { value: 'supporter', label: 'Apoiadores' },
] as const
