import { getPosts } from '@/lib/queries'
import { escapeHtml } from '@/lib/escapeHtml'

export const dynamic = 'force-dynamic'

export async function GET() {
  const SITE = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
  const { docs } = await getPosts(30, 1)
  const items = docs
    .map(
      (p) => `<item>
  <title>${escapeHtml(p.title)}</title>
  <link>${SITE}/blog/${encodeURIComponent(p.slug)}</link>
  <guid isPermaLink="true">${SITE}/blog/${encodeURIComponent(p.slug)}</guid>
  <description>${escapeHtml(p.excerpt)}</description>
  ${p.publishedAt ? `<pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>` : ''}
</item>`,
    )
    .join('\n')
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>Angola Digital | Blog</title>
<link>${SITE}/blog</link>
<description>Artigos do podcast Angola Digital</description>
<language>pt-AO</language>
${items}
</channel></rss>`
  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, max-age=900' },
  })
}
