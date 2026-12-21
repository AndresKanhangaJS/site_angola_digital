/**
 * Endereço público do site, lido SEMPRE em runtime.
 *
 * Variáveis `NEXT_PUBLIC_*` são substituídas pelo valor que tinham no momento do build, e a imagem Docker
 * é construída sem as variáveis de produção. Por isso o endereço vem de `SITE_URL`, que o Next não toca.
 * `NEXT_PUBLIC_SERVER_URL` continua a ser aceite como alternativa (ficheiros .env antigos).
 */
export function siteUrl(): string {
  const raw = process.env.SITE_URL || process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
  return raw.replace(/\/+$/, '')
}
