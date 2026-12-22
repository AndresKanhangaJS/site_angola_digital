import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
import { turnstileSiteKey, verifyTurnstile } from '@/lib/turnstile'

const env = (k: string, v: string | undefined) => (v === undefined ? vi.stubEnv(k, '') : vi.stubEnv(k, v))

beforeEach(() => {
  vi.stubEnv('TURNSTILE_SECRET_KEY', 'segredo-de-teste')
  vi.stubEnv('NODE_ENV', 'production')
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('verifyTurnstile', () => {
  it('aceita quando o Cloudflare diz success:true, e envia segredo, token e IP', async () => {
    const f = vi.fn().mockResolvedValue({ json: async () => ({ success: true }) })
    vi.stubGlobal('fetch', f)
    expect(await verifyTurnstile('tok', '203.0.113.1')).toBe(true)
    const [url, init] = f.mock.calls[0]!
    expect(url).toBe('https://challenges.cloudflare.com/turnstile/v0/siteverify')
    const body = init.body as URLSearchParams
    expect(body.get('secret')).toBe('segredo-de-teste')
    expect(body.get('response')).toBe('tok')
    expect(body.get('remoteip')).toBe('203.0.113.1')
  })

  it('recusa quando o Cloudflare diz que falhou', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ json: async () => ({ success: false }) }))
    expect(await verifyTurnstile('tok')).toBe(false)
  })

  it('recusa sem token, sem chamar o Cloudflare', async () => {
    const f = vi.fn()
    vi.stubGlobal('fetch', f)
    expect(await verifyTurnstile(null)).toBe(false)
    expect(await verifyTurnstile('')).toBe(false)
    expect(f).not.toHaveBeenCalled()
  })

  it('se o Cloudflare estiver inacessível, recusa (falha fechada)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('rede')))
    expect(await verifyTurnstile('tok')).toBe(false)
  })

  it('só "success" estritamente true conta (valores truthy não bastam)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ json: async () => ({ success: 'true' }) }))
    expect(await verifyTurnstile('tok')).toBe(false)
  })

  it('sem segredo configurado: bloqueia em produção, deixa passar em desenvolvimento', async () => {
    env('TURNSTILE_SECRET_KEY', undefined)
    expect(await verifyTurnstile('tok')).toBe(false)
    vi.stubEnv('NODE_ENV', 'development')
    expect(await verifyTurnstile(null)).toBe(true)
  })
})

describe('turnstileSiteKey', () => {
  it('lê a variável de runtime e, em último caso, a antiga NEXT_PUBLIC', () => {
    vi.stubEnv('TURNSTILE_SITE_KEY', 'nova')
    vi.stubEnv('NEXT_PUBLIC_TURNSTILE_SITE_KEY', 'antiga')
    expect(turnstileSiteKey()).toBe('nova')
    vi.stubEnv('TURNSTILE_SITE_KEY', '')
    expect(turnstileSiteKey()).toBe('antiga')
    vi.stubEnv('NEXT_PUBLIC_TURNSTILE_SITE_KEY', '')
    expect(turnstileSiteKey()).toBe('')
  })
})
