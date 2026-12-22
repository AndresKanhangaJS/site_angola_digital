/**
 * Verificação do ambiente de PRODUÇÃO no arranque. Um valor em falta ou de teste não deve ir para o ar em
 * silêncio: o site arrancaria com o anti-spam desligado, com o endereço errado ou sem segredos.
 */
type Env = Record<string, string | undefined>

/** Chaves de teste oficiais do Cloudflare Turnstile (1x..., 2x..., 3x...): passam ou falham sempre. */
export const isTurnstileTestKey = (key?: string) => /^[123]x0{10,}/.test(key ?? '')

export function productionEnvProblems(env: Env): { errors: string[]; warnings: string[] } {
  const errors: string[] = []
  const warnings: string[] = []

  const secret = env.PAYLOAD_SECRET ?? ''
  if (secret.length < 32 || secret === 'build-time-placeholder') {
    errors.push('PAYLOAD_SECRET tem de ter pelo menos 32 caracteres (openssl rand -hex 32).')
  }

  const site = env.SITE_URL || env.NEXT_PUBLIC_SERVER_URL || ''
  if (!site) errors.push('SITE_URL não está definido (ex.: https://angoladigital.ao).')
  else if (!/^https:\/\//.test(site) || /localhost|127\.0\.0\.1/.test(site)) {
    errors.push(`SITE_URL tem de ser o endereço público com https (recebido: ${site}).`)
  }

  if (!env.DATABASE_URL) errors.push('DATABASE_URL não está definido.')
  if ((env.REVALIDATE_SECRET ?? '').length < 16) errors.push('REVALIDATE_SECRET tem de ter pelo menos 16 caracteres.')

  const tsSecret = env.TURNSTILE_SECRET_KEY
  if (!tsSecret) errors.push('TURNSTILE_SECRET_KEY não está definido: o anti-spam dos formulários ficaria desligado.')
  else if (isTurnstileTestKey(tsSecret)) errors.push('TURNSTILE_SECRET_KEY é uma chave de TESTE (passa sempre). Use a chave real.')

  const tsSite = env.TURNSTILE_SITE_KEY || env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
  if (!tsSite) errors.push('TURNSTILE_SITE_KEY não está definido: o formulário não mostraria o widget e rejeitaria todos os envios.')
  else if (isTurnstileTestKey(tsSite)) errors.push('TURNSTILE_SITE_KEY é uma chave de TESTE. Use a chave real.')

  if (!env.S3_BUCKET) warnings.push('S3_BUCKET não está definido: o contentor é só de leitura e os uploads vão falhar.')
  if (!env.SMTP_HOST || /localhost|mailpit/.test(env.SMTP_HOST)) warnings.push('SMTP_HOST aponta para um servidor local: os emails não vão sair.')
  if (!env.CLOUDFLARE_ZONE_ID || !env.CLOUDFLARE_API_TOKEN)
    warnings.push('CLOUDFLARE_ZONE_ID/CLOUDFLARE_API_TOKEN não estão definidos: o Cloudflare só mostra conteúdo novo ao fim de 5 minutos (sem purga ao publicar).')
  if (!env.NOTIFY_EMAILS) warnings.push('NOTIFY_EMAILS não está definido: a equipa não recebe aviso das submissões.')

  return { errors, warnings }
}

/**
 * Pára o arranque em produção se houver erros. Não corre durante o build da imagem (NEXT_BUILD) nem se
 * ALLOW_INSECURE_ENV=1 (para experimentar a imagem de produção em localhost).
 */
let warned = false

export function assertProductionEnv(env: Env = process.env): void {
  if (env.NODE_ENV !== 'production' || env.NEXT_BUILD || env.ALLOW_INSECURE_ENV === '1') return
  const { errors, warnings } = productionEnvProblems(env)
  if (!warned) {
    warned = true // a configuração carrega várias vezes; os avisos só aparecem uma
    for (const w of warnings) console.warn(`[ambiente] Aviso: ${w}`)
  }
  if (errors.length > 0) {
    throw new Error(`Ambiente de produção inválido:\n - ${errors.join('\n - ')}\nCorrija o .env.production e volte a arrancar.`)
  }
}
