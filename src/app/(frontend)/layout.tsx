import type { Metadata, Viewport } from 'next'
import React from 'react'

import { RevealObserver } from '@/components/RevealObserver'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { getSettings } from '@/lib/queries'

import './globals.css'

// Todo o site público é renderizado por pedido (dados vêm da cache por tags), por isso
// o build não depende da base de dados e nada fica "congelado" com dados vazios.
export const dynamic = 'force-dynamic'

const SITE_URL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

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
  icons: { icon: '/icon.svg' },
}

export const viewport: Viewport = { themeColor: '#121212', colorScheme: 'dark' }

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings().catch(() => null)
  return (
    <html lang="pt-AO" suppressHydrationWarning>
      <head>
        {/* Marca o documento como "com JS" antes da pintura, para as entradas animadas. */}
        <script
          dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }}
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
        <main id="conteudo" className="flex-1">
          {children}
        </main>
        <SiteFooter settings={settings} />
        <RevealObserver />
      </body>
    </html>
  )
}
