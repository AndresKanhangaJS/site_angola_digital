import { getPayloadClient } from '@/lib/payload'

export const dynamic = 'force-dynamic'

/** Verificação de saúde para o Docker/monitorização: app + base de dados. */
export async function GET() {
  try {
    const payload = await getPayloadClient()
    await payload.count({ collection: 'users', overrideAccess: true })
    return Response.json({ status: 'ok' }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return Response.json({ status: 'error' }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }
}
