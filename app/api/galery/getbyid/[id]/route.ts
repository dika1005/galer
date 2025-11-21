import { PrismaClient } from '../../../../generated/prisma'
import { ok, badRequest, serverError } from '../../../../lib/response'

declare global {
  // prevent multiple PrismaClients in dev
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined
}

const prisma: PrismaClient = globalThis.prisma ?? new PrismaClient()
if (process.env.NODE_ENV !== 'production') globalThis.prisma = prisma

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    // await params in Next.js 16+
    const resolvedParams = await params
    // try params.id first; if it's missing or not numeric, try to extract from the URL
    let idRaw: string | undefined = resolvedParams?.id
    if (!idRaw) {
      try {
        const url = new URL(_req.url)
        const parts = url.pathname.split('/').filter(Boolean)
        idRaw = parts[parts.length - 1]
      } catch {
        idRaw = undefined
      }
    }

    let id = Number(idRaw)
    if (!Number.isInteger(id)) {
      const m = typeof idRaw === 'string' ? idRaw.match(/(\d+)/) : null
      id = m ? parseInt(m[0], 10) : NaN
    }
    if (Number.isNaN(id)) return badRequest('Invalid id')

    const item = await prisma.gallery.findUnique({ where: { id } })
    if (!item) return badRequest('Not found')

    return ok(item)
  } catch {
    return serverError('Failed to fetch gallery item')
  }
}