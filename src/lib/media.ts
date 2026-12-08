import type { Media } from '@/payload-types'

export function youtubeThumb(id: string, quality: 'hq' | 'max' = 'hq') {
  return `https://i.ytimg.com/vi/${id}/${quality === 'max' ? 'maxresdefault' : 'hqdefault'}.jpg`
}

/** Devolve o objecto Media se a relação vier populada (depth ≥ 1). */
export function asMedia(value: unknown): Media | null {
  return value && typeof value === 'object' && 'url' in value ? (value as Media) : null
}

export function mediaUrl(media: Media | null, size?: 'thumb' | 'card' | 'large'): string | null {
  if (!media) return null
  const url = (size && media.sizes?.[size]?.url) || media.url || null
  return url ? toRelativeIfLocal(url) : null
}

/**
 * O Payload devolve URLs absolutos (com o domínio do site). Para ficheiros servidos pelo próprio site
 * usamos o caminho relativo: funciona em qualquer domínio e passa nas regras de imagens do Next.
 */
function toRelativeIfLocal(url: string): string {
  try {
    const u = new URL(url)
    if (u.pathname.startsWith('/api/media/file/')) return `${u.pathname}${u.search}`
  } catch {
    /* já é relativo */
  }
  return url
}

const dateFmt = new Intl.DateTimeFormat('pt-AO', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Africa/Luanda',
})
const dateTimeFmt = new Intl.DateTimeFormat('pt-AO', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Africa/Luanda',
})
export const formatDate = (d?: string | null) => (d ? dateFmt.format(new Date(d)) : '')
export const formatDateTime = (d?: string | null) => (d ? dateTimeFmt.format(new Date(d)) : '')

/** true se a data ainda não passou (avaliado no servidor, por pedido). */
export const isFuture = (d: string) => new Date(d).getTime() > Date.now()

/** "Episódio 4, publicado a 24 de novembro de 2026. Duração de 52 min." */
export function episodeMeta(n?: number | null, date?: string | null, minutes?: number | null): string {
  const published = date ? `publicado a ${formatDate(date)}` : ''
  let text = n ? `Episódio ${n}${published ? `, ${published}` : ''}` : published.replace(/^p/, 'P')
  if (text) text += '.'
  if (minutes) text += ` Duração de ${minutes} min.`
  return text.trim()
}
