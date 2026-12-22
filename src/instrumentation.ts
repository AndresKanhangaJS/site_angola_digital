/**
 * Corre uma vez quando o servidor Next arranca. Em produção, pára logo o processo se o ambiente for inválido
 * (chaves de teste, segredos curtos, endereço localhost), em vez de arrancar e falhar só no primeiro pedido.
 * O Next apenas regista os erros lançados aqui, por isso a saída é explícita: o contentor reinicia e o erro vê-se nos logs.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  const { assertProductionEnv } = await import('./lib/env')
  try {
    assertProductionEnv()
  } catch (err) {
    console.error(err instanceof Error ? err.message : err)
    process.exit(1)
  }
  // Uma versão nova da app tem scripts e ações com outros nomes: o HTML antigo guardado no Cloudflare
  // ficaria a apontar para ficheiros que já não existem.
  if (process.env.NODE_ENV === 'production') {
    const { purgeCdn } = await import('./lib/cdn')
    purgeCdn()
  }
}
