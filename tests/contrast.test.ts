import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

import { BLOCK } from '@/lib/tones'

/** Lê os tokens de cor do globals.css, para o teste usar sempre os valores reais. */
const css = readFileSync('src/app/(frontend)/globals.css', 'utf8')
const colors = Object.fromEntries([...css.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1]!, m[2]!]))

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}
const pair = (cls: string) => {
  const bg = /(?:^|\s)bg-([a-z0-9-]+)/.exec(cls)![1]!
  const fg = /(?:^|\s)text-([a-z0-9-]+)/.exec(cls)![1]!
  return { bg: colors[bg]!, fg: colors[fg]!, label: `${fg} sobre ${bg}` }
}

describe('contraste das cores da marca (WCAG AA, texto normal: 4,5:1)', () => {
  it('encontra os tokens no CSS', () => {
    expect(colors.ground).toBe('#121212')
    expect(colors['on-sun']).toBeDefined()
  })

  for (const [tone, cls] of Object.entries(BLOCK)) {
    const { bg, fg, label } = pair(cls)
    it(`${tone}: ${label}`, () => {
      expect(bg, `token do fundo em falta para "${cls}"`).toBeDefined()
      expect(fg, `token do texto em falta para "${cls}"`).toBeDefined()
      expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5)
    })
  }

  it.each([
    ['muted', 'ground'],
    ['muted', 'raise'],
    ['muted', 'raise-2'],
    ['sun', 'ground'],
    ['paper-muted', 'paper'],
    ['error', 'raise'],
    ['error-ink', 'error-bg'],
  ])('texto %s sobre %s', (fg, bg) => {
    expect(ratio(colors[fg]!, colors[bg]!)).toBeGreaterThanOrEqual(4.5)
  })
})
