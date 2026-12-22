import { useId } from 'react'

type Common = {
  name: string
  label: string
  hint?: string
  error?: string
  required?: boolean
}

/** Campo com label, dica e erro ligados por aria-describedby. */
export function Field({
  name,
  label,
  hint,
  error,
  required,
  as = 'input',
  children,
  ...rest
}: Common & {
  as?: 'input' | 'textarea' | 'select'
  children?: React.ReactNode
} & React.InputHTMLAttributes<HTMLInputElement> &
  React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId()
  const describedBy = [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(' ') || undefined
  const props = {
    id,
    name,
    required,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
  }
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {!required && <span className="font-normal text-muted"> (opcional)</span>}
      </label>
      {as === 'textarea' ? (
        <textarea {...props} {...(rest as React.TextareaHTMLAttributes<HTMLTextAreaElement>)} />
      ) : as === 'select' ? (
        <select {...props} defaultValue={(rest as { defaultValue?: string }).defaultValue ?? ''}>
          {children}
        </select>
      ) : (
        <input {...props} {...(rest as React.InputHTMLAttributes<HTMLInputElement>)} />
      )}
      {hint && (
        <p id={`${id}-hint`} className="hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="error">
          {error}
        </p>
      )}
    </div>
  )
}

/** Campo-armadilha para bots: invisível e fora da ordem de tabulação. */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Não preencha este campo
        <input type="text" name="contact_hp" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  )
}

export function Consent({ error }: { error?: string }) {
  const id = useId()
  return (
    <div>
      <label className="flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          name="consent"
          required
          className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-sun)]"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
        />
        <span>
          Aceito que o Angola Digital guarde estes dados para analisar o meu pedido, conforme a{' '}
          <a href="/privacidade" className="link" target="_blank" rel="noopener noreferrer">
            política de privacidade<span className="sr-only"> (abre num novo separador)</span>
          </a>
          .
        </span>
      </label>
      {error && (
        <p id={`${id}-err`} className="mt-2 text-sm text-error">
          {error}
        </p>
      )}
    </div>
  )
}
