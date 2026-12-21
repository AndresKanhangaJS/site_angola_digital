/** Constantes partilhadas entre CMS, servidor e cliente (sem dependências de servidor). */
export const EXPERTISE_AREAS = [
  { value: 'software', label: 'Desenvolvimento de software' },
  { value: 'cloud', label: 'Cloud, DevOps e infraestrutura' },
  { value: 'security', label: 'Cibersegurança' },
  { value: 'ai', label: 'Dados e inteligência artificial' },
  { value: 'telecom', label: 'Telecomunicações e redes' },
  { value: 'product', label: 'Produto, design e UX' },
  { value: 'fintech', label: 'Fintech e pagamentos' },
  { value: 'startups', label: 'Startups e empreendedorismo' },
  { value: 'gov', label: 'Governança digital e políticas públicas' },
  { value: 'education', label: 'Educação e carreiras em TI' },
  { value: 'marketing', label: 'Marketing digital e criação de conteúdo' },
  { value: 'other', label: 'Outra área' },
] as const

export const PARTNER_TIERS = [
  { value: 'partner', label: 'Parceiros' },
  { value: 'sponsor', label: 'Patrocinadores' },
  { value: 'supporter', label: 'Apoiadores' },
] as const

/** Áreas de que o podcast fala. O slug corresponde à categoria do blog com o mesmo nome. */
export const TOPICS = [
  {
    slug: 'desenvolvimento-de-software',
    short: 'código',
    title: 'Desenvolvimento de software',
    text: 'Linguagens, boas práticas e o dia a dia de quem escreve código.',
  },
  {
    slug: 'cloud-e-infraestrutura',
    short: 'cloud',
    title: 'Cloud e infraestrutura',
    text: 'Servidores, DevOps e como pôr sistemas a correr sem sustos.',
  },
  {
    slug: 'ciberseguranca',
    short: 'segurança',
    title: 'Cibersegurança',
    text: 'Como proteger dados, empresas e pessoas num país cada vez mais ligado.',
  },
  {
    slug: 'telecomunicacoes-e-conectividade',
    short: 'redes',
    title: 'Redes e telecomunicações',
    text: 'Internet, redes móveis e o caminho para ligar o país inteiro.',
  },
  {
    slug: 'dados-e-ia',
    short: 'dados',
    title: 'Dados e IA',
    text: 'O que os dados nos dizem e onde a inteligência artificial já faz diferença.',
  },
  {
    slug: 'fintech',
    short: 'fintech',
    title: 'Fintech',
    text: 'Pagamentos, bancos digitais e o dinheiro que já vive no telemóvel.',
  },
  {
    slug: 'startups-e-empreendedorismo',
    short: 'startups',
    title: 'Startups',
    text: 'Quem está a criar produtos em Angola e o que aprendeu pelo caminho.',
  },
  {
    slug: 'carreiras-em-ti',
    short: 'carreiras',
    title: 'Carreiras em TI',
    text: 'Como entrar na área, crescer e escolher o próximo passo.',
  },
  {
    slug: 'governanca-digital',
    short: 'governança digital',
    title: 'Governança digital',
    text: 'Regras, dados públicos e serviços online, com a tecnologia ao serviço do cidadão.',
  },
] as const

/** Ano de lançamento do podcast (primeiro episódio: setembro de 2026). Usado no direito de autor do rodapé. */
export const LAUNCH_YEAR = 2026
