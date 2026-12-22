import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

const addView = vi.fn()
const revalidateTag = vi.fn()
vi.mock('@/lib/payload', () => ({ getPayloadClient: async () => ({}) }))
vi.mock('next/cache', () => ({ revalidateTag: (...a: unknown[]) => revalidateTag(...a), unstable_cache: (fn: unknown) => fn }))
vi.mock('@/lib/views', async (orig) => ({ ...(await orig<typeof import('@/lib/views')>()), addView: (...a: unknown[]) => addView(...a) }))

import { POST as revalidatePost } from '@/app/next/revalidate/route'
import { POST as viewsPost } from '@/app/next/views/route'
import { __resetRateLimit } from '@/lib/rateLimit'
import { isBot } from '@/lib/views'

const BROWSER = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36'

describe('isBot', () => {
  it('reconhece robôs, pré-visualizações e pedidos sem identificação', () => {
    for (const ua of [null, '', 'Googlebot/2.1', 'facebookexternalhit/1.1', 'WhatsApp/2.23', 'curl/8.0', 'python-requests/2.31', 'HeadlessChrome', 'Lighthouse']) {
      expect(isBot(ua), String(ua)).toBe(true)
    }
  })
  it('deixa passar navegadores normais', () => {
    expect(isBot(BROWSER)).toBe(false)
    expect(isBot('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Safari/604.1')).toBe(false)
  })
})

describe('POST /next/views', () => {
  beforeEach(() => {
    __resetRateLimit()
    addView.mockReset().mockResolvedValue(true)
    process.env.SITE_URL = 'https://angoladigital.example'
  })

  const send = (body: unknown, headers: Record<string, string> = {}) =>
    viewsPost(
      new Request('https://angoladigital.example/next/views', {
        method: 'POST',
        headers: { 'user-agent': BROWSER, 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.5', ...headers },
        body: typeof body === 'string' ? body : JSON.stringify(body),
      }),
    )

  it('conta uma visita válida', async () => {
    expect((await send({ type: 'post', slug: 'soberania-digital' })).status).toBe(204)
    expect(addView).toHaveBeenCalledWith('post', 'soberania-digital')
  })

  it('não conta robôs', async () => {
    expect((await send({ type: 'post', slug: 'a' }, { 'user-agent': 'Googlebot/2.1' })).status).toBe(204)
    expect(addView).not.toHaveBeenCalled()
  })

  it('recusa pedidos vindos de outro site', async () => {
    expect((await send({ type: 'post', slug: 'a' }, { origin: 'https://evil.example' })).status).toBe(403)
    expect(addView).not.toHaveBeenCalled()
  })

  it('aceita pedidos do próprio site', async () => {
    expect((await send({ type: 'event', slug: 'a' }, { origin: 'https://angoladigital.example' })).status).toBe(204)
    expect(addView).toHaveBeenCalledWith('event', 'a')
  })

  it('valida o corpo: tipo desconhecido, slug com caracteres perigosos, lixo', async () => {
    for (const body of [{ type: 'user', slug: 'a' }, { type: 'post', slug: "x'; DROP TABLE posts;--" }, { type: 'post', slug: 'A_B' }, { type: 'post' }, 'isto não é json']) {
      expect((await send(body)).status, JSON.stringify(body)).toBe(400)
    }
    expect(addView).not.toHaveBeenCalled()
  })

  it('a mesma pessoa só conta uma vez por artigo (meia hora)', async () => {
    await send({ type: 'post', slug: 'a' })
    await send({ type: 'post', slug: 'a' })
    await send({ type: 'post', slug: 'a' })
    expect(addView).toHaveBeenCalledTimes(1)
    await send({ type: 'post', slug: 'b' })
    expect(addView).toHaveBeenCalledTimes(2)
  })

  it('limita a 120 pedidos por hora e visitante', async () => {
    let last = 0
    for (let i = 0; i < 125; i++) last = (await send({ type: 'post', slug: `p${i}` })).status
    expect(last).toBe(429)
    expect(addView).toHaveBeenCalledTimes(120)
  })

  it('visitantes diferentes na mesma rede contam separadamente', async () => {
    await send({ type: 'post', slug: 'a' })
    await send({ type: 'post', slug: 'a' }, { 'user-agent': BROWSER + ' Edg/120' })
    expect(addView).toHaveBeenCalledTimes(2)
  })
})

describe('POST /next/revalidate', () => {
  beforeEach(() => {
    revalidateTag.mockReset()
    process.env.REVALIDATE_SECRET = 'segredo-de-revalidacao-1234'
  })
  const send = (secret: string | null, body: unknown = {}) =>
    revalidatePost(
      new Request('https://angoladigital.example/next/revalidate', {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...(secret === null ? {} : { 'x-revalidate-secret': secret }) },
        body: JSON.stringify(body),
      }),
    )

  it('recusa sem segredo, com segredo errado ou de tamanho diferente', async () => {
    for (const s of [null, '', 'errado', 'segredo-de-revalidacao-123X', 'segredo-de-revalidacao-1234-extra']) {
      expect((await send(s)).status, String(s)).toBe(401)
    }
    expect(revalidateTag).not.toHaveBeenCalled()
  })

  it('recusa sempre se o servidor não tiver segredo configurado', async () => {
    delete process.env.REVALIDATE_SECRET
    expect((await send('')).status).toBe(401)
    expect((await send('undefined')).status).toBe(401)
  })

  it('com o segredo certo revalida todas as etiquetas', async () => {
    const res = await send('segredo-de-revalidacao-1234')
    expect(res.status).toBe(200)
    expect((await res.json()).revalidated).toEqual(['settings', 'episodes', 'posts', 'categories', 'events', 'team', 'partners'])
    expect(revalidateTag).toHaveBeenCalledTimes(7)
  })

  it('só aceita etiquetas conhecidas', async () => {
    const res = await send('segredo-de-revalidacao-1234', { tags: ['posts', 'users', '../x'] })
    expect((await res.json()).revalidated).toEqual(['posts'])
  })
})
