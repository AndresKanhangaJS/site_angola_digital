import type { MetadataRoute } from 'next'

import { getEpisodes, getEvents, getPosts } from '@/lib/queries'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const SITE = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
  const [episodes, posts, events] = await Promise.all([getEpisodes(500, 1), getPosts(500, 1), getEvents()])
  const statics = ['', '/episodios', '/blog', '/eventos', '/equipa', '/parceiros', '/sugerir-tema', '/participar', '/sobre'].map(
    (p) => ({ url: `${SITE}${p}`, changeFrequency: 'weekly' as const }),
  )
  return [
    ...statics,
    ...episodes.docs.map((e) => ({ url: `${SITE}/episodios/${e.slug}`, lastModified: e.updatedAt })),
    ...posts.docs.map((p) => ({ url: `${SITE}/blog/${p.slug}`, lastModified: p.updatedAt })),
    ...[...events.upcoming, ...events.past].map((e) => ({ url: `${SITE}/eventos/${e.slug}`, lastModified: e.updatedAt })),
  ]
}
