import Image from 'next/image'

/**
 * Marca do Angola Digital em uma só cor (herda `color`), com a geometria do ficheiro oficial
 * (kit de marca, logo-icone-*.svg): branca em fundo escuro, preta em fundo claro ou amarelo.
 * O viewBox é a área útil do desenho (709 x 660), sem a margem do ficheiro original.
 * A versão a cores não se usa aqui: o arco inferior termina quase preto e desaparece em fundo escuro.
 */
export function LogoMark({ className, title = 'Angola Digital' }: { className?: string; title?: string }) {
  return (
    <svg viewBox="71 70 709 660" className={className} role="img" aria-label={title} aria-hidden={title ? undefined : true}>
      <path d="M141 377.3A260 260 0 0 1 644.3 311.1" fill="none" stroke="currentColor" strokeWidth="140" strokeLinecap="round" />
      <path d="M644.3 488.9A260 260 0 0 1 187 549.1" fill="none" stroke="currentColor" strokeWidth="140" strokeLinecap="round" />
      <rect x="558" y="345" width="222" height="110" rx="55" fill="currentColor" />
    </svg>
  )
}

/**
 * Logótipo horizontal oficial. `onLight` escolhe a versão a cores (fundo claro); por omissão a branca
 * (fundo escuro). Ficheiros derivados do kit por scripts/build-brand-assets.mjs (cerca de 6 KB, 342x120,
 * para ecrãs 3x). O texto "ANGOLA DIGITAL" do SVG do kit é texto (Poppins), não curvas; por isso usa-se a
 * imagem e não o SVG, para o desenho não mudar em aparelhos sem essa letra.
 */
export function Wordmark({ className, onLight = false }: { className?: string; onLight?: boolean }) {
  return (
    <Image
      src={onLight ? '/brand/logo-horizontal-cor.webp' : '/brand/logo-horizontal-branco.webp'}
      alt=""
      width={342}
      height={120}
      priority={!onLight}
      unoptimized
      className={`w-auto ${className ?? 'h-10 md:h-12'}`}
    />
  )
}
