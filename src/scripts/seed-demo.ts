/**
 * Dados de DEMONSTRAÇÃO para ver o site com conteúdo (só desenvolvimento).
 *
 *   docker compose exec app pnpm seed:demo            # carrega
 *   docker compose exec app pnpm seed:demo:limpar     # remove tudo o que foi carregado
 *
 * Tudo o que este script cria é fictício e identificável (emails @demo..., ficheiros demo-*),
 * para poder ser apagado sem tocar no conteúdo real.
 */
import sharp from 'sharp'
import { getPayload, type Payload } from 'payload'

import config from '../payload.config'
import {
  DEMO_APPLICATIONS,
  DEMO_EMAIL_DOMAIN,
  DEMO_EVENTS,
  DEMO_PARTNERS,
  DEMO_POSTS,
  DEMO_TEAM,
  DEMO_TOPICS,
  DEMO_USERS,
  PHOTOS,
} from './demo-content'

if (process.env.NODE_ENV === 'production') {
  console.error('Recusado: o seed de demonstração não corre em produção.')
  process.exit(1)
}

const DRAFT_SLUG = 'rascunho-proxima-temporada'
/** Sufixo por execução: nomes de ficheiro novos evitam a cache de imagens do Next. */
const RUN = Date.now().toString(36)

const payload = await getPayload({ config })
const context = { disableRevalidate: true }
const log = (msg: string) => payload.logger.info(msg)

// ---------------------------------------------------------------------------
// Texto rico (Lexical) a partir de blocos simples
// ---------------------------------------------------------------------------
const textNode = (text: string) => ({ type: 'text', text, format: 0, detail: 0, mode: 'normal', style: '', version: 1 })
const base = { direction: 'ltr' as const, format: '' as const, indent: 0, version: 1 }

function toLexical(blocks: string[]) {
  const children: Record<string, unknown>[] = []
  let list: Record<string, unknown>[] | null = null
  const flush = () => {
    if (list) children.push({ ...base, type: 'list', listType: 'bullet', start: 1, tag: 'ul', children: list })
    list = null
  }
  for (const b of blocks) {
    if (b.startsWith('- ')) {
      list ??= []
      list.push({ ...base, type: 'listitem', value: list.length + 1, children: [textNode(b.slice(2))] })
      continue
    }
    flush()
    if (b.startsWith('## ')) children.push({ ...base, type: 'heading', tag: 'h2', children: [textNode(b.slice(3))] })
    else if (b.startsWith('> ')) children.push({ ...base, type: 'quote', children: [textNode(b.slice(2))] })
    else children.push({ ...base, type: 'paragraph', textFormat: 0, textStyle: '', children: [textNode(b)] })
  }
  flush()
  return { root: { ...base, type: 'root', children } } as never
}

const daysFromNow = (d: number, hour = 18) => {
  const date = new Date()
  date.setDate(date.getDate() + d)
  date.setHours(hour, 0, 0, 0)
  return date.toISOString()
}

// ---------------------------------------------------------------------------
// Limpeza
// ---------------------------------------------------------------------------
async function clean(p: Payload) {
  const del = async (collection: Parameters<Payload['delete']>[0]['collection'], where: object) => {
    const r = await p.delete({ collection, where: where as never, context, overrideAccess: true })
    return r.docs.length
  }
  const n = {
    artigos: await del('posts', { slug: { in: [...DEMO_POSTS.map((x) => x.slug), DRAFT_SLUG] } }),
    eventos: await del('events', { slug: { in: DEMO_EVENTS.map((x) => x.slug) } }),
    equipa: await del('team-members', { name: { in: DEMO_TEAM.map((x) => x.name) } }),
    parceiros: await del('partners', { name: { in: DEMO_PARTNERS.map((x) => x.name) } }),
    sugestoes: await del('topic-suggestions', { email: { like: DEMO_EMAIL_DOMAIN } }),
    candidaturas: await del('guest-applications', { email: { like: DEMO_EMAIL_DOMAIN } }),
    imagens: await del('media', { filename: { like: 'demo-' } }),
    utilizadores: await del('users', { email: { like: DEMO_EMAIL_DOMAIN } }),
  }
  log(`Demonstração removida: ${JSON.stringify(n)}`)
}

