/**
 * Conteúdo FICTÍCIO para testar o site com dados. Nada disto é real:
 * pessoas, organizações, eventos e submissões foram inventados para demonstração.
 * Remover com: docker compose exec app pnpm seed:demo:limpar
 */

export const DEMO_EMAIL_DOMAIN = 'demo.angoladigital.local'

export const DEMO_USERS = [
  { name: 'Marta Fernandes', email: `marta@${DEMO_EMAIL_DOMAIN}`, roles: ['editor'] as const },
  { name: 'Nelson Cassoma', email: `nelson@${DEMO_EMAIL_DOMAIN}`, roles: ['author'] as const },
]

/** Blocos simples: "## " título, "- " lista, "> " citação, resto é parágrafo. */
export type DemoPost = {
  slug: string
  title: string
  excerpt: string
  category: string // slug da categoria
  author: 0 | 1
  daysAgo: number
  photo: number
  relatedEpisodeYoutubeId?: string
  body: string[]
}

export const DEMO_POSTS: DemoPost[] = [
  {
    slug: 'por-onde-comecar-em-programacao',
    title: 'Por onde começar em programação sem se perder',
    excerpt:
      'Muita gente desiste nas primeiras semanas porque tenta aprender tudo ao mesmo tempo. Deixamos aqui um caminho mais calmo, testado por quem já passou por isso.',
    category: 'desenvolvimento-de-software',
    author: 0,
    daysAgo: 3,
    photo: 0,
    body: [
      'Quase todas as semanas alguém nos pergunta qual é a melhor linguagem para começar. A resposta honesta é que a primeira linguagem importa menos do que parece. O que faz diferença é ter um projecto pequeno para acabar.',
      '## Escolha um problema, não uma linguagem',
      'Pense numa coisa que gostaria de resolver. Uma lista de despesas da casa, um site para o negócio de um familiar, um bot que avisa quando sai um episódio novo. Com o problema definido, a escolha da linguagem fica mais fácil e a motivação dura mais.',
      '## Um caminho possível',
      '- Primeiro mês: HTML, CSS e o básico de JavaScript, com uma página publicada no fim.',
      '- Segundo mês: lógica de programação com exercícios curtos todos os dias.',
      '- Terceiro mês: um projecto com base de dados, mesmo que simples.',
      '- A partir daí: Git, ler código de outras pessoas e pedir revisão.',
      'Não é preciso computador caro. Um portátil modesto e uma ligação que aguente vídeos curtos chegam para os primeiros meses.',
      '> O melhor portfólio para um primeiro emprego é um projecto acabado que resolve um problema real.',
      'No episódio sobre o futuro dos programadores falámos disto com mais calma. Vale a pena ouvir antes de decidir o próximo passo.',
    ],
    relatedEpisodeYoutubeId: 'hGU8VXJIkdI',
  },
  {
    slug: 'backups-quando-a-rede-cai',
    title: 'O que acontece aos seus dados quando a rede cai',
    excerpt:
      'Cortes de energia e de internet fazem parte da rotina de muitas empresas. Um bom plano de cópias de segurança evita que um dia mau se transforme num mês perdido.',
    category: 'cloud-e-infraestrutura',
    author: 1,
    daysAgo: 9,
    photo: 1,
    body: [
      'Há empresas que só descobrem que não tinham cópias de segurança no dia em que precisam delas. Não tem de ser assim, e a solução nem sempre é cara.',
      '## A regra do 3, 2, 1',
      'Guarde três cópias dos dados importantes, em dois tipos de suporte diferentes, com uma delas fora do escritório. Pode ser um disco externo, um servidor local e um serviço de cloud.',
      '## Teste o restauro',
      'Uma cópia que nunca foi restaurada é uma esperança, não um plano. Marque na agenda um teste por trimestre e cronometre quanto tempo demora a pôr tudo a funcionar.',
      '- Saiba que dados são críticos e quem é responsável por eles.',
      '- Automatize as cópias para não depender da memória de ninguém.',
      '- Cifre o que sai do escritório.',
      'Com cortes frequentes, vale ainda a pena pensar em UPS para os equipamentos essenciais e em sistemas que funcionem offline e sincronizem quando a ligação volta.',
    ],
  },
  {
    slug: 'seguranca-basica-que-ainda-falha',
    title: 'Palavras-passe, SMS e WhatsApp: a segurança básica que ainda falha',
    excerpt:
      'A maior parte dos ataques não precisa de técnicas sofisticadas. Aproveita hábitos que todos temos e que se corrigem em poucos minutos.',
    category: 'ciberseguranca',
    author: 0,
    daysAgo: 16,
    photo: 2,
    body: [
      'Quando se fala de cibersegurança, a imagem que vem à cabeça é a de alguém a escrever código num ecrã escuro. Na prática, muitos problemas começam com uma mensagem bem escrita a pedir um código de confirmação.',
      '## Três hábitos que valem ouro',
      '- Use um gestor de palavras-passe e uma palavra-passe diferente em cada serviço.',
      '- Active a verificação em dois passos, de preferência com uma aplicação e não só por SMS.',
      '- Desconfie de pedidos urgentes, mesmo que venham de um contacto conhecido.',
      'No WhatsApp, active o PIN de verificação em duas etapas. É das medidas mais simples e das que mais contas salva.',
      '> Se alguém lhe pede um código que recebeu por SMS, a resposta é sempre não.',
      'Nas empresas, a formação curta e repetida funciona melhor do que uma apresentação longa uma vez por ano.',
    ],
  },
  {
    slug: 'ligar-o-interior',
    title: 'Fibra, 4G e o que falta para ligar o interior',
    excerpt:
      'A conectividade melhorou nas grandes cidades, mas fora delas ainda há muito caminho. Olhamos para o que trava e para o que pode acelerar.',
    category: 'telecomunicacoes-e-conectividade',
    author: 1,
    daysAgo: 24,
    photo: 3,
    relatedEpisodeYoutubeId: 'xx7wA1zCC2k',
    body: [
      'Ligar um país do tamanho de Angola não é só uma questão de cabos. Envolve energia, manutenção, custo dos equipamentos e, no fim, o preço que cada pessoa consegue pagar pelo acesso.',
      '## O último quilómetro',
      'Levar fibra até uma cidade é uma parte do trabalho. Levar a ligação até cada casa, escola ou posto de saúde é onde os custos sobem e os projectos param.',
      '## O que pode ajudar',
      '- Partilha de infraestrutura entre operadores.',
      '- Soluções mistas, com rádio e satélite onde a fibra não compensa.',
      '- Conteúdo e serviços locais que dêem razões para usar a rede.',
      'No episódio sobre conectar Angola, os convidados trouxeram exemplos concretos do terreno. Recomendamos.',
    ],
  },
  {
    slug: 'pagamentos-no-telemovel',
    title: 'O dinheiro que já vive no telemóvel',
    excerpt:
      'Transferências instantâneas, pagamentos por referência e carteiras móveis mudaram a forma como pagamos. Falta agora chegar a quem ainda usa só dinheiro vivo.',
    category: 'fintech',
    author: 0,
    daysAgo: 33,
    photo: 4,
    body: [
      'Há poucos anos, pagar uma conta implicava fila. Hoje, para quem tem conta bancária e smartphone, muitas dessas tarefas fazem-se em segundos.',
      '## Onde está o desafio',
      'Uma parte grande da população continua fora do sistema bancário. Para essas pessoas, as soluções precisam de funcionar em telemóveis simples, com pouco saldo de dados e com agentes de confiança perto de casa.',
      '## O que as fintech podem fazer',
      '- Abrir contas com menos burocracia e mais verificação digital.',
      '- Explicar custos de forma clara, sem letras pequenas.',
      '- Investir em segurança desde o primeiro dia.',
      'A tecnologia já existe. O que decide o sucesso é a confiança, e essa constrói-se devagar.',
    ],
  },
  {
    slug: 'da-ideia-ao-primeiro-cliente',
    title: 'Da ideia ao primeiro cliente: notas de quem já tentou',
    excerpt:
      'Juntámos o que vários empreendedores nos contaram fora dos microfones. Menos teoria, mais erros que podia evitar.',
    category: 'startups-e-empreendedorismo',
    author: 1,
    daysAgo: 41,
    photo: 5,
    body: [
      'Quase todos os fundadores com quem falámos disseram a mesma coisa: gastaram demasiado tempo a construir antes de falar com clientes.',
      '## Fale com vinte pessoas antes de escrever código',
      'Não para perguntar se gostam da ideia, porque toda a gente diz que sim. Pergunte como resolvem hoje o problema e quanto isso lhes custa.',
      '## Cobre cedo',
      'O primeiro cliente que paga, mesmo pouco, vale mais do que cem que dizem que um dia vão usar.',
      '- Comece com uma versão manual do serviço, se for possível.',
      '- Meça uma coisa de cada vez.',
      '- Guarde dinheiro para seis meses de custos fixos.',
      '> A ideia raramente é o problema. O problema é descobrir tarde demais que ninguém a quer pagar.',
    ],
  },
  {
    slug: 'ia-no-dia-a-dia-sem-exageros',
    title: 'Inteligência artificial no trabalho, sem exageros',
    excerpt:
      'Ferramentas de IA podem poupar horas em tarefas repetitivas. Também podem inventar respostas com toda a confiança. Saber a diferença é o que importa.',
    category: 'dados-e-ia',
    author: 0,
    daysAgo: 52,
    photo: 6,
    relatedEpisodeYoutubeId: 'hGU8VXJIkdI',
    body: [
      'Nos últimos meses, quase todas as conversas sobre tecnologia acabam a falar de inteligência artificial. Achamos útil pôr os pés no chão.',
      '## Onde ajuda',
      '- Resumir documentos longos para uma primeira leitura.',
      '- Escrever rascunhos que depois são revistos por uma pessoa.',
      '- Ajudar a perceber código ou mensagens de erro.',
      '## Onde é preciso cuidado',
      'Estas ferramentas podem dar respostas erradas com ar de certeza. Dados de clientes, contratos ou informação sensível não devem ser colados em serviços sem saber onde ficam guardados.',
      'A melhor forma de começar é escolher uma tarefa pequena e repetitiva, testar durante duas semanas e medir se poupou mesmo tempo.',
    ],
  },
  {
    slug: 'soberania-digital-explicada',
    title: 'Soberania digital explicada a quem tem pressa',
    excerpt:
      'Onde ficam guardados os nossos dados, quem controla os sistemas de que dependemos e porque é que isso importa para um país.',
    category: 'soberania-digital',
    author: 1,
    daysAgo: 64,
    photo: 7,
    relatedEpisodeYoutubeId: '6iMFVRmqwTw',
    body: [
      'Soberania digital é a capacidade de um país decidir sobre a tecnologia de que depende. Inclui onde ficam os dados, quem os pode ver e se há alternativas quando um fornecedor muda as regras.',
      '## Não é fechar fronteiras',
      'Usar serviços internacionais não é um problema em si. O risco aparece quando não há plano B, quando os dados de cidadãos ficam sem protecção clara ou quando o conhecimento técnico está todo fora do país.',
      '## Por onde se começa',
      '- Formar pessoas que saibam construir e manter sistemas.',
      '- Ter regras claras sobre dados pessoais e dados públicos.',
      '- Apoiar empresas locais que consigam competir.',
      'Foi este o tema de um dos nossos episódios, com opiniões que nem sempre concordam. É assim que gostamos.',
    ],
  },
  {
    slug: 'servicos-publicos-online',
    title: 'Serviços públicos online: o que já funciona e o que podia funcionar',
    excerpt:
      'Tratar de documentos sem sair de casa já é possível em alguns casos. Mostramos o que faz um bom serviço digital do lado de quem o usa.',
    category: 'governanca-digital',
    author: 0,
    daysAgo: 78,
    photo: 8,
    body: [
      'Um bom serviço público digital nota-se pelo tempo que poupa. Se for preciso imprimir um formulário online para o entregar ao balcão, o trabalho ficou a meio.',
      '## O que os cidadãos valorizam',
      '- Saber em que estado está o pedido sem ter de telefonar.',
      '- Pagar taxas pelos meios que já usam no dia a dia.',
      '- Páginas que abrem bem no telemóvel e gastam poucos dados.',
      '## Governança antes da tecnologia',
      'Antes de escolher plataformas, é preciso decidir quem é dono de cada processo, que dados são partilhados entre serviços e como se protege a privacidade de quem os usa.',
      'Queremos dedicar um episódio inteiro a este tema. Se trabalha na área, candidate-se como convidado.',
    ],
  },
]

