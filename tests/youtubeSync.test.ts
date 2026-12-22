import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Episodes } from '@/collections/Episodes'
import { syncEpisodesFromYouTube } from '@/lib/syncEpisodes'
import { fetchChannelFeed } from '@/lib/youtube'

const entry = (id: string, title: string, published = '2026-11-24T10:00:00+00:00', description = '') =>
  `<entry><yt:videoId>${id}</yt:videoId><title>${title}</title><published>${published}</published>
   <media:group><media:description>${description}</media:description></media:group></entry>`
const feed = (...entries: string[]) => `<feed>${entries.join('')}</feed>`

const respond = (body: string, status = 200) => vi.fn().mockResolvedValue({ ok: status < 400, status, text: async () => body })

/** "Payload" falso: sabe que vídeos já existem e regista o que é criado. */
const fakePayload = (existing: string[] = []) => ({
  count: vi.fn(async ({ where }: { where: { youtubeId: { equals: string } } }) => ({
    totalDocs: existing.includes(where.youtubeId.equals) ? 1 : 0,
  })),
  create: vi.fn(async () => ({})),
  logger: { error: vi.fn() },
})
const asPayload = (p: ReturnType<typeof fakePayload>) => p as never

beforeEach(() => {
  process.env.YOUTUBE_CHANNEL_ID = 'UC_canal_de_teste'
})
afterEach(() => {
  vi.unstubAllGlobals()
  delete process.env.YOUTUBE_CHANNEL_ID
})

describe('fetchChannelFeed', () => {
  it('pede o feed do canal certo, sem cache, e devolve os vídeos', async () => {
    const f = respond(feed(entry('hGU8VXJIkdI', 'Olá')))
    vi.stubGlobal('fetch', f)
    const videos = await fetchChannelFeed('UC abc&x=1')
    expect(videos).toHaveLength(1)
    const [url, init] = f.mock.calls[0]!
    expect(url).toBe('https://www.youtube.com/feeds/videos.xml?channel_id=UC%20abc%26x%3D1') // o ID é codificado
    expect(init).toMatchObject({ cache: 'no-store' })
  })

  it('falha com um erro claro quando o YouTube responde mal', async () => {
    vi.stubGlobal('fetch', respond('', 404))
    await expect(fetchChannelFeed('x')).rejects.toThrow(/404/)
  })

  it('ignora entradas com ID de vídeo inválido', async () => {
    vi.stubGlobal('fetch', respond(feed(entry('curto', 'A'), entry('hGU8VXJIkdI', 'B'))))
    expect((await fetchChannelFeed('x')).map((v) => v.title)).toEqual(['B'])
  })
})

