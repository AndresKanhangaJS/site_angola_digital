import 'server-only'

import { sql } from '@payloadcms/db-postgres'

import { getPayloadClient } from './payload'

export type ViewTarget = 'post' | 'event'

const TABLE = { post: sql.raw('posts'), event: sql.raw('events') } as const

/** Robôs, motores de busca e pré-visualizações de links não contam como visitas. */
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|discord|curl|wget|python|node-fetch|headless|lighthouse/i

export function isBot(userAgent: string | null): boolean {
  return !userAgent || BOT.test(userAgent)
}

/** +1 de forma atómica, só em documentos publicados. Devolve true se contou. */
export async function addView(target: ViewTarget, slug: string): Promise<boolean> {
  const payload = await getPayloadClient()
  const res = (await payload.db.drizzle.execute(
    sql`UPDATE ${TABLE[target]} SET views = COALESCE(views, 0) + 1 WHERE slug = ${slug} AND _status = 'published'`,
  )) as { rowCount?: number | null }
  return (res.rowCount ?? 0) > 0
}