export const DEMO_EVENTS = [
  {
    slug: 'gravacao-ao-vivo-com-publico',
    title: 'Gravação ao vivo com público',
    summary: 'A primeira vez que gravámos um episódio com plateia. Houve perguntas do público, muitas gargalhadas e um microfone que decidiu falhar a meio.',
    daysFromNow: -45,
    location: 'Luanda',
    isOnline: false,
    photos: [9, 10, 11, 12, 13, 14, 15, 16],
    body: [
      'Juntámos cerca de cinquenta pessoas para uma conversa sobre carreiras em tecnologia. A ideia era simples: gravar como fazemos sempre, mas deixar o público entrar na conversa no fim.',
      'Obrigado a todos os que vieram. As fotografias estão na galeria abaixo.',
    ],
  },
  {
    slug: 'cafe-e-codigo',
    title: 'Café e código: encontro de developers',
    summary: 'Uma manhã de sábado para quem programa ou quer começar. Pequenas apresentações, muito café e conversa à volta dos portáteis.',
    daysFromNow: -20,
    location: 'Luanda',
    isOnline: false,
    photos: [17, 18, 19, 20, 21, 22],
    body: [
      'Tivemos três apresentações curtas sobre Git, testes automáticos e o primeiro emprego na área. O resto da manhã foi conversa livre.',
    ],
  },
  {
    slug: 'workshop-seguranca-pequenas-empresas',
    title: 'Workshop de cibersegurança para pequenas empresas',
    summary: 'Duas horas práticas sobre palavras-passe, cópias de segurança e como reconhecer burlas por mensagem.',
    daysFromNow: -8,
    location: 'Benguela',
    isOnline: false,
    photos: [23, 24, 25, 26, 27],
    body: ['Cada participante saiu com uma lista de verificação para aplicar na sua empresa na semana seguinte.'],
  },
  {
    slug: 'gravacao-ao-vivo-carreiras-em-ti',
    title: 'Gravação ao vivo: carreiras em TI',
    summary: 'Vamos gravar um episódio com três profissionais em fases diferentes da carreira. Traga as suas perguntas.',
    daysFromNow: 24,
    location: 'Luanda',
    isOnline: false,
    photos: [],
    registrationUrl: 'https://example.com/inscricao-carreiras',
    body: ['Entrada livre, mas os lugares são limitados. A inscrição ajuda-nos a preparar a sala.'],
  },
  {
    slug: 'conversa-online-cloud-para-iniciantes',
    title: 'Conversa online: cloud para quem está a começar',
    summary: 'Uma hora para perceber o que é cloud, quanto custa e quando faz sentido para um pequeno negócio.',
    daysFromNow: 52,
    location: '',
    isOnline: true,
    photos: [],
    registrationUrl: 'https://example.com/inscricao-cloud',
    body: ['A sessão é transmitida em directo e fica gravada para quem não puder assistir.'],
  },
]

