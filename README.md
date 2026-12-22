# Angola Digital | website e CMS

Site público e painel de administração do podcast **Angola Digital**: episódios (sincronizados do
YouTube), blog, eventos com galeria, equipa, parceiros e formulários de sugestão de temas e de
candidatura a convidado.

| Camada | Tecnologia |
| --- | --- |
| App | Next.js 16 (App Router) + TypeScript estrito |
| CMS / Admin | Payload CMS 3 (corre dentro do Next.js, em `/admin`) |
| Base de dados | PostgreSQL 17 |
| Estilos | Tailwind CSS 4 + tokens próprios (`src/app/(frontend)/globals.css`) |
| Ficheiros | Disco local em dev; Cloudflare R2 / S3 em produção |
| Email | SMTP (Mailpit em dev; Resend em produção) |
| Anti-spam | Cloudflare Turnstile + honeypot + rate limit |

---

## Arrancar em desenvolvimento (Docker)

Pré-requisito: Docker com Compose v2. Não é preciso Node instalado na máquina.

```bash
cp .env.example .env
# gere os segredos:
sed -i "s/^PAYLOAD_SECRET=.*/PAYLOAD_SECRET=$(openssl rand -hex 32)/" .env
sed -i "s/^REVALIDATE_SECRET=.*/REVALIDATE_SECRET=$(openssl rand -hex 32)/" .env

docker compose up -d          # app + postgres + mailpit
docker compose logs -f app    # primeira vez demora (instala dependências)
```

| Endereço | O quê |
| --- | --- |
| http://localhost:3000 | Site |
| http://localhost:3000/admin | Painel (só entra quem tiver conta; ver "Conta raiz" abaixo) |
| http://localhost:8025 | Mailpit: todos os emails enviados em dev aparecem aqui |

### Conta raiz (super administrador)

Não há registo público e o ecrã "criar o primeiro utilizador" do painel está **fechado**. A primeira
conta cria-se por linha de comandos (pede o email e a palavra-passe, com um mínimo de 12 caracteres):

```bash
docker compose exec app pnpm create-superadmin
```

Se o email já existir, a conta é promovida a super administrador (a palavra-passe não muda).
Em produção corra o mesmo comando uma única vez, depois do primeiro arranque.

Carregar conteúdo inicial (episódios reais do canal + categorias):

```bash
docker compose exec app pnpm seed
```

### Comandos úteis (sempre dentro do contentor)

```bash
docker compose exec app pnpm typecheck        # TypeScript
docker compose exec app pnpm lint             # ESLint
docker compose exec app pnpm test             # testes unitários (Vitest)
docker compose exec app pnpm generate:types   # depois de mudar colecções
docker compose exec app pnpm migrate:create nome-da-mudanca   # migração para produção
```

---

## Estrutura

```
src/
  access/            regras de permissão (admin / editor / autor)
  collections/       modelo de dados do CMS (Posts, Episodes, Events, TeamMembers, Partners,
                     TopicSuggestions, GuestApplications, Media, Categories, Users)
  globals/           definições do site (redes sociais, textos)
  fields/ hooks/     campos e hooks partilhados (slug, SEO, invalidação de cache)
  lib/
    actions/forms.ts server actions dos formulários (validação, anti-spam, emails)
    formSchemas.ts   validação Zod (partilhada servidor/cliente)
    queries.ts       TODAS as leituras públicas (com cache e regras de acesso)
    youtube.ts       leitura do feed RSS do canal
  app/(frontend)/    site público
  app/(payload)/     painel e API do Payload (gerado)
  migrations/        migrações da base de dados (produção)
  scripts/seed.ts
tests/               testes unitários
```

## Decisões de arquitectura

- **Monólito modular.** Next.js e Payload numa só aplicação e num só contentor. É simples de operar e
  barato, e chega para a escala do projecto. Não aplicamos microserviços.
- **Leituras com cache por tags.** As páginas são renderizadas por pedido, mas os dados vêm da cache
  do Next (`unstable_cache`). Ao publicar no painel, os hooks invalidam só as tags afectadas, e o
  conteúdo novo aparece no pedido seguinte. O build não precisa de base de dados.
  Scripts que mudam dados fora do Next chamam `POST /next/revalidate` (protegido por `REVALIDATE_SECRET`).
- **Cache do HTML na CDN.** As páginas públicas saem com `Cache-Control: public, max-age=0, s-maxage=300,
  stale-while-revalidate=600` (definido em `next.config.ts`): o navegador revalida sempre, mas o Cloudflare
  guarda o HTML 5 min. Assim, picos de visitas não chegam à app nem à base de dados. Ficam de fora `/admin`, `/api`,
  `/sugerir-tema` e `/participar` (as ações do servidor mudam a cada versão). Ao publicar no painel, e a cada arranque
  da app, `lib/cdn.ts` purga o Cloudflare (no máximo uma vez a cada 10 s). Por omissão o Cloudflare **não** guarda HTML:
  crie a regra descrita em "Produção". Sem a purga configurada o conteúdo novo só aparece ao fim dos 5 min.
