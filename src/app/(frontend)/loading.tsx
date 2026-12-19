/** Estado de carregamento entre páginas (as páginas são geradas por pedido). */
export default function Loading() {
  return (
    <div className="frame min-h-[60svh] pt-16 md:pt-28" role="status" aria-live="polite">
      <span className="sr-only">A carregar…</span>
      <div aria-hidden="true" className="h-3 w-40 bg-raise-2 motion-safe:animate-pulse" />
      <div aria-hidden="true" className="mt-6 h-24 max-w-3xl bg-raise motion-safe:animate-pulse md:h-40" />
    </div>
  )
}
