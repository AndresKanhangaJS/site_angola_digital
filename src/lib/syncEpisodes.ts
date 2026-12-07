import type { Payload } from 'payload'

import { slugify } from './slugify'
import { fetchChannelFeed, summarize, tidyTitle } from './youtube'

/**
 * Importa vídeos novos do canal como episódios em RASCUNHO, para a equipa rever
 * (resumo, convidados, temas) antes de publicar. Vídeos já importados são ignorados.
 */
export async function syncEpisodesFromYouTube(
  payload: Payload,
  opts: { publish?: boolean; revalidate?: boolean } = {},
): Promise<{ created: number; skipped: number }> {
  const channelId = process.env.YOUTUBE_CHANNEL_ID
  if (!channelId) throw new Error('YOUTUBE_CHANNEL_ID não definido')

  const videos = await fetchChannelFeed(channelId)
  let created = 0
  let skipped = 0

  for (const video of videos) {
    const existing = await payload.count({
      collection: 'episodes',
      where: { youtubeId: { equals: video.videoId } },
    })
    if (existing.totalDocs > 0) {
      skipped++
      continue
    }
    const title = tidyTitle(video.title)
    await payload.create({
      collection: 'episodes',
      draft: !opts.publish,
      context: { disableRevalidate: !opts.revalidate },
      data: {
        title,
        slug: slugify(title),
        youtubeUrl: `https://www.youtube.com/watch?v=${video.videoId}`,
        summary: summarize(video.description) || title,
        publishedAt: video.publishedAt,
        _status: opts.publish ? 'published' : 'draft',
      },
    })
    created++
  }
  return { created, skipped }
}
