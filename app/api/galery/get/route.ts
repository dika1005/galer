import { PrismaClient } from '../../../generated/prisma'
import { ok, serverError } from '../../../lib/response'

declare global {
  // prevent multiple PrismaClients in dev
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined
}

const prisma: PrismaClient = globalThis.prisma ?? new PrismaClient()
if (process.env.NODE_ENV !== 'production') globalThis.prisma = prisma

export async function GET() {
  try {
    const items = await prisma.gallery.findMany({ orderBy: { createdAt: 'desc' } })
    return ok(items)
  } catch {
    return serverError('Failed to fetch gallery')
  }
}