export const DEMO_TEAM = [
  { name: 'Marta Fernandes', role: 'Apresentadora', bio: 'Engenheira de software há dez anos. Gosta de perguntas simples e de respostas que se percebem à primeira.' },
  { name: 'Nelson Cassoma', role: 'Co-apresentador', bio: 'Trabalha com redes e infraestrutura. É quem puxa a conversa para os exemplos do terreno.' },
  { name: 'Inês Quiala', role: 'Produção e edição', bio: 'Trata do som, do vídeo e de cortar as partes em que falamos todos ao mesmo tempo.' },
  { name: 'Délcio Mavinga', role: 'Comunidade e redes sociais', bio: 'Lê todos os comentários e traz as melhores sugestões para a reunião de pauta.' },
  { name: 'Sara Tchipa', role: 'Parcerias', bio: 'Faz a ponte com empresas, escolas e comunidades que querem levar a conversa mais longe.' },
]

export const DEMO_PARTNERS = [
  { name: 'Kianda Cloud', tier: 'partner', description: 'Alojamento e infraestrutura para o site e os nossos arquivos.', color: '#17b3a3', shape: 'ring' },
  { name: 'Mukua Labs', tier: 'partner', description: 'Estúdio de produto que nos empresta o espaço para gravar.', color: '#ffc23d', shape: 'square' },
  { name: 'Ngola Fibra', tier: 'sponsor', description: 'Patrocina a temporada sobre conectividade.', color: '#f2762e', shape: 'bars' },
  { name: 'Kuanza Pay', tier: 'sponsor', description: 'Apoia os episódios sobre fintech e pagamentos.', color: '#4a3bd6', shape: 'diamond' },
  { name: 'Comunidade Dev Luanda', tier: 'supporter', description: 'Ajuda a divulgar os encontros e workshops.', color: '#e5432f', shape: 'triangle' },
  { name: 'Clube de Robótica do Huambo', tier: 'supporter', description: 'Leva os episódios às escolas da região.', color: '#0f4c4f', shape: 'dots' },
] as const

