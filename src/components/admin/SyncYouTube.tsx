'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

type State = { kind: 'idle' } | { kind: 'busy' } | { kind: 'done'; text: string } | { kind: 'error'; text: string }

/**
 * Botão da lista de Episódios: vai buscar ao canal os vídeos que ainda não estão no painel
 * e cria-os como rascunhos. A mesma importação corre sozinha de hora a hora.
 */
export default function SyncYouTube() {
  const router = useRouter()
  const [state, setState] = useState<State>({ kind: 'idle' })

  async function sync() {
    setState({ kind: 'busy' })
    try {
      const res = await fetch('/api/episodes/sync-youtube', { method: 'POST', credentials: 'include' })
      const data = (await res.json().catch(() => ({}))) as { created?: number; skipped?: number; error?: string }
      if (!res.ok) throw new Error(data.error || `Erro ${res.status}`)
      const n = data.created ?? 0
      setState({
        kind: 'done',
        text: n === 0 ? 'Está tudo em dia: não há vídeos novos no canal.' : `${n} ${n === 1 ? 'vídeo novo entrou' : 'vídeos novos entraram'} como rascunho.`,
      })
      router.refresh()
    } catch (err) {
      setState({ kind: 'error', text: err instanceof Error ? err.message : 'Não foi possível falar com o YouTube.' })
    }
  }

  return (
    <div className="ad-sync">
      <button type="button" className="ad-sync__btn" onClick={sync} disabled={state.kind === 'busy'}>
        <svg viewBox="0 0 24 24" aria-hidden="true" className={state.kind === 'busy' ? 'ad-sync__spin' : undefined}>
          <path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3M18 3v4h-4M6 21v-4h4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {state.kind === 'busy' ? 'A procurar no YouTube…' : 'Sincronizar com o YouTube'}
      </button>
      <p className="ad-sync__hint" role="status" data-kind={state.kind}>
        {state.kind === 'done' || state.kind === 'error'
          ? state.text
          : 'Importa os vídeos novos do canal como rascunhos. Também corre sozinho de hora a hora.'}
      </p>
    </div>
  )
}
