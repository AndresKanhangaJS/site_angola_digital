import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'
import { revalidateTag } from 'next/cache'

/**
 * Invalidação on-demand da cache de dados: quando algo muda no painel, as consultas
 * com a tag correspondente expiram e o site mostra o conteúdo novo no pedido seguinte.
 * Fora do runtime Next.js (CLI/seed) não há cache a invalidar.
 */
export function invalidate(tag: string) {
  try {
    revalidateTag(tag, { expire: 0 })
  } catch {
    /* executado fora do Next.js */
  }
}

export const revalidateTagAfterChange =
  (tag: string): CollectionAfterChangeHook =>
  ({ doc, req }) => {
    if (!req.context?.disableRevalidate) invalidate(tag)
    return doc
  }

export const revalidateTagAfterDelete =
  (tag: string): CollectionAfterDeleteHook =>
  ({ doc, req }) => {
    if (!req.context?.disableRevalidate) invalidate(tag)
    return doc
  }

export const revalidateGlobal =
  (tag: string): GlobalAfterChangeHook =>
  ({ doc, req }) => {
    if (!req.context?.disableRevalidate) invalidate(tag)
    return doc
  }
