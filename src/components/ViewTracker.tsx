'use client'

import { useEffect } from 'react'

/** Conta uma visualização por sessão do navegador. Não usa cookies nem guarda dados pessoais. */
export function ViewTracker({ type, slug }: { type: 'post' | 'event'; slug: string }) {
  useEffect(() => {
    const key = `viewed:${type}:${slug}`
    try {
      if (sessionStorage.getItem(key)) return
      sessionStorage.setItem(key, '1')
    } catch {
      /* modo privado sem sessionStorage: conta na mesma */
    }
    const body = JSON.stringify({ type, slug })
    const sent = navigator.sendBeacon?.('/next/views', new Blob([body], { type: 'application/json' }))
    if (!sent) void fetch('/next/views', { method: 'POST', body, headers: { 'content-type': 'application/json' }, keepalive: true })
  }, [type, slug])
  return null
}
