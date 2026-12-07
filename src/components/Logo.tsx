import { useId } from 'react'

/**
 * Marca do Angola Digital (o anel), redesenhada em SVG a partir do logótipo.
 * Substituir pelo ficheiro original assim que estiver disponível.
 */
export function LogoMark({ className, title = 'Angola Digital' }: { className?: string; title?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label={title}>
      <defs>
        <linearGradient id={`${id}-warm`} x1="15" y1="0" x2="85" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFC93C" />
          <stop offset="0.55" stopColor="#F7931E" />
          <stop offset="1" stopColor="#E5352B" />
        </linearGradient>
        <linearGradient id={`${id}-teal`} x1="20" y1="60" x2="70" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1CC8B4" />
          <stop offset="1" stopColor="#0B2F38" />
        </linearGradient>
        <linearGradient id={`${id}-pill`} x1="70" y1="0" x2="94" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#9B3BE0" />
          <stop offset="1" stopColor="#3D9BFF" />
        </linearGradient>
      </defs>
      <path
        d="M20.1 52.6 A30 30 0 1 1 80 50"
        fill="none"
        stroke={`url(#${id}-warm)`}
        strokeWidth="13"
        strokeLinecap="round"
      />
      <path
        d="M25.4 67.2 A30 30 0 0 0 65 76"
        fill="none"
        stroke={`url(#${id}-teal)`}
        strokeWidth="13"
        strokeLinecap="round"
      />
      <rect x="70" y="44" width="24" height="12" rx="6" fill={`url(#${id}-pill)`} />
    </svg>
  )
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className ?? ''}`}>
      <LogoMark className="logo-spin h-8 w-8 shrink-0" title="" />
      <span className="text-[1.0625rem] font-medium tracking-[-0.01em]">Angola Digital</span>
    </span>
  )
}