export const DEMO_TOPICS = [
  { topic: 'Como é trabalhar remotamente para empresas de fora', description: 'Muitos colegas trabalham para empresas estrangeiras a partir de Angola. Gostava de ouvir sobre contratos, pagamentos e fusos horários.', name: 'Joana M.', status: 'new' },
  { topic: 'Energia solar para pequenos escritórios', description: 'Com os cortes de luz, faz falta perceber que soluções existem e quanto custam para manter os equipamentos ligados.', name: 'Paulo S.', status: 'reviewing' },
  { topic: 'Mulheres na tecnologia em Angola', description: 'Seria bom ouvir histórias de quem já está na área e o que pode ser feito para trazer mais raparigas para cursos de TI.', name: 'Ana C.', status: 'approved' },
  { topic: 'Videojogos feitos em Angola', description: 'Há estúdios pequenos a fazer jogos. Como é o mercado e como se ganha dinheiro com isso?', name: 'Kiluanji', status: 'new' },
  { topic: 'Proteção de dados nas empresas', description: 'O que muda para uma PME que guarda dados de clientes? Que obrigações existem?', name: '', status: 'reviewing' },
  { topic: 'Certificações valem a pena?', description: 'AWS, Cisco, Microsoft. Ajudam mesmo a arranjar emprego ou é melhor investir em projectos próprios?', name: 'Rui T.', status: 'archived' },
] as const

