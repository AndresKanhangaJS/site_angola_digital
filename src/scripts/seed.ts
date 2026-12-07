/**
 * Seed de desenvolvimento: só conteúdo REAL.
 *  - importa os episódios publicados no canal do YouTube (feed RSS público) e publica-os;
 *  - cria categorias base.
 * Não cria utilizadores: o primeiro utilizador é criado no ecrã /admin e fica administrador.
 *
 *   docker compose exec app pnpm seed
 */
import { getPayload } from 'payload'

import config from '../payload.config'
import { syncEpisodesFromYouTube } from '../lib/syncEpisodes'
import { slugify } from '../lib/slugify'

const CATEGORIES = [
  'Desenvolvimento de Software',
  'Cloud e Infraestrutura',
  'Cibersegurança',
  'Dados e IA',
  'Telecomunicações e Conectividade',
  'Fintech',
  'Startups e Empreendedorismo',
  'Carreiras em TI',
  'Governança Digital',
  'Soberania Digital',
]

const payload = await getPayload({ config })
const context = { disableRevalidate: true }

for (const title of CATEGORIES) {
  const slug = slugify(title)
  const { totalDocs } = await payload.count({ collection: 'categories', where: { slug: { equals: slug } } })
  if (!totalDocs) await payload.create({ collection: 'categories', data: { title, slug }, context })
}
payload.logger.info(`Categorias: ${CATEGORIES.length} garantidas`)

const result = await syncEpisodesFromYouTube(payload, { publish: true })
payload.logger.info(`Episódios do YouTube: ${result.created} criados, ${result.skipped} já existiam`)

// Numera os episódios por ordem de publicação (se ainda não tiverem número).
const all = await payload.find({ collection: 'episodes', sort: 'publishedAt', limit: 500, draft: true })
let n = 1
for (const ep of all.docs) {
  if (!ep.episodeNumber) {
    await payload.update({ collection: 'episodes', id: ep.id, data: { episodeNumber: n }, context })
  }
  n++
}

// A app Next.js tem a sua própria cache: pedimos-lhe que a invalide.
try {
  const res = await fetch(`${process.env.INTERNAL_APP_URL || 'http://localhost:3000'}/next/revalidate`, {
    method: 'POST',
    headers: { 'x-revalidate-secret': process.env.REVALIDATE_SECRET || '', 'content-type': 'application/json' },
    body: '{}',
  })
  payload.logger.info(`Cache do site: ${res.ok ? 'invalidada' : `falhou (${res.status})`}`)
} catch {
  payload.logger.warn('App não está a correr; a cache do site expira sozinha em até 1h.')
}

payload.logger.info('Seed concluído.')
process.exit(0)
