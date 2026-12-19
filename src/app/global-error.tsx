'use client'

/**
 * Último recurso: erro no próprio layout. Substitui a página inteira, por isso
 * leva o seu <html> e estilos inline (a folha de estilos do site pode não ter carregado).
 */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="pt-AO">
      <body
        style={{
          margin: 0,
          minHeight: '100svh',
          display: 'grid',
          placeItems: 'center',
          background: '#121212',
          color: '#f2f2ef',
          fontFamily: 'system-ui, sans-serif',
          padding: '2rem',
        }}
      >
        <div role="alert" style={{ maxWidth: '32rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 500, margin: 0 }}>Falhou a ligação.</h1>
          <p style={{ color: '#b9b4aa', lineHeight: 1.5 }}>
            Algo correu mal do nosso lado. Tente outra vez daqui a instantes.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              background: '#ffc23d',
              color: '#121212',
              border: 0,
              padding: '0.9rem 1.4rem',
              fontSize: '1rem',
              fontWeight: 500,
              cursor: 'pointer',
              minHeight: '44px',
            }}
          >
            Tentar de novo
          </button>
        </div>
      </body>
    </html>
  )
}
