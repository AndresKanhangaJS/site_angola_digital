/**
 * Sincronização de episódios a partir do feed RSS público do canal do YouTube.
 * Não precisa de chave de API (o feed devolve os 15 vídeos mais recentes).
 */
export type FeedVideo = {
  videoId: string
  title: string
  description: string
  publishedAt: string
}

const decode = (s: string) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')

const pick = (xml: string, tag: string) => {
  const m = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`))
  return m ? decode(m[1]!.trim()) : ''
}

export function parseYouTubeFeed(xml: string): FeedVideo[] {
  const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) ?? []
  return entries
    .map((entry) => ({
      videoId: pick(entry, 'yt:videoId'),
      title: pick(entry, 'title'),
      description: pick(entry, 'media:description'),
      publishedAt: pick(entry, 'published'),
    }))
    .filter((v) => /^[\w-]{11}$/.test(v.videoId))
}

export async function fetchChannelFeed(channelId: string): Promise<FeedVideo[]> {
  const res = await fetch(
    `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`,
    { signal: AbortSignal.timeout(10_000), cache: 'no-store' },
  )
  if (!res.ok) throw new Error(`YouTube feed respondeu ${res.status}`)
  return parseYouTubeFeed(await res.text())
}

/** Títulos do canal vêm muitas vezes em MAIÚSCULAS; passamos a frase normal. */
export function tidyTitle(title: string): string {
  const letters = title.replace(/[^A-Za-zÀ-ÿ]/g, '')
  const upper = letters.replace(/[^A-ZÀ-Þ]/g, '').length
  if (letters.length > 8 && upper / letters.length > 0.7) {
    const lower = title.toLocaleLowerCase('pt')
    return lower.charAt(0).toLocaleUpperCase('pt') + lower.slice(1)
  }
  return title
}

/** Primeiro parágrafo útil da descrição, para servir de resumo (máx. 400 chars). */
export function summarize(description: string): string {
  const para =
    description
      .split(/\n\s*\n/)
      .map((p) => p.replace(/\s+/g, ' ').trim())
      .find((p) => p.length > 40 && !p.startsWith('#') && !/^TECNOLOGIA DIGITAL PODCAST$/i.test(p)) ?? ''
  return para.length > 400 ? `${para.slice(0, 397).trimEnd()}...` : para
}

/** Extrai o ID de um URL do YouTube (watch?v=, youtu.be/, /live/, /shorts/, /embed/) ou aceita o ID directo. */
export function parseYouTubeId(input: string): string | null {
  const trimmed = input.trim()
  if (/^[\w-]{11}$/.test(trimmed)) return trimmed
  try {
    const url = new URL(trimmed)
    if (url.hostname === 'youtu.be') return url.pathname.slice(1, 12) || null
    if (url.hostname.endsWith('youtube.com')) {
      const v = url.searchParams.get('v')
      if (v) return v
      const m = url.pathname.match(/\/(?:embed|live|shorts)\/([\w-]{11})/)
      return m?.[1] ?? null
    }
  } catch {
    /* não é URL */
  }
  return null
}
