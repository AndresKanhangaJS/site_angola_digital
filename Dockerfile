# syntax=docker/dockerfile:1.7
# ---------------------------------------------------------------------------
# Angola Digital — imagem multi-stage
#   target "dev"    -> desenvolvimento (código montado por volume, hot reload)
#   target "runner" -> produção (Next.js standalone, utilizador sem privilégios)
# ---------------------------------------------------------------------------

ARG NODE_VERSION=22.23.5

FROM node:${NODE_VERSION}-alpine AS base
ENV NEXT_TELEMETRY_DISABLED=1 \
    PNPM_HOME=/pnpm \
    COREPACK_ENABLE_DOWNLOAD_PROMPT=0 \
    COREPACK_HOME=/corepack
ENV PATH=$PNPM_HOME:$PATH
# pnpm fixado e descarregado uma única vez nesta camada (cache partilhada por todos os estágios).
RUN apk add --no-cache libc6-compat \
  && corepack enable \
  && corepack prepare pnpm@10.34.9 --activate \
  && chmod -R a+rX /corepack

# ---------------------------------------------------------------------------
# Desenvolvimento
# ---------------------------------------------------------------------------
FROM base AS dev
WORKDIR /app
# Pastas que vivem em volumes nomeados precisam de pertencer ao utilizador "node"
# (uid 1000), senão o Docker cria-as como root.
RUN mkdir -p /app/node_modules /app/.next /app/media /pnpm \
  && chown -R node:node /app /pnpm
USER node
EXPOSE 3000
CMD ["sh", "-c", "pnpm install && pnpm dev"]

# ---------------------------------------------------------------------------
# Produção: dependências
# ---------------------------------------------------------------------------
FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml .npmrc ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

# ---------------------------------------------------------------------------
# Produção: build
# ---------------------------------------------------------------------------
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# O build não precisa de BD (páginas dinâmicas são geradas em runtime),
# mas o Payload exige um segredo definido para carregar a configuração.
ENV PAYLOAD_SECRET=build-time-placeholder \
    DATABASE_URL=postgres://build:build@localhost:5432/build \
    NEXT_BUILD=1
# ATENÇÃO: o que é lido pelo next.config.ts (cabeçalhos CSP e origens das imagens) fica fixado no build.
# S3_PUBLIC_URL tem de ser passado aqui (docker-compose.prod.yml já o faz). O endereço do site e a chave do
# Turnstile NÃO precisam: são lidos em runtime (SITE_URL e TURNSTILE_SITE_KEY).
ARG S3_PUBLIC_URL=""
ENV S3_PUBLIC_URL=${S3_PUBLIC_URL}
RUN pnpm run build

# ---------------------------------------------------------------------------
# Produção: runtime mínimo
# ---------------------------------------------------------------------------
FROM node:${NODE_VERSION}-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs \
  && mkdir -p .next media \
  && chown nextjs:nodejs .next media

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/healthz || exit 1
CMD ["node", "server.js"]
