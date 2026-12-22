/**
 * Purga da cache do Cloudflare (CDN). As páginas públicas saem com `s-maxage`, por isso o Cloudflare guarda o
 * HTML e só chama a app de vez em quando. Quando o conteúdo muda no painel (ou a app é atualizada), purgamos
 * para que o visitante veja o novo de imediato, em vez de esperar o fim do prazo.
 *
 * Só atua se CLOUDFLARE_ZONE_ID e CLOUDFLARE_API_TOKEN estiverem definidos (token só com a permissão
 * "Cache Purge"). Nunca lança erro: uma falha na purga não pode estragar a gravação no painel.
 */
const MIN_GAP_MS = 10_000
let lastPurge = 0
let timer: ReturnType<typeof setTimeout> | null = null

export function cdnPurgeConfigured(env: Record<string, string | undefined> = process.env): boolean {
  return Boolean(env.CLOUDFLARE_ZONE_ID && env.CLOUDFLARE_API_TOKEN)
}

async function purgeNow(): Promise<void> {
  lastPurge = Date.now()
  try {
    const res = await fetch(`https://api.cloudflare.com/client/v4/zones/${process.env.CLOUDFLARE_ZONE_ID}/purge_cache`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ purge_everything: true }),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) console.error(`[cdn] A purga do Cloudflare falhou (HTTP ${res.status}).`)
  } catch (err) {
    console.error('[cdn] A purga do Cloudflare falhou:', err instanceof Error ? err.message : err)
  }
}

/**
 * Pede uma purga. Várias gravações seguidas (por exemplo o autoguardar do editor) juntam-se numa só
 * pedida pouco depois, e nunca há mais de uma a cada 10 s.
 */
export function purgeCdn(): void {
  if (!cdnPurgeConfigured() || timer) return
  const wait = Math.max(2000, MIN_GAP_MS - (Date.now() - lastPurge))
  timer = setTimeout(() => {
    timer = null
    void purgeNow()
  }, wait)
  timer.unref?.()
}
