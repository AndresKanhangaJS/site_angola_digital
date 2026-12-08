import { sql } from '@payloadcms/db-postgres'
import type { Field } from 'payload'

/**
 * Contador de visualizações. Só o servidor o altera (rota /next/views, com SQL atómico).
 * Ninguém o edita no painel: ao guardar um artigo, o valor actual na base de dados mantém-se.
 */
export const viewsField: Field = {
  name: 'views',
  label: 'Visualizações',
  type: 'number',
  defaultValue: 0,
  index: true,
  access: { create: () => false, update: () => false },
  hooks: {
    // Ao publicar um rascunho antigo, o valor guardado nele está desactualizado.
    // Lemos sempre o contador actual da tabela principal para não perder visitas.
    beforeChange: [
      async ({ collection, originalDoc, req, value }) => {
        const id = originalDoc?.id
        if (!id || !collection) return value ?? 0
        const table = sql.raw(collection.slug === 'events' ? 'events' : 'posts')
        const res = (await req.payload.db.drizzle.execute(sql`SELECT views FROM ${table} WHERE id = ${id}`)) as {
          rows?: { views: string | number | null }[]
        }
        return Number(res.rows?.[0]?.views ?? 0)
      },
    ],
  },
  admin: {
    position: 'sidebar',
    readOnly: true,
    description: 'Conta uma visita por pessoa em cada sessão. Robôs e motores de busca ficam de fora.',
  },
}