describe('syncEpisodesFromYouTube', () => {
  it('cria os vídeos novos como RASCUNHO e salta os já importados', async () => {
    vi.stubGlobal('fetch', respond(feed(entry('aaaaaaaaaaa', 'Novo um'), entry('bbbbbbbbbbb', 'Já existe'), entry('ccccccccccc', 'Novo dois'))))
    const p = fakePayload(['bbbbbbbbbbb'])
    const r = await syncEpisodesFromYouTube(asPayload(p))
    expect(r).toEqual({ created: 2, skipped: 1 })
    expect(p.create).toHaveBeenCalledTimes(2)
    const first = (p.create.mock.calls[0] as unknown as [{ draft: boolean; data: Record<string, unknown> }])[0]
    expect(first.draft).toBe(true)
    expect(first.data).toMatchObject({
      title: 'Novo um',
      slug: 'novo-um',
      youtubeUrl: 'https://www.youtube.com/watch?v=aaaaaaaaaaa',
      _status: 'draft',
    })
  })

  it('é idempotente: correr duas vezes seguidas não duplica episódios', async () => {
    vi.stubGlobal('fetch', respond(feed(entry('aaaaaaaaaaa', 'Único'))))
    const p = fakePayload()
    await syncEpisodesFromYouTube(asPayload(p))
    // na segunda corrida o vídeo já existe na base de dados
    const second = fakePayload(['aaaaaaaaaaa'])
    expect(await syncEpisodesFromYouTube(asPayload(second))).toEqual({ created: 0, skipped: 1 })
    expect(second.create).not.toHaveBeenCalled()
  })

  it('arruma títulos em maiúsculas e usa o primeiro parágrafo útil como resumo', async () => {
    const desc = 'Texto introdutório do episódio, suficientemente longo para servir de resumo.\n\nSegundo parágrafo que não entra.'
    vi.stubGlobal('fetch', respond(feed(entry('aaaaaaaaaaa', 'A INTELIGÊNCIA ARTIFICIAL VAI MUDAR O TRABALHO?', undefined, desc))))
    const p = fakePayload()
    await syncEpisodesFromYouTube(asPayload(p))
    const data = (p.create.mock.calls[0] as unknown as [{ data: Record<string, string> }])[0].data
    expect(data.title).toBe('A inteligência artificial vai mudar o trabalho?')
    expect(data.summary).toBe('Texto introdutório do episódio, suficientemente longo para servir de resumo.')
  })

  it('sem descrição útil, o resumo é o título (o campo é obrigatório)', async () => {
    vi.stubGlobal('fetch', respond(feed(entry('aaaaaaaaaaa', 'Só título', undefined, 'curto'))))
    const p = fakePayload()
    await syncEpisodesFromYouTube(asPayload(p))
    expect((p.create.mock.calls[0] as unknown as [{ data: Record<string, string> }])[0].data.summary).toBe('Só título')
  })

  it('por omissão não revalida a cache do site; com a opção, revalida e pode publicar', async () => {
    vi.stubGlobal('fetch', respond(feed(entry('aaaaaaaaaaa', 'A'))))
    const quiet = fakePayload()
    await syncEpisodesFromYouTube(asPayload(quiet))
    expect((quiet.create.mock.calls[0] as unknown as [{ context: unknown }])[0].context).toEqual({ disableRevalidate: true })

    const loud = fakePayload()
    await syncEpisodesFromYouTube(asPayload(loud), { publish: true, revalidate: true })
    const arg = (loud.create.mock.calls[0] as unknown as [{ draft: boolean; context: unknown; data: { _status: string } }])[0]
    expect(arg).toMatchObject({ draft: false, context: { disableRevalidate: false }, data: { _status: 'published' } })
  })

  it('sem YOUTUBE_CHANNEL_ID falha antes de chamar o YouTube', async () => {
    delete process.env.YOUTUBE_CHANNEL_ID
    const f = vi.fn()
    vi.stubGlobal('fetch', f)
    await expect(syncEpisodesFromYouTube(asPayload(fakePayload()))).rejects.toThrow(/YOUTUBE_CHANNEL_ID/)
    expect(f).not.toHaveBeenCalled()
  })

  it('se o feed falhar, não cria nada e propaga o erro', async () => {
    vi.stubGlobal('fetch', respond('', 500))
    const p = fakePayload()
    await expect(syncEpisodesFromYouTube(asPayload(p))).rejects.toThrow(/500/)
    expect(p.create).not.toHaveBeenCalled()
  })
})

describe('POST /api/episodes/sync-youtube', () => {
  const endpoint = (Episodes.endpoints as { path: string; method: string; handler: (req: never) => Promise<Response> }[]).find(
    (e) => e.path === '/sync-youtube',
  )!
  const call = (user: unknown, payload = fakePayload()) => endpoint.handler({ user, payload } as never)

  it('só aceita pedidos POST', () => {
    expect(endpoint.method).toBe('post')
  })

  it('recusa visitantes e autores com 403, sem tocar no YouTube', async () => {
    const f = vi.fn()
    vi.stubGlobal('fetch', f)
    for (const user of [null, { roles: ['author'] }]) {
      expect((await call(user)).status).toBe(403)
    }
    expect(f).not.toHaveBeenCalled()
  })

  it('aceita editores, admins e o superadmin', async () => {
    vi.stubGlobal('fetch', respond(feed(entry('aaaaaaaaaaa', 'A'))))
    for (const role of ['editor', 'admin', 'superadmin']) {
      const res = await call({ id: 1, collection: 'users', roles: [role] })
      expect(res.status).toBe(200)
      expect(await res.json()).toEqual({ created: 1, skipped: 0 })
    }
  })

  it('se o YouTube falhar responde 502 sem expor o erro interno', async () => {
    vi.stubGlobal('fetch', respond('', 503))
    const p = fakePayload()
    const res = await call({ id: 1, roles: ['editor'] }, p)
    expect(res.status).toBe(502)
    expect(JSON.stringify(await res.json())).not.toMatch(/503|YouTube feed respondeu/)
    expect(p.logger.error).toHaveBeenCalled()
  })
})
