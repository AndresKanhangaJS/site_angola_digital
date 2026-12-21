/**
 * Gera os ficheiros de marca leves que o site serve, a partir do kit oficial.
 *
 *   docker compose exec app node scripts/build-brand-assets.mjs [pasta-do-kit-PNG]
 *
 * Entrada: pasta com os PNG de alta resolução do kit (por omissão brand-kit/02-PNG-Alta-Resolucao).
 * Saída:   public/brand/*  e  public/icon.svg
 *
 * Porquê: os PNG do kit têm até 4240 px e 1,5 MB. O site nunca os serve; usa estes derivados.
 *  - logo-horizontal-branco.webp : cabeçalho (fundo escuro), cortado rente e a 3x da altura mostrada
 *  - logo-horizontal-cor.webp    : rodapé (fundo claro)
 *  - og-logo-branco.png          : imagem de partilha (o gerador de imagens não lê WebP)
 *  - favicon-*.png, apple-touch-icon.png : renderizados a partir de public/icon.svg
 */
import { mkdir, writeFile, stat } from 'node:fs/promises'
import path from 'node:path'

import sharp from 'sharp'

const root = process.cwd()
const kit = path.resolve(process.argv[2] ?? path.join(root, 'brand-kit', '02-PNG-Alta-Resolucao'))
const out = path.join(root, 'public', 'brand')
await mkdir(out, { recursive: true })

const kb = async (file) => `${((await stat(file)).size / 1024).toFixed(1)} KB`

/** Corta a margem transparente e devolve um Buffer PNG pronto para redimensionar. */
const trimmed = (file) => sharp(path.join(kit, file)).ensureAlpha().trim({ threshold: 10 }).png().toBuffer()

// 1. Lockup horizontal, 120 px de altura (mostrado a 40-48 px => nítido até 3x).
//    branco: cabeçalho (fundo escuro); cor: rodapé (fundo claro, "ANGOLA" a azul-marinho).
for (const tone of ['branco', 'cor']) {
  const file = path.join(out, `logo-horizontal-${tone}.webp`)
  const info = await sharp(await trimmed(`logo-horizontal-${tone}.png`))
    .resize({ height: 120 })
    // branco: cor lisa => sem perdas; cor: gradientes => qualidade alta com transparência intacta
    .webp(tone === 'branco' ? { lossless: true, effort: 6 } : { quality: 92, alphaQuality: 100, effort: 6 })
    .toFile(file)
  console.log(`logo-horizontal-${tone}.webp`.padEnd(29) + `${info.width}x${info.height}  ${await kb(file)}`)
}

// 2. Partilha (OG): lockup branco com 640 px de largura, PNG com paleta
{
  const file = path.join(out, 'og-logo-branco.png')
  const info = await sharp(await trimmed('logo-horizontal-branco.png'))
    .resize({ width: 640 })
    .png({ palette: true, compressionLevel: 9, effort: 10 })
    .toFile(file)
  console.log(`og-logo-branco.png           ${info.width}x${info.height}  ${await kb(file)}`)
}

// 3. Ícone de separador / ecrã inicial: o ícone oficial a cores sobre um quadrado claro.
//    (O arco inferior do ícone acaba quase preto; em fundo escuro desaparece. No quadrado claro lê-se inteiro.)
//    Medidas do ícone no viewBox oficial de 800: x 71..780, y 70..730 (709 x 660).
const s = 70 / 709 // o ícone ocupa 70% do lado
const tx = 50 - 425.5 * s
const ty = 50 - 400 * s
const iconSvg = (rx) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="w" x1="140" y1="300" x2="650" y2="320" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFD84D"/><stop offset=".45" stop-color="#F5A623"/><stop offset="1" stop-color="#D4162A"/></linearGradient><linearGradient id="t" x1="650" y1="470" x2="130" y2="400" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#0A0A10"/><stop offset=".38" stop-color="#0E3B3C"/><stop offset=".72" stop-color="#0FA99B"/><stop offset="1" stop-color="#3FE9CB"/></linearGradient><linearGradient id="b" x1="555" y1="400" x2="775" y2="400" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#CE1126"/><stop offset=".55" stop-color="#7B2FF7"/><stop offset="1" stop-color="#2EC4F1"/></linearGradient></defs><rect width="100" height="100" rx="${rx}" fill="#f2f2ef"/><g transform="translate(${tx.toFixed(3)} ${ty.toFixed(3)}) scale(${s.toFixed(5)})"><path d="M141 377.3A260 260 0 0 1 644.3 311.1" fill="none" stroke="url(#w)" stroke-width="140" stroke-linecap="round"/><path d="M644.3 488.9A260 260 0 0 1 187 549.1" fill="none" stroke="url(#t)" stroke-width="140" stroke-linecap="round"/><rect x="558" y="345" width="222" height="110" rx="55" fill="url(#b)"/></g></svg>`

await writeFile(path.join(root, 'public', 'icon.svg'), iconSvg(22))
console.log(`icon.svg                     ${await kb(path.join(root, 'public', 'icon.svg'))}`)

const png = async (name, size, rx) => {
  const file = path.join(out, name)
  await sharp(Buffer.from(iconSvg(rx)), { density: (72 * size * 4) / 100 }).resize(size, size).png({ palette: true, compressionLevel: 9, effort: 10 }).toFile(file)
  console.log(`${name.padEnd(28)} ${size}x${size}  ${await kb(file)}`)
}
await png('favicon-32.png', 32, 22)
await png('favicon-48.png', 48, 22)
await png('apple-touch-icon.png', 180, 0) // o iOS aplica a sua própria máscara: quadrado inteiro
