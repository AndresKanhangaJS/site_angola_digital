import type { Metadata, Viewport } from 'next'
import React from 'react'

import { RevealObserver } from '@/components/RevealObserver'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { getSettings } from '@/lib/queries'
import { siteUrl } from '@/lib/site'

import './globals.css'

// Todo o site público é renderizado por pedido (dados vêm da cache por tags), por isso
// o build não depende da base de dados e nada fica "congelado" com dados vazios.
export const dynamic = 'force-dynamic'

const SITE_URL = siteUrl()

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Angola Digital | Tecnologia sem complicar',
    template: '%s | Angola Digital',
  },
  description:
    'Podcast angolano de conversas sobre tecnologia: programação, cloud, cibersegurança, dados, telecomunicações, startups e carreiras em TI.',
  openGraph: { type: 'website', locale: 'pt_AO', siteName: 'Angola Digital' },
  twitter: { card: 'summary_large_image' },
  alternates: { types: { 'application/rss+xml': '/blog/rss.xml' } },
  // SVG para navegadores modernos; PNG para os que não o aceitam; ícone do ecrã inicial do iOS.
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/brand/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/brand/favicon-48.png', sizes: '48x48', type: 'image/png' },
    ],
    apple: [{ url: '/brand/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
}

export const viewport: Viewport = { themeColor: '#121212', colorScheme: 'dark' }

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings().catch(() => null)
  return (
    <html lang="pt-AO" suppressHydrationWarning>
      <head>
        {/* Marca o documento como "com JS" antes da pintura, para as entradas animadas.
            Salvaguarda: se o JS demorar mais de 2,5 s a arrancar (rede lenta, telemóvel fraco, modo de
            desenvolvimento), o RevealObserver ainda não correu e o conteúdo abaixo do ecrã ficaria
            invisível. Passado esse tempo mostra-se tudo (só muda a classe do <html>). */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('js');setTimeout(function(){window.__revealReady||document.documentElement.classList.add('reveal-all')},2500)",
          }}
        />
      </head>
      <body className="flex min-h-svh flex-col">
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-sun focus:px-4 focus:py-3 focus:text-on-sun"
        >
          Saltar para o conteúdo
        </a>
        <SiteHeader />
        <main id="conteudo" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <SiteFooter settings={settings} />
        <RevealObserver />
      </body>
    </html>
  )
}
