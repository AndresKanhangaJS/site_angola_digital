import type { Payload } from 'payload'

import { escapeHtml } from './escapeHtml'

/**
 * Retenção de dados pessoais das submissões (sugestões de temas e candidaturas).
 *
 * Regras (configuráveis no painel, em Definições do site → Retenção de dados):
 *  - desligada por omissão; quando ligada, apaga o que tiver mais de N meses;
 *  - só entra quem ainda não foi aproveitado (estados Nova, Em análise, Rejeitada, Arquivada). "Aprovada" nunca é apagada;
 *  - cada registo pode ser marcado "Manter" e fica de fora;
 *  - NUNCA se apaga sem aviso: primeiro a equipa recebe um email (e vê o aviso no painel) e só passados `warnDays`
 *    dias o registo é apagado. Se o email falhar, não se apaga nada.
 */
export type RetentionSettings = { enabled: boolean; months: number; warnDays: number }

export const RETENTION_DEFAULTS: RetentionSettings = { enabled: false, months: 12, warnDays: 30 }

/** Estados que podem ser apagados. "Aprovada" fica de fora porque o registo ainda serve (convidado ou tema aproveitado). */
export const ELIGIBLE_STATUSES = ['new', 'reviewing', 'rejected', 'archived'] as const

/** Máximo apagado por corrida: uma configuração enganada nunca esvazia a tabela de uma vez. */
export const MAX_DELETIONS_PER_RUN = 100
const MAX_WARNINGS_PER_RUN = 200

const COLLECTIONS = [
  { slug: 'topic-suggestions', label: 'Sugestão de tema', titleOf: (d: Record<string, unknown>) => String(d.topic ?? '') },
  { slug: 'guest-applications', label: 'Candidatura de convidado', titleOf: (d: Record<string, unknown>) => String(d.fullName ?? '') },
] as const

const DAY = 24 * 60 * 60 * 1000

const clamp = (n: unknown, min: number, max: number, fallback: number) => {
  // Campo vazio no painel chega como null/'': usa o valor por omissão (Number(null) seria 0, que viraria 1 mês).
  if (n === null || n === undefined || n === '') return fallback
  const v = Number(n)
  return Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback
}

/** Lê o grupo "retention" das definições, com limites sensatos e valores por omissão. */
export function readRetentionSettings(global: unknown): RetentionSettings {
  const r = ((global ?? {}) as { retention?: Partial<RetentionSettings> | null }).retention ?? {}
  return {
    enabled: r.enabled === true,
    months: clamp(r.months, 1, 60, RETENTION_DEFAULTS.months),
    warnDays: clamp(r.warnDays, 1, 180, RETENTION_DEFAULTS.warnDays),
  }
}

export function addMonths(date: Date, months: number): Date {
  const d = new Date(date)
  d.setUTCMonth(d.getUTCMonth() + months)
  return d
}

/** Data em que o registo passa a poder ser apagado. */
export const deadlineFor = (createdAt: string | Date, months: number) => addMonths(new Date(createdAt), months)

const fmtDate = (d: Date) =>
  new Intl.DateTimeFormat('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Africa/Luanda' }).format(d)

type Doc = { createdAt?: string | null; status?: string | null; retentionHold?: boolean | null; retentionWarnedAt?: string | null }

/** Texto mostrado no painel, dentro de cada registo, a dizer o que vai acontecer-lhe. */
export function retentionInfo(doc: Doc, settings: RetentionSettings, now = new Date()): string {
  if (!settings.enabled) return 'Limpeza automática desligada: este registo fica guardado até ser apagado à mão.'
  if (doc.status === 'approved') return 'Aprovada: não é apagada automaticamente.'
  if (doc.retentionHold) return 'Marcada para manter: não será apagada automaticamente.'
  if (!doc.createdAt) return ''
  const deadline = deadlineFor(doc.createdAt, settings.months)
  if (doc.retentionWarnedAt) {
    const eraseOn = new Date(Math.max(deadline.getTime(), new Date(doc.retentionWarnedAt).getTime() + settings.warnDays * DAY))
    return `A equipa já foi avisada. Será apagada a partir de ${fmtDate(eraseOn)}, salvo se marcar "Manter".`
  }
  if (deadline <= now) return 'Já passou o prazo de conservação: a equipa vai ser avisada e o registo apagado ao fim do período de aviso.'
  return `Será apagada automaticamente a partir de ${fmtDate(deadline)} (a equipa é avisada ${settings.warnDays} dias antes).`
}

/** Se o "Manter" for retirado, o registo volta a ser avisado antes de ser apagado. */
export function resetWarningWhenHoldRemoved<T extends Record<string, unknown>>(data: T, originalDoc?: Doc | null): T {
  if (originalDoc?.retentionHold && data.retentionHold === false) return { ...data, retentionWarnedAt: null }
  return data
}