- **Episódios vêm do YouTube.** Uma tarefa agendada do Payload lê de hora a hora o feed RSS público
  do canal (sem chave de API) e cria os vídeos novos como **rascunhos**. A equipa completa o resumo,
  os convidados e os temas, e depois publica. Também há o botão/endpoint `POST /api/episodes/sync-youtube`.
- **Leitor de vídeo leve.** Só carrega o iframe do YouTube (~1 MB) quando o visitante carrega em "Ver".
  Até lá mostra a miniatura (~30 KB). Usa `youtube-nocookie.com`.

## Sistema de design

Tudo vive em `src/app/(frontend)/globals.css` (tokens) e em poucos componentes. Ao criar uma página, **não escreva
hexadecimais nem tamanhos soltos**: use o que já existe.

- **Cores:** `bg-sun`, `bg-teal`, `bg-ember`, `bg-volt`, `bg-flame`, `bg-deep-teal`, `bg-raise`… e as variações nomeadas
  (`volt-deep`, `flame-deep`, `teal-mid`, `paper`, `paper-muted`, `error`…). Pares fundo + tinta já testados em `src/lib/tones.ts`.
- **Texto:** títulos `.t-display`, `.t-page` (listas), `.t-title` (detalhe), `.t-sec` (secções); cartões `text-card`,
  `text-card-lg`, `text-card-xl`, `text-feature`; corpo pequeno `text-body-sm`; números `text-num`.
- **Botões:** `.btn` (principal), `.btn-ghost`, `.btn-dark` (sobre fundo claro), `.btn-light` (sobre fundo escuro),
  com `.btn-sm` e `.btn-lg`.
- **Cartão inteiro clicável:** `.card-focus` (`.card-focus-dark` sobre fundo claro) dá o contorno de foco do teclado.
- **Acessibilidade:** os pares de cor de `tones.ts` têm de passar 4,5:1 (`tests/contrast.test.ts` falha se algum não passar).
  Conteúdo que se move tem botão de pausa (`MarqueePause`); o menu do telemóvel fecha com Esc, ao clicar fora e ao navegar;
  os formulários levam o foco ao primeiro erro e à confirmação.
- **Faixa de chamada:** `<CtaBand>` (home, artigos, parceiros). **Cabeçalhos:** `PageHeader` (páginas) e `SectionHead` (secções).

## Segurança

- **Perfis:** super administrador (conta raiz: tudo, e é o único que cria contas, atribui perfis e elimina
  utilizadores), admin (tudo no conteúdo, sem gerir contas), editor (publica e trata submissões), autor
  (rascunhos de artigos, não publica). Não há registo público de contas. Ninguém consegue alterar os próprios
  perfis, eliminar a própria conta, nem retirar o perfil ao último super administrador.
- **Login:** a conta bloqueia 15 min após 5 tentativas falhadas, sessão de 8 h e cookies `HttpOnly`/`Secure`/`SameSite`.
  Cada IP só pode fazer 4 tentativas de entrada por 15 min (devolve 429), por isso uma só pessoa não consegue manter
  uma conta bloqueada. Contra ataques vindos de muitos IPs, a defesa é o Cloudflare: **recomendado em produção**
  proteger `/admin` com Cloudflare Access e criar uma regra de limite de pedidos para `/api/users/login`.
- **IP do visitante:** lê-se `CF-Connecting-IP` (o Cloudflare escreve-o sempre) e, na falta dele, o ÚLTIMO valor de
  `X-Forwarded-For` (o que o nosso proxy acrescentou). Só é de confiança se a app **só aceitar tráfego do Cloudflare/proxy**
  (a porta fica em `127.0.0.1`; não a abra à internet). Além do limite por IP há um teto global por formulário.
- **Retenção de dados:** em *Definições do site → Retenção de dados* (só administradores) liga-se a limpeza automática de
  sugestões e candidaturas antigas (desligada por omissão; 12 meses). Nada é apagado sem aviso: uma tarefa diária
  (`dataRetention`) envia primeiro um email a `NOTIFY_EMAILS` e mostra o aviso no painel inicial; só passados os dias
  de aviso (30 por omissão) apaga, no máximo 100 por dia. Em cada registo, "Manter" tira-o da limpeza e o estado
  "Aprovada" nunca é apagado. Se o email falhar, não se apaga nada. A página de privacidade acompanha esta definição.
