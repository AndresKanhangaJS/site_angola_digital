import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { ImageResponse } from 'next/og'

export const alt = 'Angola Digital | Tecnologia sem complicar'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

/** Imagem de partilha por defeito (redes sociais, WhatsApp). Páginas com imagem própria sobrepõem-na. */
export default async function OpenGraphImage() {
  const svg = await readFile(path.join(process.cwd(), 'public', 'icon.svg'))
  const logo = `data:image/svg+xml;base64,${svg.toString('base64')}`

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#121212',
          color: '#f2f2ef',
          padding: '72px 80px',
        }}
      >
        <img src={logo} width={120} height={120} alt="" />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 112, lineHeight: 1, letterSpacing: '-0.03em' }}>Angola Digital</div>
          <div style={{ marginTop: 28, fontSize: 40, color: '#b9b4aa' }}>Tecnologia sem complicar</div>
        </div>
        <div style={{ display: 'flex', height: 16 }}>
          <div style={{ flex: 42, background: '#ffc23d' }} />
          <div style={{ flex: 20, background: '#f2762e' }} />
          <div style={{ flex: 20, background: '#17b3a3' }} />
          <div style={{ flex: 18, background: '#6b5cff' }} />
        </div>
      </div>
    ),
    size,
  )
}
