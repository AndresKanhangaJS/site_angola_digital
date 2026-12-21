import type { MetadataRoute } from 'next'

import { siteUrl } from '@/lib/site'

// Lido por pedido: o endereço vem do ambiente de produção, não do momento do build.
export const dynamic = 'force-dynamic'

export default function robots(): MetadataRoute.Robots {
  const SITE = siteUrl()
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api'] }],
    sitemap: `${SITE}/sitemap.xml`,
  }
}
