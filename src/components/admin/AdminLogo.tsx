import Image from 'next/image'

/** Logótipo no ecrã de entrada do painel: o ícone oficial a cores sobre um quadrado claro (o do favicon). */
export default function AdminLogo() {
  return (
    <div className="ad-logo">
      <Image src="/icon.svg" alt="" width={64} height={64} unoptimized priority className="ad-logo__mark" />
      <div>
        <span className="ad-logo__name">Angola Digital</span>
        <span className="ad-logo__sub">Painel de conteúdos</span>
      </div>
    </div>
  )
}