const notHeld = { or: [{ retentionHold: { equals: false } }, { retentionHold: { exists: false } }] }
const eligible = { status: { in: [...ELIGIBLE_STATUSES] } }

/** Registos já avisados e não apagados nem mantidos (para o aviso no painel). */
export async function countPendingDeletion(payload: Payload, settings: RetentionSettings): Promise<number> {
  if (!settings.enabled) return 0
  let total = 0
  for (const c of COLLECTIONS) {
    const r = await payload.count({
      collection: c.slug,
      where: { and: [eligible, notHeld, { retentionWarnedAt: { exists: true } }] },
      overrideAccess: true,
    })
    total += r.totalDocs
  }
  return total
}

export type RetentionResult = { skipped?: string; warned: number; deleted: number; emailFailed?: boolean }

export async function runRetention(payload: Payload, now = new Date()): Promise<RetentionResult> {
  const settings = readRetentionSettings(await payload.findGlobal({ slug: 'site-settings', depth: 0, overrideAccess: true }))
  if (!settings.enabled) return { skipped: 'desligada', warned: 0, deleted: 0 }

  const deleteBefore = addMonths(now, -settings.months).toISOString()
  // Entra na janela de aviso `warnDays` dias antes do prazo.
  const warnBefore = new Date(addMonths(now, -settings.months).getTime() + settings.warnDays * DAY).toISOString()
  const warnedBefore = new Date(now.getTime() - settings.warnDays * DAY).toISOString()

  // 1) Avisar
  const toWarn: { slug: (typeof COLLECTIONS)[number]['slug']; label: string; ids: (number | string)[]; lines: string[] }[] = []
  for (const c of COLLECTIONS) {
    const found = await payload.find({
      collection: c.slug,
      where: { and: [eligible, notHeld, { createdAt: { less_than: warnBefore } }, { retentionWarnedAt: { exists: false } }] },
      limit: MAX_WARNINGS_PER_RUN,
      depth: 0,
      sort: 'createdAt',
      overrideAccess: true,
    })
    if (found.docs.length) {
      toWarn.push({
        slug: c.slug,
        label: c.label,
        ids: found.docs.map((d) => d.id),
        lines: found.docs.map((d) => `${c.label}: ${c.titleOf(d as unknown as Record<string, unknown>) || '(sem título)'} (recebida em ${fmtDate(new Date(d.createdAt))})`),
      })
    }
  }

  let warned = 0
  let emailFailed = false
  if (toWarn.length) {
    const lines = toWarn.flatMap((w) => w.lines)
    const to = (process.env.NOTIFY_EMAILS || '').split(',').map((s) => s.trim()).filter(Boolean)
    if (to.length) {
      const base = (process.env.SITE_URL || '').replace(/\/+$/, '')
      try {
        await payload.sendEmail({
          to,
          subject: `[Angola Digital] ${lines.length} registo(s) vão ser apagados dentro de ${settings.warnDays} dias`,
          html:
            `<h2>Limpeza automática de dados</h2>` +
            `<p>Os registos abaixo passaram o prazo de ${settings.months} meses e serão <strong>apagados daqui a ${settings.warnDays} dias</strong>, ` +
            `a não ser que os marque como "Manter" ou lhes dê seguimento (estado "Aprovada").</p>` +
            `<ul>${lines.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}</ul>` +
            `<p><a href="${escapeHtml(base)}/admin">Abrir o painel</a></p>`,
        })
      } catch (err) {
        payload.logger.error({ err }, 'Falha ao enviar o aviso de limpeza de dados; nada foi apagado')
        emailFailed = true
      }
    } else {
      payload.logger.warn('Limpeza de dados: NOTIFY_EMAILS vazio, o aviso fica só no painel.')
    }
    if (!emailFailed) {
      for (const w of toWarn) {
        await payload.update({
          collection: w.slug,
          where: { id: { in: w.ids } },
          data: { retentionWarnedAt: now.toISOString() },
          overrideAccess: true,
          depth: 0,
        })
        warned += w.ids.length
      }
    }
  }

  // 2) Apagar: só o que já passou o prazo E foi avisado há pelo menos `warnDays` dias
  let deleted = 0
  for (const c of COLLECTIONS) {
    const due = await payload.find({
      collection: c.slug,
      where: { and: [eligible, notHeld, { createdAt: { less_than: deleteBefore } }, { retentionWarnedAt: { less_than: warnedBefore } }] },
      limit: Math.max(0, MAX_DELETIONS_PER_RUN - deleted),
      depth: 0,
      overrideAccess: true,
    })
    if (!due.docs.length) continue
    await payload.delete({ collection: c.slug, where: { id: { in: due.docs.map((d) => d.id) } }, overrideAccess: true, depth: 0 })
    deleted += due.docs.length
  }
  if (deleted || warned) payload.logger.info(`Limpeza de dados: ${warned} avisado(s), ${deleted} apagado(s).`)
  return { warned, deleted, ...(emailFailed ? { emailFailed } : {}) }
}
