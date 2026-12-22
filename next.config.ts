import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const isProd = process.env.NODE_ENV === 'production'

const PAGE_CACHE = 'public, max-age=0, s-maxage=300, stale-while-revalidate=600'

/** Cabeçalhos de segurança aplicados a todas as respostas. */
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  ...(isProd ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' }] : []),
]

/**
 * CSP do site público. 'unsafe-inline' em scripts é necessário enquanto não migrarmos para nonces
 * (Next injeta scripts inline de hidratação); o resto está fechado a origens conhecidas.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com${isProd ? '' : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://i.ytimg.com" + (process.env.S3_PUBLIC_URL ? ` ${process.env.S3_PUBLIC_URL}` : ''),
  "font-src 'self'",
  "frame-src https://www.youtube-nocookie.com https://challenges.cloudflare.com",
  "connect-src 'self' https://challenges.cloudflare.com",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  ...(isProd ? ['upgrade-insecure-requests'] : []),
].join('; ')

const s3Host = (() => {
  try {
    return process.env.S3_PUBLIC_URL ? new URL(process.env.S3_PUBLIC_URL).hostname : null
  } catch {
    return null
  }
})()

const nextConfig: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    localPatterns: [{ pathname: '/api/media/file/**' }],
    remotePatterns: [
      { protocol: 'https', hostname: 'i.ytimg.com', pathname: '/vi/**' },
      ...(s3Host ? [{ protocol: 'https' as const, hostname: s3Host }] : []),
    ],
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // Marca e tipos de letra são ficheiros estáticos que quase nunca mudam: o navegador guarda-os uma
      // semana (e serve a cópia antiga enquanto confirma a nova), em vez de os rever a cada visita.
      ...['/brand/:path*', '/fonts/:path*', '/icon.svg'].map((source) => ({
        source,
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }],
      })),
      // HTML público: o Cloudflare (ou outra CDN) pode guardá-lo 5 min e servir a cópia antiga mais 10 min
      // enquanto vai buscar a nova. O navegador revalida sempre (max-age=0). Ao publicar no painel a app
      // purga a CDN (lib/cdn.ts), por isso o prazo só é a rede de segurança. Ficam de fora o painel, a API,
      // os ficheiros com extensão (têm a sua política) e os formulários, cujas ações do servidor mudam a cada versão.
      ...[
        '/((?!admin|api|_next|next/|healthz|sugerir-tema|participar|brand|fonts|.*\\..*).*)',
        '/sitemap.xml',
        '/robots.txt',
        '/blog/rss.xml',
      ].map((source) => ({ source, headers: [{ key: 'Cache-Control', value: PAGE_CACHE }] })),
      // CSP apenas no site público; o painel /admin do Payload tem requisitos próprios.
      { source: '/((?!admin|api).*)', headers: [{ key: 'Content-Security-Policy', value: csp }] },
    ]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }
    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
