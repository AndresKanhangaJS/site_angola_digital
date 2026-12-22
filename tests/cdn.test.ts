import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { cdnPurgeConfigured, purgeCdn } from '@/lib/cdn'

describe('purga da cache do CDN', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubEnv('CLOUDFLARE_ZONE_ID', 'zona123')
    vi.stubEnv('CLOUDFLARE_API_TOKEN', 'token-de-teste')
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('só está ativa com zona e token', () => {
    expect(cdnPurgeConfigured({ CLOUDFLARE_ZONE_ID: 'a', CLOUDFLARE_API_TOKEN: 'b' })).toBe(true)
    expect(cdnPurgeConfigured({ CLOUDFLARE_ZONE_ID: 'a' })).toBe(false)
    expect(cdnPurgeConfigured({})).toBe(false)
  })

  it('junta várias gravações seguidas numa só purga', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 })
    vi.stubGlobal('fetch', fetchMock)
    purgeCdn()
    purgeCdn()
    purgeCdn()
    await vi.advanceTimersByTimeAsync(11_000)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('https://api.cloudflare.com/client/v4/zones/zona123/purge_cache')
    expect(JSON.parse(init.body)).toEqual({ purge_everything: true })
  })

  it('não lança erro se o Cloudflare falhar', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('rede em baixo')))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    await vi.advanceTimersByTimeAsync(30_000) // deixa passar a janela da purga anterior
    purgeCdn()
    await expect(vi.advanceTimersByTimeAsync(15_000)).resolves.not.toThrow()
  })

  it('não faz nada sem configuração', async () => {
    vi.stubEnv('CLOUDFLARE_ZONE_ID', '')
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    purgeCdn()
    await vi.advanceTimersByTimeAsync(15_000)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
