import { LogoMark } from '../Logo'

/** Logótipo no ecrã de entrada do painel. */
export default function AdminLogo() {
  return (
    <div className="ad-logo">
      <LogoMark className="ad-logo__mark" title="" />
      <div>
        <span className="ad-logo__name">Angola Digital</span>
        <span className="ad-logo__sub">Painel de conteúdos</span>
      </div>
    </div>
  )
}
