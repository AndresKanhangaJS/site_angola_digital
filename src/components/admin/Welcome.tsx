import Link from 'next/link'
import { sql } from '@payloadcms/db-postgres'
import type { Payload, TypedUser } from 'payload'

import { getPayloadClient } from '@/lib/payload'
import { countPendingDeletion, readRetentionSettings } from '@/lib/retention'

type Props = { payload?: Payload; user?: TypedUser | null }

const ADMIN = '/admin/collections'

function greeting(date = new Date()) {
  const h = Number(new Intl.DateTimeFormat('pt-PT', { hour: 'numeric', hour12: false, timeZone: 'Africa/Luanda' }).format(date))
  if (h < 12) return 'Bom dia'
  if (h < 19) return 'Boa tarde'
  return 'Boa noite'
}

const fmt = (n: number) => n.toLocaleString('pt-PT')

/** Painel de boas-vindas: o que precisa de atenção e o que as pessoas mais estão a ver. */
export default async function Welcome(props: Props) {
  const payload = props.payload ?? (await getPayloadClient())
  const user = props.user
  const firstName = (user && 'name' in user && typeof user.name === 'string' ? user.name : '').split(' ')[0]

  const count = (collection: 'topic-suggestions' | 'guest-applications' | 'posts' | 'events', where: object) =>
    payload.count({ collection, where: where as never, overrideAccess: true }).then((r) => r.totalDocs)

  const retention = readRetentionSettings(await payload.findGlobal({ slug: 'site-settings', depth: 0, overrideAccess: true }))
  const [topics, guests, drafts, topPosts, topEvents, pendingDeletion] = await Promise.all([
    count('topic-suggestions', { status: { equals: 'new' } }),
    count('guest-applications', { status: { equals: 'new' } }),
    count('posts', { _status: { equals: 'draft' } }),
    payload.find({
      collection: 'posts',
      where: { _status: { equals: 'published' } },
      sort: '-views',
      limit: 5,
      depth: 0,
      overrideAccess: true,
      select: { title: true, views: true },
    }),
    payload.find({
      collection: 'events',
      where: { _status: { equals: 'published' } },
      sort: '-views',
      limit: 5,
      depth: 0,
      overrideAccess: true,
      select: { title: true, views: true },
    }),
    countPendingDeletion(payload, retention),
  ])

  const totals = (await payload.db.drizzle.execute(
    sql`SELECT (SELECT COALESCE(SUM(views), 0) FROM posts) + (SELECT COALESCE(SUM(views), 0) FROM events) AS total`,
  )) as { rows?: { total: string | number }[] }
  const totalViews = Number(totals.rows?.[0]?.total ?? 0)

  const tiles = [
    { tone: 'sun', n: topics, label: topics === 1 ? 'sugestão de tema por ler' : 'sugestões de temas por ler', href: `${ADMIN}/topic-suggestions?where[status][equals]=new` },
    { tone: 'teal', n: guests, label: guests === 1 ? 'candidatura nova' : 'candidaturas novas', href: `${ADMIN}/guest-applications?where[status][equals]=new` },
    { tone: 'ember', n: drafts, label: drafts === 1 ? 'artigo em rascunho' : 'artigos em rascunho', href: `${ADMIN}/posts?where[_status][equals]=draft` },
    { tone: 'volt', n: totalViews, label: 'visualizações em artigos e eventos', href: `${ADMIN}/posts?sort=-views` },
  ]

  return (
    <section className="ad-welcome" aria-labelledby="ad-welcome-title">
      <div className="ad-welcome__head">
        <div>
          <h1 id="ad-welcome-title" className="ad-welcome__title">
            {greeting()}
            {firstName ? `, ${firstName}` : ''}
          </h1>
          <p className="ad-welcome__lead">Aqui fica o que precisa de atenção e o que as pessoas andam a ler.</p>
        </div>
        <div className="ad-welcome__actions">
          <Link className="ad-btn ad-btn--sun" href={`${ADMIN}/posts/create`}>
            Escrever artigo
          </Link>
          <Link className="ad-btn" href={`${ADMIN}/events/create`}>
            Criar evento
          </Link>
          <Link className="ad-btn" href={`${ADMIN}/episodes`}>
            Episódios
          </Link>
        </div>
      </div>

      {pendingDeletion > 0 && (
        <p className="ad-notice" role="status">
          <strong>
            {pendingDeletion === 1 ? '1 registo vai ser apagado' : `${fmt(pendingDeletion)} registos vão ser apagados`}
          </strong>{' '}
          dentro de {retention.warnDays} dias (limpeza automática de dados).{' '}
          <Link href={`${ADMIN}/topic-suggestions?where[retentionWarnedAt][exists]=true`}>Ver sugestões</Link> ·{' '}
          <Link href={`${ADMIN}/guest-applications?where[retentionWarnedAt][exists]=true`}>Ver candidaturas</Link>. Marque
          &ldquo;Manter&rdquo; nos que quer guardar.
        </p>
      )}

      <ul className="ad-tiles">
        {tiles.map((t) => (
          <li key={t.tone}>
            <Link className={`ad-tile ad-tile--${t.tone}`} href={t.href}>
              <span className="ad-tile__n">{fmt(t.n)}</span>
              <span className="ad-tile__label">{t.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="ad-ranks">
        <Ranking
          title="Artigos mais lidos"
          empty="Ainda não há leituras registadas."
          items={topPosts.docs.map((d) => ({ id: d.id, title: d.title, views: d.views ?? 0, href: `${ADMIN}/posts/${d.id}` }))}
          all={`${ADMIN}/posts?sort=-views`}
          tone="sun"
        />
        <Ranking
          title="Eventos mais vistos"
          empty="Ainda não há visitas registadas."
          items={topEvents.docs.map((d) => ({ id: d.id, title: d.title, views: d.views ?? 0, href: `${ADMIN}/events/${d.id}` }))}
          all={`${ADMIN}/events?sort=-views`}
          tone="teal"
        />
      </div>
    </section>
  )
}

function Ranking({
  title,
  items,
  empty,
  all,
  tone,
}: {
  title: string
  items: { id: number | string; title: string; views: number; href: string }[]
  empty: string
  all: string
  tone: 'sun' | 'teal'
}) {
  const max = Math.max(1, ...items.map((i) => i.views))
  const shown = items.filter((i) => i.views > 0)
  return (
    <div className="ad-rank">
      <div className="ad-rank__head">
        <h2 className="ad-rank__title">{title}</h2>
        <Link href={all} className="ad-rank__all">
          Ver todos
        </Link>
      </div>
      {shown.length === 0 ? (
        <p className="ad-rank__empty">{empty}</p>
      ) : (
        <ol className="ad-rank__list">
          {shown.map((i, n) => (
            <li key={i.id}>
              <Link href={i.href} className="ad-rank__item">
                <span className="ad-rank__pos">{n + 1}</span>
                <span className="ad-rank__body">
                  <span className="ad-rank__name">{i.title}</span>
                  <span className="ad-rank__bar" aria-hidden="true">
                    <span className={`ad-rank__fill ad-rank__fill--${tone}`} style={{ width: `${(i.views / max) * 100}%` }} />
                  </span>
                </span>
                <span className="ad-rank__views">{fmt(i.views)}</span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