// ---------------------------------------------------------------------------
// Imagens
// ---------------------------------------------------------------------------
async function uploadPhoto(p: Payload, photo: { url: string; credit: string }, alt: string, i: number) {
  let data: Buffer | null = null
  for (let attempt = 1; !data; attempt++) {
    try {
      const res = await fetch(photo.url, {
        headers: { 'user-agent': 'AngolaDigitalDemoSeed/1.0 (seed de desenvolvimento)' },
        signal: AbortSignal.timeout(30_000),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      data = Buffer.from(await res.arrayBuffer())
    } catch (e) {
      if (attempt >= 4) throw e
      await new Promise((r) => setTimeout(r, attempt * 3000)) // o Wikimedia limita pedidos seguidos
    }
  }
  const doc = await p.create({
    collection: 'media',
    data: { alt, credit: photo.credit },
    file: { data, mimetype: 'image/jpeg', name: `demo-foto-${i}-${RUN}.jpg`, size: data.length },
    context,
  })
  return doc.id
}

/** Logótipos fictícios desenhados com formas simples (sem texto). */
async function uploadLogo(p: Payload, name: string, color: string, shape: string, i: number) {
  const shapes: Record<string, string> = {
    ring: `<circle cx="300" cy="150" r="80" fill="none" stroke="${color}" stroke-width="34"/>`,
    square: `<rect x="215" y="65" width="170" height="170" rx="28" fill="${color}"/><rect x="265" y="115" width="70" height="70" rx="10" fill="#121212"/>`,
    bars: [0, 1, 2, 3].map((k) => `<rect x="${200 + k * 55}" y="${190 - k * 40}" width="38" height="${40 + k * 40}" rx="8" fill="${color}"/>`).join(''),
    diamond: `<rect x="230" y="80" width="140" height="140" rx="18" transform="rotate(45 300 150)" fill="${color}"/>`,
    triangle: `<path d="M300 55 L395 235 L205 235 Z" fill="${color}"/>`,
    dots: [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => `<circle cx="${240 + c * 60}" cy="${90 + r * 60}" r="22" fill="${color}"/>`)).join(''),
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300">${shapes[shape]}</svg>`
  const data = await sharp(Buffer.from(svg)).png().toBuffer()
  const doc = await p.create({
    collection: 'media',
    data: { alt: `Logótipo ${name}` },
    file: { data, mimetype: 'image/png', name: `demo-logo-${i}-${RUN}.png`, size: data.length },
    context,
  })
  return doc.id
}

// ---------------------------------------------------------------------------
// Carregamento
// ---------------------------------------------------------------------------
async function load(p: Payload) {
  await clean(p) // idempotente: começa sempre do zero

  // Utilizadores (editor e autor). Se ainda não houver admin, cria um de demonstração.
  const password = process.env.DEMO_PASSWORD || 'demo-angola-2026'
  const { totalDocs: admins } = await p.count({ collection: 'users', where: { roles: { contains: 'admin' } } })
  const users = []
  if (!admins) {
    await p.create({
      collection: 'users',
      data: { name: 'Admin Demo', email: `admin@${DEMO_EMAIL_DOMAIN}`, password, roles: ['admin'] },
      overrideAccess: true,
      context,
    })
  }
  for (const u of DEMO_USERS) {
    users.push(
      await p.create({
        collection: 'users',
        data: { name: u.name, email: u.email, password, roles: [...u.roles] },
        overrideAccess: true,
        context,
      }),
    )
  }
  log(`Utilizadores: ${users.length + (admins ? 0 : 1)}`)

  // Fotografias (descarregadas em paralelo, em pequenos lotes)
  const photoIds: (number | null)[] = []
  for (let i = 0; i < PHOTOS.length; i += 2) {
    const batch = PHOTOS.slice(i, i + 2).map((photo, k) =>
      uploadPhoto(p, photo, 'Fotografia de exemplo', i + k).catch((e) => {
        payload.logger.warn(`Foto ${i + k} ignorada: ${(e as Error).message}`)
        return null
      }),
    )
    photoIds.push(...(await Promise.all(batch)))
  }
  log(`Fotografias: ${photoIds.filter(Boolean).length}/${PHOTOS.length}`)

  // Categorias e episódios existentes
  const cats = await p.find({ collection: 'categories', limit: 100 })
  const catId = (slug: string) => cats.docs.find((c) => c.slug === slug)?.id
  const eps = await p.find({ collection: 'episodes', limit: 100, draft: true })
  const epId = (yt?: string) => (yt ? eps.docs.find((e) => e.youtubeId === yt)?.id : undefined)

  // Artigos
  for (const [n, post] of DEMO_POSTS.entries()) {
    const cover = photoIds[post.photo]
    if (cover) await p.update({ collection: 'media', id: cover, data: { alt: `Imagem ilustrativa do artigo: ${post.title}` }, context })
    const category = catId(post.category)
    await p.create({
      collection: 'posts',
      data: {
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        content: toLexical(post.body),
        coverImage: cover ?? undefined,
        author: users[post.author]!.id,
        categories: category ? [category] : [],
        relatedEpisode: epId(post.relatedEpisodeYoutubeId),
        publishedAt: daysFromNow(-post.daysAgo, 9),
        views: 60 + ((n * 137 + 41) % 520), // visitas fictícias para ver os rankings
        _status: 'published',
      },
      overrideAccess: true,
      context,
    })
  }
  // Um rascunho, para ver que não aparece no site
  await p.create({
    collection: 'posts',
    draft: true,
    data: {
      title: 'Rascunho: ideias para a próxima temporada',
      slug: DRAFT_SLUG,
      excerpt: 'Este artigo é um rascunho e não deve aparecer no site público.',
      content: toLexical(['Lista de ideias ainda por arrumar.']),
      author: users[1]!.id,
      _status: 'draft',
    },
    overrideAccess: true,
    context,
  })
  log(`Artigos: ${DEMO_POSTS.length} publicados e 1 rascunho`)

  // Eventos
  for (const [n, ev] of DEMO_EVENTS.entries()) {
    const gallery = ev.photos.map((idx) => photoIds[idx]).filter((x): x is number => Boolean(x))
    for (const [k, id] of gallery.entries()) {
      await p.update({ collection: 'media', id, data: { alt: `${ev.title}, fotografia ${k + 1}` }, context })
    }
    await p.create({
      collection: 'events',
      data: {
        title: ev.title,
        slug: ev.slug,
        summary: ev.summary,
        startsAt: daysFromNow(ev.daysFromNow),
        endsAt: daysFromNow(ev.daysFromNow, 21),
        location: ev.location || undefined,
        isOnline: ev.isOnline,
        registrationUrl: 'registrationUrl' in ev ? ev.registrationUrl : undefined,
        coverImage: gallery[0],
        gallery,
        description: toLexical(ev.body),
        views: 25 + ((n * 89 + 17) % 260),
        _status: 'published',
      },
      overrideAccess: true,
      context,
    })
  }
  log(`Eventos: ${DEMO_EVENTS.length}`)

  // Equipa
  for (const [order, m] of DEMO_TEAM.entries()) {
    await p.create({
      collection: 'team-members',
      data: { ...m, order, active: true, socials: { linkedin: 'https://www.linkedin.com/' } },
      overrideAccess: true,
      context,
    })
  }
  log(`Equipa: ${DEMO_TEAM.length}`)

  // Parceiros
  for (const [order, pt] of DEMO_PARTNERS.entries()) {
    const logo = await uploadLogo(p, pt.name, pt.color, pt.shape, order)
    await p.create({
      collection: 'partners',
      data: { name: pt.name, tier: pt.tier, description: pt.description, logo, website: 'https://example.com', order, active: true },
      overrideAccess: true,
      context,
    })
  }
  log(`Parceiros: ${DEMO_PARTNERS.length}`)

  // Submissões
  for (const [k, t] of DEMO_TOPICS.entries()) {
    await p.create({
      collection: 'topic-suggestions',
      data: { ...t, name: t.name || undefined, email: `leitor${k}@${DEMO_EMAIL_DOMAIN}`, consentAt: daysFromNow(-k * 3) },
      overrideAccess: true,
      context,
    })
  }
  for (const [k, a] of DEMO_APPLICATIONS.entries()) {
    await p.create({
      collection: 'guest-applications',
      data: {
        ...a,
        email: `convidado${k}@${DEMO_EMAIL_DOMAIN}`,
        location: 'Angola',
        links: [{ url: 'https://www.linkedin.com/' }],
        consentAt: daysFromNow(-k * 4),
      },
      overrideAccess: true,
      context,
    })
  }
  log(`Submissões: ${DEMO_TOPICS.length} sugestões e ${DEMO_APPLICATIONS.length} candidaturas`)

  log(`Login de teste no /admin: marta@${DEMO_EMAIL_DOMAIN} (editora) ou nelson@${DEMO_EMAIL_DOMAIN} (autor), palavra-passe "${password}"`)
  if (!admins) log(`Admin de teste: admin@${DEMO_EMAIL_DOMAIN}, mesma palavra-passe`)
}

// ---------------------------------------------------------------------------
if (process.env.DEMO_ACTION === 'limpar') await clean(payload)
else await load(payload)

try {
  await fetch(`${process.env.INTERNAL_APP_URL || 'http://localhost:3000'}/next/revalidate`, {
    method: 'POST',
    headers: { 'x-revalidate-secret': process.env.REVALIDATE_SECRET || '', 'content-type': 'application/json' },
    body: '{}',
  })
  log('Cache do site invalidada.')
} catch {
  payload.logger.warn('App não está a correr; a cache expira sozinha em até 1h.')
}
process.exit(0)