- **Formulários:**
  - Nunca criam dados pela API REST pública (`create: nobody`). Passam por server actions que fazem,
    por esta ordem: honeypot, limite de tentativas, validação Zod, Turnstile (o token é de uso único, por
    isso só é gasto em envios válidos), limite de envios gravados e só então gravam.
  - O conteúdo do utilizador é escapado nos emails.
- **XSS:** o texto rico é JSON (Lexical) convertido em React, sem HTML cru. Uploads SVG estão bloqueados.
  O `sharp` re-codifica as imagens e remove os metadados EXIF/GPS.
- **Cabeçalhos:** CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS (produção).
- **Superfície de ataque reduzida:** GraphQL desligado; CORS e CSRF limitados ao domínio do site.
- **Dados pessoais:** consentimento registado (`consentAt`) e página de privacidade (Lei n.º 22/11).

## Produção

```bash
cp .env.example .env.production   # preencher TODOS os valores (S3/R2, SMTP, Turnstile reais, URLs)
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
```

- **Verificação no arranque:** em produção a app **recusa arrancar** se `SITE_URL` não for um endereço `https` público,
  se o `PAYLOAD_SECRET`/`REVALIDATE_SECRET` forem curtos, se faltarem as chaves do Turnstile ou se forem as chaves de
  TESTE do `.env.example`. A mensagem diz o que corrigir. Para experimentar a imagem de produção em localhost, use
  `ALLOW_INSECURE_ENV=1`.
- **O que é lido quando:** `SITE_URL` e `TURNSTILE_SITE_KEY` lêem-se em **runtime** (basta mudar o `.env.production` e reiniciar).
  Já `S3_PUBLIC_URL` entra na CSP e nas origens das imagens, que o Next fixa no **build**; o `docker-compose.prod.yml`
  passa-o como argumento, por isso mude-o e reconstrua com `--build`.
- Não use variáveis `NEXT_PUBLIC_*` para valores de produção: o Next substitui-as pelo valor que tinham no build.

- A imagem `runner` corre como utilizador sem privilégios, com sistema de ficheiros só de leitura e healthcheck em `/healthz`.
- As migrações correm automaticamente no arranque (`prodMigrations`).
- Coloque o Cloudflare à frente (DNS com proxy), com o modo SSL "Full (strict)".
- **Cache do HTML (Cloudflare → Caching → Cache Rules):** criar uma regra "Eligible for cache" para o hostname do site,
  com *Edge TTL: Use cache-control header if present* e *Browser TTL: Respect origin*, e excluir `/admin*` e `/api*`.
  Sem esta regra o Cloudflare ignora o `s-maxage` e não guarda as páginas.
- **Purga automática:** em `.env.production` definir `CLOUDFLARE_ZONE_ID` (Overview da zona) e `CLOUDFLARE_API_TOKEN`
  (token criado só com a permissão *Zone → Cache Purge → Purge*, limitado a esta zona).
  Sem eles a app avisa no arranque e a purga não acontece.
- Cópias de segurança: `pg_dump` diário cifrado para o R2 (a configurar no servidor). Teste o restauro.

## Antes do lançamento

- [x] Logótipo oficial aplicado (kit em `brand-kit/`; ficheiros leves gerados por `scripts/build-brand-assets.mjs`)
- [ ] Fotografias da equipa
- [ ] Resumos de cada episódio no painel (as descrições do YouTube são genéricas)
- [ ] Chaves reais do Turnstile, SMTP (Resend) e bucket R2
- [ ] Preencher o *Email de contacto público* nas Definições do site (a privacidade e os Parceiros dependem dele)
- [ ] Decidir se se liga a limpeza automática de dados (Definições do site → Retenção de dados)
- [ ] Teste de ponta a ponta em produção: sugestão de tema (chega o email?), envio de uma imagem para o R2
- [ ] Revisão jurídica da página de privacidade (identificar o responsável, citar Cloudflare, Resend e YouTube, e a saída de dados de Angola)
- [ ] Cloudflare Access em `/admin`
- [ ] Criar a conta raiz em produção (`pnpm create-superadmin`) com palavra-passe forte e guardada num gestor

## Dados de demonstração

Para ver o site com conteúdo durante o desenvolvimento (artigos, eventos com galeria, equipa,
parceiros, sugestões e candidaturas, tudo fictício):

```bash
docker compose exec app pnpm seed:demo          # carrega (apaga e recria a demonstração anterior)
docker compose exec app pnpm seed:demo:limpar   # remove só o que a demonstração criou
```

Logins de teste no `/admin` (a demonstração não cria administradores): `marta@demo.angoladigital.local`
(editora) e `nelson@demo.angoladigital.local` (autor), palavra-passe `demo-angola-2026`
(ou o valor de `DEMO_PASSWORD`). O script recusa correr com `NODE_ENV=production`.
