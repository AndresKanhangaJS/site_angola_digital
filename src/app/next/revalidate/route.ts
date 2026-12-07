import { timingSafeEqual } from 'node:crypto'

import { invalidate } from '@/hooks/revalidate'

export const dynamic = 'force-dynamic'

const TAGS = ['settings', 'episodes', 'posts', 'categories', 'events', 'team', 'partners']

/**
 * Invalida a cache de dados quando o conteúdo muda FORA do Next.js (seed, migrações, scripts).
 * Protegido por REVALIDATE_SECRET no cabeçalho "x-revalidate-secret".
 */
export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET
  const given = req.headers.get('x-revalidate-secret') ?? ''
  const ok =
    Boolean(secret) &&
    given.length === secret!.length &&
    timingSafeEqual(Buffer.from(given), Buffer.from(secret!))
  if (!ok) return Response.json({ error: 'Não autorizado' }, { status: 401 })

  const body = (await req.json().catch(() => ({}))) as { tags?: unknown }
  const tags = Array.isArray(body.tags) ? body.tags.filter((t): t is string => TAGS.includes(t as string)) : TAGS
  tags.forEach(invalidate)
  return Response.json({ revalidated: tags })
}
