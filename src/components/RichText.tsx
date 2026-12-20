import { RichText as LexicalRichText, defaultJSXConverters, LinkJSXConverter } from '@payloadcms/richtext-lexical/react'
import type { JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import type { DefaultNodeTypes, SerializedBlockNode, SerializedLinkNode } from '@payloadcms/richtext-lexical'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import Image from 'next/image'

import { LiteYouTube } from '@/components/LiteYouTube'
import { asMedia, mediaUrl } from '@/lib/media'
import { parseYouTubeId } from '@/lib/youtube'

type Block =
  | { blockType: 'callout'; tone?: 'info' | 'tip' | 'warning'; title?: string | null; text: string }
  | { blockType: 'codeSnippet'; language?: string | null; code: string }
  | { blockType: 'youtubeVideo'; url: string; caption?: string | null }

type Node = DefaultNodeTypes | SerializedBlockNode<Block>

const TONE_LABEL = { info: 'Nota', tip: 'Dica', warning: 'Atenção' } as const

/** Ligações a páginas do site (artigos, episódios, eventos) escolhidas no editor. */
function internalDocToHref({ linkNode }: { linkNode: SerializedLinkNode }): string {
  const doc = linkNode.fields.doc
  const value = doc?.value
  const slug = typeof value === 'object' && value && 'slug' in value ? String(value.slug) : null
  if (!slug) return '#'
  const base = { posts: '/blog', episodes: '/episodios', events: '/eventos' }[doc!.relationTo as string]
  return base ? `${base}/${encodeURIComponent(slug)}` : '#'
}

const converters: JSXConvertersFunction<Node> = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...defaultJSXConverters,
  ...LinkJSXConverter({ internalDocToHref }),
  // Imagem com legenda, servida pelo optimizador do Next.
  upload: ({ node }) => {
    const media = asMedia(node.value)
    const src = mediaUrl(media, 'large')
    if (!media || !src) return null
    const size = media.sizes?.large
    const caption = (node.fields as { caption?: string } | undefined)?.caption
    return (
      <figure className="prose-figure">
        <Image
          src={src}
          alt={media.alt || ''}
          width={size?.width || media.width || 1600}
          height={size?.height || media.height || 900}
          sizes="(min-width: 1024px) 40rem, 100vw"
        />
        {(caption || media.credit) && (
          <figcaption>
            {caption}
            {caption && media.credit ? ' ' : ''}
            {media.credit && <span className="credit">Foto: {media.credit}</span>}
          </figcaption>
        )}
      </figure>
    )
  },
  blocks: {
    callout: ({ node }) => {
      const { tone = 'info', title, text } = node.fields as Extract<Block, { blockType: 'callout' }>
      return (
        <aside className="callout" data-tone={tone}>
          <strong>{title || TONE_LABEL[tone]}</strong>
          <p>{text}</p>
        </aside>
      )
    },
    codeSnippet: ({ node }) => {
      const { language, code } = node.fields as Extract<Block, { blockType: 'codeSnippet' }>
      return (
        <pre data-language={language && language !== 'text' ? language : undefined} tabIndex={0}>
          <code>{code}</code>
        </pre>
      )
    },
    youtubeVideo: ({ node }) => {
      const { url, caption } = node.fields as Extract<Block, { blockType: 'youtubeVideo' }>
      const id = parseYouTubeId(url)
      if (!id) return null
      return (
        <figure className="prose-figure">
          <LiteYouTube id={id} title={caption || 'Vídeo do YouTube'} kind="vídeo" />
          {caption && <figcaption>{caption}</figcaption>}
        </figure>
      )
    },
  },
})

/** Converte o JSON do editor em React, sem HTML cru e por isso sem XSS por injecção de markup. */
export function RichText({ data, className }: { data: unknown; className?: string }) {
  if (!data || typeof data !== 'object') return null
  return (
    <LexicalRichText
      data={data as SerializedEditorState}
      converters={converters}
      className={`prose-ad ${className ?? ''}`}
    />
  )
}
