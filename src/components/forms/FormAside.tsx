const TONES = ['bg-sun text-on-sun', 'bg-teal text-ground', 'bg-ember text-ground', 'bg-volt text-ink'] as const

/** Passos numerados, cada um com um quadrado da cor da marca. */
export function Steps({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h2 className="eyebrow font-sans">{title}</h2>
      <ol className="mt-5 space-y-5">
        {items.map((text, i) => (
          <li key={text} className="flex gap-4">
            <span aria-hidden="true" className={`grid h-9 w-9 shrink-0 place-items-center font-display text-xl ${TONES[i % TONES.length]}`}>
              {i + 1}
            </span>
            <span className="pt-1">{text}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** Lista de etiquetas (áreas de actuação, temas). */
export function Chips({ title, items }: { title: string; items: readonly string[] }) {
  return (
    <div>
      <h2 className="eyebrow font-sans">{title}</h2>
      <ul className="mt-5 flex flex-wrap gap-2">
        {items.map((label) => (
          <li key={label} className="bg-raise-2 px-3 py-1.5 text-sm">
            {label}
          </li>
        ))}
      </ul>
    </div>
  )
}