export const DEMO_APPLICATIONS = [
  { fullName: 'Celeste Domingos', jobTitle: 'Engenheira de redes', organization: 'Operadora (exemplo)', expertiseArea: 'telecom', proposedTopic: 'Como funciona uma rede móvel por dentro', pitch: 'Trabalho há oito anos na manutenção de antenas e gostava de explicar o que acontece entre o telemóvel e a internet, com exemplos de avarias reais.', status: 'new' },
  { fullName: 'Hélder Bunga', jobTitle: 'Developer full-stack', organization: 'Freelancer', expertiseArea: 'software', proposedTopic: 'Freelancing em tecnologia a partir de Angola', pitch: 'Há quatro anos que trabalho com clientes da Europa e do Brasil. Posso falar de como arranjar os primeiros clientes, cobrar e organizar o tempo.', status: 'reviewing' },
  { fullName: 'Luísa Neto', jobTitle: 'Analista de segurança', organization: 'Banco (exemplo)', expertiseArea: 'security', proposedTopic: 'Burlas digitais mais comuns e como as evitar', pitch: 'Lido todos os dias com tentativas de fraude. Quero mostrar os padrões mais frequentes e dar conselhos práticos a quem nos ouve.', status: 'approved' },
  { fullName: 'Mauro Kiala', jobTitle: 'Fundador', organization: 'Startup de logística (exemplo)', expertiseArea: 'startups', proposedTopic: 'Construir uma startup com poucos recursos', pitch: 'Começámos com duas motas e um grupo de WhatsApp. Hoje temos uma aplicação e vinte estafetas. Posso contar os erros e o que aprendemos.', status: 'new' },
  { fullName: 'Teresa Lukau', jobTitle: 'Professora de informática', organization: 'Escola secundária (exemplo)', expertiseArea: 'education', proposedTopic: 'Ensinar programação com poucos computadores', pitch: 'Dou aulas a turmas de quarenta alunos com dez computadores. Desenvolvemos métodos para que todos pratiquem e gostava de os partilhar.', status: 'rejected' },
] as const

