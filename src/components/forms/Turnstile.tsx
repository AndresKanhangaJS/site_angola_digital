'use client'

import Script from 'next/script'
import { useEffect } from 'react'

declare global {
  interface Window {
    turnstile?: { reset: (widget?: string | HTMLElement) => void }
  }
}

/**
 * Widget Cloudflare Turnstile (anti-bot sem puzzles). Injecta o campo
 * "cf-turnstile-response" no formulário; a verificação real é feita no servidor.
 * Os tokens são de uso único: \`resetKey\` muda a cada resposta do servidor e pede um token novo.
 */
export function Turnstile({ resetKey }: { resetKey?: unknown }) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
  useEffect(() => {
    if (resetKey) window.turnstile?.reset()
  }, [resetKey])
  if (!siteKey) return null
  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive" />
      <div className="cf-turnstile min-h-[65px]" data-sitekey={siteKey} data-theme="dark" data-language="pt" />
    </>
  )
}
