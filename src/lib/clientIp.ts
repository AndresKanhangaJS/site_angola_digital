import { isIP } from 'node:net'

type Get = (name: string) => string | null | undefined

/**
 * IP do visitante, para os limites de envio.
 *
 * - `CF-Connecting-IP`: o Cloudflare escreve-o sempre por cima de qualquer valor do cliente. É só de confiança
 *   se a app só receber tráfego do Cloudflare/proxy (em produção a porta fica em 127.0.0.1, ver docker-compose.prod.yml).
 * - `X-Forwarded-For`: o PRIMEIRO valor é o que o cliente escreveu (falsificável). Usa-se o ÚLTIMO, que foi
 *   acrescentado pelo nosso proxy.
 * - Sem nada disto, o visitante não fica agrupado com todos os outros "desconhecidos": agrupa-se pelo navegador.
 */
export function clientIpFrom(get: Get): string {
  const valid = (v?: string | null) => {
    const t = v?.trim()
    return t && isIP(t) ? t : null
  }
  const cf = valid(get('cf-connecting-ip'))
  if (cf) return cf
  const forwarded = (get('x-forwarded-for') ?? '').split(',').map(valid).filter(Boolean)
  const last = forwarded.at(-1)
  if (last) return last
  const real = valid(get('x-real-ip'))
  if (real) return real
  return `desconhecido|${(get('user-agent') ?? '').slice(0, 80)}`
}
