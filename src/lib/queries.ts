import 'server-only'

import { unstable_cache } from 'next/cache'
import type { Where } from 'payload'

import { getPayloadClient } from './payload'

/**
 * Todas as leituras públicas passam por aqui:
 *  - overrideAccess: false -> aplica as regras de acesso públicas (só conteúdo publicado);
 *  - cache de dados com tags, invalidada pelos hooks das colecções quando algo muda no painel.
 */
const HOUR = 3600
const published: Where = { _status: { equals: 'published' } }

const cached = <A extends unknown[], R>(fn: (...args: A) => Promise<R>, key: string, tags: string[]) =>
  unstable_cache(fn, [key], { tags, revalidate: HOUR })

export const getSettings = cached(
  async () => {
    const payload = await getPayloadClient()
    return payload.findGlobal({ slug: 'site-settings', overrideAccess: false })
  },
  'settings',
  ['settings'],
)

export const getEpisodes = cached(
  async (limit: number = 24, page: number = 1) => {
    const payload = await getPayloadClient()
    return payload.find({
      collection: 'episodes',
      where: published,
      sort: '-publishedAt',
      limit,
      page,
      depth: 1,
      overrideAccess: false,
    })
  },
  'episodes',
  ['episodes'],
)

export const getEpisodeBySlug = cached(
  async (slug: string) => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'episodes',
      where: { and: [published, { slug: { equals: slug } }] },
      limit: 1,
      depth: 1,
      overrideAccess: false,
    })
    return res.docs[0] ?? null
  },
  'episode-by-slug',
  ['episodes'],
)

export const getPosts = cached(
  async (limit: number = 12, page: number = 1, categorySlug?: string) => {
    const payload = await getPayloadClient()
    let where: Where = published
    if (categorySlug) {
      const cat = await payload.find({
        collection: 'categories',
        where: { slug: { equals: categorySlug } },
        limit: 1,
        overrideAccess: false,
      })
      const id = cat.docs[0]?.id
      if (!id) return { docs: [], totalDocs: 0, totalPages: 0, page: 1 }
      where = { and: [published, { categories: { in: [id] } }] }
    }
    const res = await payload.find({
      collection: 'posts',
      where,
      sort: '-publishedAt',
      limit,
      page,
      depth: 1,
      overrideAccess: false,
      select: { content: false },
    })
    return { docs: res.docs, totalDocs: res.totalDocs, totalPages: res.totalPages, page: res.page ?? 1 }
  },
  'posts',
  ['posts', 'categories'],
)

export const getPostBySlug = cached(
  async (slug: string) => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'posts',
      where: { and: [published, { slug: { equals: slug } }] },
      limit: 1,
      depth: 1,
      overrideAccess: false,
    })
    const post = res.docs[0]
    if (!post) return null
    // Os utilizadores são privados. Do autor, o público só vê o nome.
    const authorId = typeof post.author === 'object' ? post.author?.id : post.author
    let authorName: string | null = null
    if (authorId) {
      const user = await payload
        .findByID({ collection: 'users', id: authorId, depth: 0, select: { name: true }, overrideAccess: true })
        .catch(() => null)
      authorName = user?.name ?? null
    }
    return { ...post, author: undefined, authorName }
  },
  'post-by-slug',
  ['posts'],
)

export const getCategories = cached(
  async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({ collection: 'categories', limit: 50, sort: 'title', overrideAccess: false })
    return res.docs
  },
  'categories',
  ['categories'],
)

export const getEvents = cached(
  async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'events',
      where: published,
      sort: '-startsAt',
      limit: 50,
      depth: 1,
      overrideAccess: false,
    })
    const now = Date.now()
    const upcoming = res.docs
      .filter((e) => new Date(e.startsAt).getTime() >= now)
      .sort((a, b) => +new Date(a.startsAt) - +new Date(b.startsAt))
    const past = res.docs.filter((e) => new Date(e.startsAt).getTime() < now)
    return { upcoming, past }
  },
  'events',
  ['events'],
)

export const getEventBySlug = cached(
  async (slug: string) => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'events',
      where: { and: [published, { slug: { equals: slug } }] },
      limit: 1,
      depth: 1,
      overrideAccess: false,
    })
    return res.docs[0] ?? null
  },
  'event-by-slug',
  ['events'],
)

export const getTeam = cached(
  async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'team-members',
      where: { active: { equals: true } },
      sort: 'order',
      limit: 100,
      depth: 1,
      overrideAccess: false,
    })
    return res.docs
  },
  'team',
  ['team'],
)

export const getPartners = cached(
  async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'partners',
      where: { active: { equals: true } },
      sort: 'order',
      limit: 100,
      depth: 1,
      overrideAccess: false,
    })
    return res.docs
  },
  'partners',
  ['partners'],
)

/** Artigos publicados com mais visualizações (a cache dura no máximo 1h). */
export const getMostReadPosts = cached(
  async (limit: number = 5) => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'posts',
      where: { and: [published, { views: { greater_than: 0 } }] },
      sort: '-views',
      limit,
      depth: 1, // capa e categoria populadas
      overrideAccess: false,
      select: {
        title: true,
        slug: true,
        views: true,
        publishedAt: true,
        excerpt: true,
        coverImage: true,
        categories: true,
      },
    })
    return res.docs
  },
  'posts-most-read',
  ['posts'],
)
