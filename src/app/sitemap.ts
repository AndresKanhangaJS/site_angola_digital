import type { MetadataRoute } from 'next'

import { getEpisodes, getEvents, getPosts } from '@/lib/queries'

export const dynamic = 'force-dynamic'

/** Data mais recente de uma lista de documentos (para as páginas de listagem). */
const latest = (docs: { updatedAt: string }[]) =>
  docs.reduce<string | undefined>((max, d) => (!max || d.updatedAt > max ? d.updatedAt : max), undefined)

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const SITE = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
  const [episodes, posts, events] = await Promise.all([getEpisodes(500, 1), getPosts(500, 1), getEvents()])
  const allEvents = [...events.upcoming, ...events.past]

  const lastEpisode = latest(episodes.docs)
  const lastPost = latest(posts.docs)
  const lastEvent = latest(allEvents)
  const lastAny = [lastEpisode, lastPost, lastEvent].filter(Boolean).sort().at(-1)

  const statics: { path: string; lastModified?: string }[] = [
    { path: '', lastModified: lastAny },
    { path: '/episodios', lastModified: lastEpisode },
    { path: '/blog', lastModified: lastPost },
    { path: '/eventos', lastModified: lastEvent },
    { path: '/equipa' },
    { path: '/parceiros' },
    { path: '/sugerir-tema' },
    { path: '/participar' },
    { path: '/sobre' },
    { path: '/privacidade' },
  ]

  return [
    ...statics.map((s) => ({ url: `${SITE}${s.path}`, lastModified: s.lastModified, changeFrequency: 'weekly' as const })),
    ...episodes.docs.map((e) => ({ url: `${SITE}/episodios/${e.slug}`, lastModified: e.updatedAt })),
    ...posts.docs.map((p) => ({ url: `${SITE}/blog/${p.slug}`, lastModified: p.updatedAt })),
    ...allEvents.map((e) => ({ url: `${SITE}/eventos/${e.slug}`, lastModified: e.updatedAt })),
  ]
}
