import { beforeEach, describe, expect, it } from 'vitest'

import { hasRole, isAdmin, isEditorOrAdmin, isStaff, isSuperAdmin } from '@/access'
import { parseYouTubeId } from '@/collections/Episodes'
import { escapeHtml } from '@/lib/escapeHtml'
import { __resetRateLimit, rateLimit } from '@/lib/rateLimit'
import { slugify } from '@/lib/slugify'
import { parseYouTubeFeed, summarize, tidyTitle } from '@/lib/youtube'

describe('rateLimit', () => {
  beforeEach(() => __resetRateLimit())

  it('bloqueia após o limite e liberta quando a janela passa', () => {
    const t = 1_000_000
    for (let i = 0; i < 3; i++) expect(rateLimit('k', 3, 1000, t).ok).toBe(true)
    const blocked = rateLimit('k', 3, 1000, t + 10)
    expect(blocked.ok).toBe(false)
    expect(rateLimit('k', 3, 1000, t + 1001).ok).toBe(true)
  })

  it('isola chaves diferentes', () => {
    rateLimit('a', 1, 1000, 0)
    expect(rateLimit('b', 1, 1000, 0).ok).toBe(true)
  })
})

describe('slugify', () => {
  it('remove acentos e pontuação', () => {
    expect(slugify('Inteligência Artificial: o que muda?')).toBe('inteligencia-artificial-o-que-muda')
  })
})

describe('escapeHtml', () => {
  it('neutraliza markup', () => {
    expect(escapeHtml('<script>alert("x")</script>')).toBe('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;')
  })
})

describe('YouTube', () => {
  it('extrai IDs de vários formatos de URL', () => {
    expect(parseYouTubeId('https://www.youtube.com/watch?v=hGU8VXJIkdI')).toBe('hGU8VXJIkdI')
    expect(parseYouTubeId('https://youtu.be/hGU8VXJIkdI')).toBe('hGU8VXJIkdI')
    expect(parseYouTubeId('https://www.youtube.com/live/hGU8VXJIkdI?si=x')).toBe('hGU8VXJIkdI')
    expect(parseYouTubeId('hGU8VXJIkdI')).toBe('hGU8VXJIkdI')
    expect(parseYouTubeId('https://evil.com/watch?v=hGU8VXJIkdI')).toBeNull()
  })

  it('lê o feed RSS', () => {
    const xml = `<feed><entry><yt:videoId>hGU8VXJIkdI</yt:videoId><title>A &amp; B</title>
      <published>2026-11-24T10:00:00+00:00</published><media:group><media:description>Olá</media:description></media:group></entry></feed>`
    expect(parseYouTubeFeed(xml)).toEqual([
      { videoId: 'hGU8VXJIkdI', title: 'A & B', description: 'Olá', publishedAt: '2026-11-24T10:00:00+00:00' },
    ])
  })

  it('normaliza títulos em maiúsculas', () => {
    expect(tidyTitle('A INTELIGÊNCIA ARTIFICIAL VAI SUBSTITUIR OS PROGRAMADORES?')).toBe(
      'A inteligência artificial vai substituir os programadores?',
    )
    expect(tidyTitle('Soberania Digital em Angola')).toBe('Soberania Digital em Angola')
  })

  it('resume ignorando o cabeçalho do canal', () => {
    expect(summarize('TECNOLOGIA DIGITAL PODCAST\n\nUm parágrafo com conteúdo suficiente para ser um resumo útil.')).toBe(
      'Um parágrafo com conteúdo suficiente para ser um resumo útil.',
    )
  })
})

describe('perfis', () => {
  const user = (roles: string[]) => ({ id: 1, roles, collection: 'users' }) as never
  it('reconhece perfis', () => {
    expect(isEditorOrAdmin(user(['editor']))).toBe(true)
    expect(isEditorOrAdmin(user(['author']))).toBe(false)
    expect(hasRole(null, 'admin')).toBe(false)
  })

  it('o superadmin passa em todas as verificações; o admin não é superadmin', () => {
    const root = user(['superadmin'])
    expect(isSuperAdmin(root)).toBe(true)
    expect(isAdmin(root) && isEditorOrAdmin(root) && isStaff(root)).toBe(true)
    expect(isSuperAdmin(user(['admin']))).toBe(false)
    expect(isSuperAdmin(user(['editor', 'author']))).toBe(false)
    expect(isSuperAdmin(null)).toBe(false)
  })
})
