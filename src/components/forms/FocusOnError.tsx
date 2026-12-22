'use client'

import { useEffect } from 'react'

import type { FormState } from '@/lib/formSchemas'

/**
 * Depois de um envio com erros, leva o foco ao primeiro campo inválido: quem usa teclado ou leitor de ecrã
 * fica logo onde tem de corrigir (sem isto o foco perdia-se quando o botão ficava desativado a enviar).
 */
export function FocusOnError({ state }: { state: FormState }) {
  useEffect(() => {
    if (state.status !== 'error') return
    const field = document.querySelector<HTMLElement>('form [aria-invalid="true"]')
    field?.focus()
  }, [state])
  return null
}
