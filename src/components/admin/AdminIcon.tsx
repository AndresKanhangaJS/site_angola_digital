import Image from 'next/image'

/**
 * Ícone pequeno na navegação do painel: o ícone oficial a cores sobre um quadrado claro (o mesmo do
 * favicon, 1 KB). Em fundo escuro o arco inferior do ícone desaparece, por isso leva o seu quadrado.
 */
export default function AdminIcon() {
  return <Image src="/icon.svg" alt="Angola Digital" width={24} height={24} unoptimized className="ad-icon" />
}
