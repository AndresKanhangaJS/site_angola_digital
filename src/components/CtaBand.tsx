import type { CSSProperties } from 'react'

import { BLOCK } from '@/lib/tones'

type Props = {
  id: string
  title: React.ReactNode
  /** Cor do bloco. O botão dentro dele deve usar `.btn-dark` (sobre sun) ou `.btn-light` (sobre deep-teal). */
  tone?: 'sun' | 'deep-teal'
  /** Largura máxima do título, em caracteres, para ele quebrar bem. */
  titleWidth?: number
  className?: string
  children: React.ReactNode
}

/**
 * Faixa de chamada para a acção: bloco de cor inteiro, título no eixo e conteúdo à direita.
 * Usada no fim da página inicial, dos artigos e dos parceiros, com o mesmo espaçamento e o mesmo título.
 */
export function CtaBand({ id, title, tone = 'sun', titleWidth = 14, className = '', children }: Props) {
  return (
    <section aria-labelledby={id} className={`${BLOCK[tone]} py-12 md:py-16 ${className}`}>
      <div className="frame axis-grid gap-8">
        <h2 id={id} className="reveal t-sec" style={{ maxWidth: `${titleWidth}ch` } as CSSProperties}>
          {title}
        </h2>
        {children}
      </div>
    </section>
  )
}
