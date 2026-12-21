/**
 * Rate limiter em memória (janela deslizante simples) por chave (ex.: IP + formulário).
 * Suficiente para uma única instância. Se escalarmos para várias réplicas,
 * substituir por Redis/Upstash mantendo a mesma interface.
 */
type Bucket = { hits: number[] }

const buckets = new Map<string, Bucket>()
const MAX_KEYS = 10_000

export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()) {
  let bucket = buckets.get(key)
  if (!bucket) {
    if (buckets.size >= MAX_KEYS) {
      // Evita crescimento ilimitado de memória: descarta a chave mais antiga.
      const oldest = buckets.keys().next().value
      if (oldest !== undefined) buckets.delete(oldest)
    }
    bucket = { hits: [] }
    buckets.set(key, bucket)
  }
  bucket.hits = bucket.hits.filter((t) => now - t < windowMs)
  if (bucket.hits.length >= limit) {
    const retryAfterMs = windowMs - (now - bucket.hits[0]!)
    return { ok: false as const, retryAfterMs }
  }
  bucket.hits.push(now)
  return { ok: true as const, remaining: limit - bucket.hits.length }
}

/** Apaga o contador de uma chave (ex.: depois de um login bem-sucedido). */
export function resetRateLimit(key: string) {
  buckets.delete(key)
}

export function __resetRateLimit() {
  buckets.clear()
}
