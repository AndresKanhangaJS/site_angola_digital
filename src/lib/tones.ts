/**
 * Pares fundo + tinta das cores da marca, com contraste verificado. Todas as páginas usam estes valores
 * (cartões, etiquetas, blocos), em vez de repetirem a combinação de classes à mão.
 * Os nomes de classe estão escritos por extenso para o Tailwind os encontrar.
 */
export const BLOCK = {
  sun: 'bg-sun text-on-sun',
  teal: 'bg-teal text-ground',
  ember: 'bg-ember text-ground',
  volt: 'bg-volt text-ink',
  flame: 'bg-flame text-ink',
  'deep-teal': 'bg-deep-teal text-ink',
  raise: 'bg-raise text-ink hover:bg-raise-2',
} as const

/** Barras de cor (traço no topo de cartões). */
export const BAR = {
  sun: 'bg-sun',
  teal: 'bg-teal',
  ember: 'bg-ember',
  volt: 'bg-volt',
  flame: 'bg-flame',
} as const

/** Ordem em que as cores se repetem em listas (equipa, passos dos formulários). */
export const CYCLE = [BLOCK.sun, BLOCK.teal, BLOCK.ember, BLOCK.volt] as const