/**
 * Fotografias reais de tecnologia, com licença livre (CC0, domínio público, CC BY, CC BY-SA),
 * escolhidas no Wikimedia Commons. O crédito de cada uma vai para o campo "crédito" da imagem.
 * Ordem: 9 capas dos artigos, depois as galerias dos eventos (8, 6 e 5 fotos).
 */
export const PHOTOS: { url: string; credit: string }[] = [
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7f/Code_on_computer_monitor_%28Unsplash%29.jpg/1920px-Code_on_computer_monitor_%28Unsplash%29.jpg",
    "credit": "\"Code on computer monitor (Unsplash)\" by Markus Spiske markusspiske, CC0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/Data_Center_c%E1%BB%A7a_CMC_Telecom_%282%29.jpg/1920px-Data_Center_c%E1%BB%A7a_CMC_Telecom_%282%29.jpg",
    "credit": "\"Data Center của CMC Telecom (2)\" by Daoducquan, CC BY-SA 4.0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Locked_computer_laptop.jpg/1920px-Locked_computer_laptop.jpg",
    "credit": "\"Locked computer laptop\" by Santeri Viinamäki, CC BY-SA 4.0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Cell_Tower_in_Stykkish%C3%B3lmur.jpg/1920px-Cell_Tower_in_Stykkish%C3%B3lmur.jpg",
    "credit": "\"Cell Tower in Stykkishólmur\" by Kevin Kandlbinder, CC BY 4.0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e7/Re-publica_23_-_Tag_2_%2852955296405%29.jpg/1920px-Re-publica_23_-_Tag_2_%2852955296405%29.jpg",
    "credit": "\"Re-publica 23 - Tag 2 (52955296405)\" by Stefanie Loos / re:publica, CC BY-SA 2.0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/Toong_Coworking_Space_in_Hanoi.jpg/1920px-Toong_Coworking_Space_in_Hanoi.jpg",
    "credit": "\"Toong Coworking Space in Hanoi\" by Ann0611, CC BY-SA 4.0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Artificial_Intelligence_%28AI%29_and_Robotics_exhibition_at_the_Heinz_Nixdorf_MuseumsForum.jpg/1920px-Artificial_Intelligence_%28AI%29_and_Robotics_exhibition_at_the_Heinz_Nixdorf_MuseumsForum.jpg",
    "credit": "\"Artificial Intelligence (AI) and Robotics exhibition at the Heinz Nixdorf MuseumsForum\" by Sergei Magel/HNF, CC BY-SA 4.0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/Virginia_Tech_-_data_center.jpg/1920px-Virginia_Tech_-_data_center.jpg",
    "credit": "\"Virginia Tech - data center\" by Christopher Bowns, CC BY-SA 2.0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/National_Information_Technology_Agency_NITA.jpg/1920px-National_Information_Technology_Agency_NITA.jpg",
    "credit": "\"National Information Technology Agency NITA\" by Amuzujoe, CC BY-SA 4.0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/48/Audience_-_Panel_Discussion_On_AI_Open_Knowledge_Platforms_And_Technology_-_WikiConference_India_2026_-_Kochi_2026-09-05_04068.jpg/1920px-Audience_-_Panel_Discussion_On_AI_Open_Knowledge_Platforms_And_Technology_-_WikiConference_India_2026_-_Kochi_2026-09-05_04068.jpg",
    "credit": "\"Audience - Panel Discussion On AI Open Knowledge Platforms And Technology - WikiConferenc…\" by Gangulybiswarup, CC BY 4.0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/61/TSC_Conference_Room%2C_PSTU_%28from_the_audience_side%29.jpg/1920px-TSC_Conference_Room%2C_PSTU_%28from_the_audience_side%29.jpg",
    "credit": "\"TSC Conference Room, PSTU (from the audience side)\" by Jaad io, CC BY-SA 4.0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/CTBTO_Science_and_Technology_conference_-_Flickr_-_The_Official_CTBTO_Photostream_%28178%29.jpg/1920px-CTBTO_Science_and_Technology_conference_-_Flickr_-_The_Official_CTBTO_Photostream_%28178%29.jpg",
    "credit": "\"CTBTO Science and Technology conference - Flickr - The Official CTBTO Photostream (178)\" by The Official CTBTO Photostream, CC BY 2.0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Audience-Participants_-_Closing_Ceremony_-_WikiConference_India_2026_-_Kochi_2026-09-06_05119.jpg/1920px-Audience-Participants_-_Closing_Ceremony_-_WikiConference_India_2026_-_Kochi_2026-09-06_05119.jpg",
    "credit": "\"Audience-Participants - Closing Ceremony - WikiConference India 2026 - Kochi 2026-09-06 0…\" by Gangulybiswarup, CC BY 4.0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Audience-Participants_-_Closing_Ceremony_-_WikiConference_India_2026_-_Kochi_2026-09-06_05123.jpg/1920px-Audience-Participants_-_Closing_Ceremony_-_WikiConference_India_2026_-_Kochi_2026-09-06_05123.jpg",
    "credit": "\"Audience-Participants - Closing Ceremony - WikiConference India 2026 - Kochi 2026-09-06 0…\" by Gangulybiswarup, CC BY 4.0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/ba/Audience_Of_Sudeshna_Mukherjee%27s_Talk_On_Gender_Equality_Digital_Rights_And_AI_Ethics_-_WikiConference_India_2026_-_Kochi_2026-09-05_04077.jpg/1920px-Audience_Of_Sudeshna_Mukherjee%27s_Talk_On_Gender_Equality_Digital_Rights_And_AI_Ethics_-_WikiConference_India_2026_-_Kochi_2026-09-05_04077.jpg",
    "credit": "\"Audience Of Sudeshna Mukherjee's Talk On Gender Equality Digital Rights And AI Ethics - W…\" by Gangulybiswarup, CC BY 4.0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/Brain_Bar_2023_audience_1.jpg/1920px-Brain_Bar_2023_audience_1.jpg",
    "credit": "\"Brain Bar 2023 audience 1\" by Brain Bar Budapest, CC BY-SA 4.0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/74/The_Podcave_%2876894378%29.jpg/1920px-The_Podcave_%2876894378%29.jpg",
    "credit": "\"The Podcave (76894378)\" by Tim Wilson from Blaine, MN, USA, CC BY 2.0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/98/WTS_HACKATHON_2024.jpg/1920px-WTS_HACKATHON_2024.jpg",
    "credit": "\"WTS HACKATHON 2024\" by Moniruj, CC0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/HackTX_2012_More_Participants.jpg/1920px-HackTX_2012_More_Participants.jpg",
    "credit": "\"HackTX 2012 More Participants\" by Randymcking, CC BY-SA 3.0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/02/Junction_2015.jpg/1920px-Junction_2015.jpg",
    "credit": "\"Junction 2015\" by Vmuru, CC BY-SA 4.0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a0/Hackathon_participants_at_Wikimania_2024.jpg/1920px-Hackathon_participants_at_Wikimania_2024.jpg",
    "credit": "\"Hackathon participants at Wikimania 2024\" by Tulipasylvestris, CC BY 4.0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8f/Hackathon_participants_at_Wikimania_2024_day_4.jpg/1920px-Hackathon_participants_at_Wikimania_2024_day_4.jpg",
    "credit": "\"Hackathon participants at Wikimania 2024 day 4\" by Tulipasylvestris, CC BY 4.0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/Openspace_wao_coworking.jpg/1920px-Openspace_wao_coworking.jpg",
    "credit": "\"Openspace wao coworking\" by WAO Coworking, CC BY-SA 4.0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/SWiP_workshop_at_Durban_University_of_Technology%2C_Indumiso_Campus.jpg/1920px-SWiP_workshop_at_Durban_University_of_Technology%2C_Indumiso_Campus.jpg",
    "credit": "\"SWiP workshop at Durban University of Technology, Indumiso Campus\" by Slippery slope302, CC BY 4.0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/VignanDegreeCollegeComputerLab.jpg/1920px-VignanDegreeCollegeComputerLab.jpg",
    "credit": "\"VignanDegreeCollegeComputerLab\" by Arjuna Rao Chavala, CC BY-SA 4.0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/Prasenjit_Mandal_Editing_Wikipedia_-_Bangla_Wikipedia_National_Workshop_-_Vidyasagar_University_-_West_Midnapore_-_2015-02-25_6378.JPG/1920px-Prasenjit_Mandal_Editing_Wikipedia_-_Bangla_Wikipedia_National_Workshop_-_Vidyasagar_University_-_West_Midnapore_-_2015-02-25_6378.JPG",
    "credit": "\"Prasenjit Mandal Editing Wikipedia - Bangla Wikipedia National Workshop - Vidyasagar Univ…\" by Biswarup Ganguly, CC BY 3.0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/14/Wikimedians_and_Co-passengers_-_Bangla_Wikipedia_National_Workshop_Preparation_-_Aranyak_Express_-_Howrah_-_2015-02-25_6080.JPG/1920px-Wikimedians_and_Co-passengers_-_Bangla_Wikipedia_National_Workshop_Preparation_-_Aranyak_Express_-_Howrah_-_2015-02-25_6080.JPG",
    "credit": "\"Wikimedians and Co-passengers - Bangla Wikipedia National Workshop Preparation - Aranyak…\" by Biswarup Ganguly, CC BY 3.0, via Wikimedia Commons"
  },
  {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Sumantro_Mukherjee_Assisting_Sumitra_Pal_Editing_Wikipedia_-_Bangla_Wikipedia_National_Workshop_-_Vidyasagar_University_-_West_Midnapore_-_2015-02-25_6401.JPG/1920px-Sumantro_Mukherjee_Assisting_Sumitra_Pal_Editing_Wikipedia_-_Bangla_Wikipedia_National_Workshop_-_Vidyasagar_University_-_West_Midnapore_-_2015-02-25_6401.JPG",
    "credit": "\"Sumantro Mukherjee Assisting Sumitra Pal Editing Wikipedia - Bangla Wikipedia National Wo…\" by Biswarup Ganguly, CC BY 3.0, via Wikimedia Commons"
  }
]
