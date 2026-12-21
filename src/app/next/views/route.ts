import { z } from 'zod'

import { clientIpFrom } from '@/lib/clientIp'
import { rateLimit } from '@/lib/rateLimit'
import { siteUrl } from '@/lib/site'
import { addView, isBot } from '@/lib/views'

export const dynamic = 'force-dynamic'

const Body = z.object({
  type: z.enum(['post', 'event']),
  slug: z.string().regex(/^[a-z0-9-]{1,120}$/),
})

const HOUR = 60 * 60 * 1000

/**
 * Regista uma visualização. O navegador só envia uma vez por sessão (ver ViewTracker);
 * aqui filtramos robôs e limitamos repetições do mesmo visitante.
 */
export async function POST(req: Request) {
  const ua = req.headers.get('user-agent')
  if (isBot(ua)) return new Response(null, { status: 204 })

  // Só aceitamos pedidos do próprio site.
  const origin = req.headers.get('origin')
  if (origin && origin !== new URL(siteUrl()).origin) return new Response(null, { status: 403 })

  const parsed = Body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return new Response(null, { status: 400 })
  const { type, slug } = parsed.data

  const ip = clientIpFrom((name) => req.headers.get(name))
  // Muitos visitantes partilham o mesmo IP (redes móveis), por isso a chave inclui o navegador.
  const visitor = `${ip}|${ua}`
  if (!rateLimit(`views:${visitor}`, 120, HOUR).ok) return new Response(null, { status: 429 })
  if (!rateLimit(`view:${visitor}:${type}:${slug}`, 1, HOUR / 2).ok) return new Response(null, { status: 204 })

  await addView(type, slug)
  return new Response(null, { status: 204 })
}
