import { beforeEach, describe, expect, it } from 'vitest'

import { clientIpFrom } from '@/lib/clientIp'
import { assertProductionEnv, isTurnstileTestKey, productionEnvProblems } from '@/lib/env'
import { __resetRateLimit, rateLimit, resetRateLimit } from '@/lib/rateLimit'

const headers = (h: Record<string, string>) => (name: string) => h[name] ?? null

describe('clientIpFrom', () => {
  it('prefere CF-Connecting-IP', () => {
    expect(clientIpFrom(headers({ 'cf-connecting-ip': '203.0.113.7', 'x-forwarded-for': '1.1.1.1' }))).toBe('203.0.113.7')
  })

  it('em X-Forwarded-For usa o ÚLTIMO valor (o do nosso proxy), não o que o cliente escreveu', () => {
    expect(clientIpFrom(headers({ 'x-forwarded-for': '9.9.9.9, 198.51.100.4' }))).toBe('198.51.100.4')
  })

  it('ignora valores que não são IPs', () => {
    expect(clientIpFrom(headers({ 'cf-connecting-ip': 'não-é-ip', 'x-forwarded-for': 'lixo', 'user-agent': 'X' }))).toBe('desconhecido|X')
  })

  it('aceita IPv6', () => {
    expect(clientIpFrom(headers({ 'cf-connecting-ip': '2001:db8::1' }))).toBe('2001:db8::1')
  })

  it('sem cabeçalhos, separa visitantes pelo navegador em vez de os juntar todos', () => {
    expect(clientIpFrom(headers({ 'user-agent': 'A' }))).not.toBe(clientIpFrom(headers({ 'user-agent': 'B' })))
  })
})

describe('verificação do ambiente de produção', () => {
  const good = {
    NODE_ENV: 'production',
    PAYLOAD_SECRET: 'a'.repeat(40),
    SITE_URL: 'https://angoladigital.ao',
    DATABASE_URL: 'postgres://u:p@db:5432/x',
    REVALIDATE_SECRET: 'b'.repeat(32),
    TURNSTILE_SECRET_KEY: '0x4AAAAAAAreal-secret',
    TURNSTILE_SITE_KEY: '0x4AAAAAAAreal-site',
    S3_BUCKET: 'bucket',
    SMTP_HOST: 'smtp.resend.com',
    NOTIFY_EMAILS: 'equipa@angoladigital.ao',
    CLOUDFLARE_ZONE_ID: 'zona',
    CLOUDFLARE_API_TOKEN: 'token',
  }

  it('reconhece as chaves de teste do Turnstile', () => {
    expect(isTurnstileTestKey('1x00000000000000000000AA')).toBe(true)
    expect(isTurnstileTestKey('2x0000000000000000000000000000000AA')).toBe(true)
    expect(isTurnstileTestKey('0x4AAAAAAAreal')).toBe(false)
  })

  it('aceita uma configuração completa, sem avisos', () => {
    expect(productionEnvProblems(good)).toEqual({ errors: [], warnings: [] })
  })

  it('recusa chaves de teste, localhost, http e segredos curtos', () => {
    const { errors } = productionEnvProblems({
      ...good,
      PAYLOAD_SECRET: 'curto',
      SITE_URL: 'http://localhost:3000',
      TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA',
      TURNSTILE_SITE_KEY: '1x00000000000000000000AA',
      REVALIDATE_SECRET: undefined,
    })
    expect(errors).toHaveLength(5)
  })

  it('aceita a chave pública pelo nome antigo (NEXT_PUBLIC_TURNSTILE_SITE_KEY)', () => {
    const { TURNSTILE_SITE_KEY: _drop, ...rest } = good
    expect(productionEnvProblems({ ...rest, NEXT_PUBLIC_TURNSTILE_SITE_KEY: '0x4AAAAAAAreal-site' }).errors).toEqual([])
  })

  it('pára o arranque em produção, mas não em desenvolvimento, no build nem com a autorização expressa', () => {
    const bad = { ...good, TURNSTILE_SECRET_KEY: undefined }
    expect(() => assertProductionEnv(bad)).toThrow(/TURNSTILE_SECRET_KEY/)
    expect(() => assertProductionEnv({ ...bad, NODE_ENV: 'development' })).not.toThrow()
    expect(() => assertProductionEnv({ ...bad, NEXT_BUILD: '1' })).not.toThrow()
    expect(() => assertProductionEnv({ ...bad, ALLOW_INSECURE_ENV: '1' })).not.toThrow()
  })
})

describe('limite de login por IP', () => {
  beforeEach(() => __resetRateLimit())

  it('um IP não chega às 5 tentativas que bloqueiam a conta, e um login com sucesso repõe o contador', () => {
    for (let i = 0; i < 4; i++) expect(rateLimit('login:ip', 4, 900_000, 0).ok).toBe(true)
    expect(rateLimit('login:ip', 4, 900_000, 1).ok).toBe(false)
    resetRateLimit('login:ip')
    expect(rateLimit('login:ip', 4, 900_000, 2).ok).toBe(true)
  })
})
