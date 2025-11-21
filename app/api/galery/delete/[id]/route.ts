import { PrismaClient } from '../../../../generated/prisma'
import { ok, badRequest, serverError } from '../../../../lib/response'
import { verifyJwt } from '../../../../../lib/auth/jwt'

declare global {
  // prevent multiple PrismaClients in dev
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined
}

const prisma: PrismaClient = globalThis.prisma ?? new PrismaClient()
if (process.env.NODE_ENV !== 'production') globalThis.prisma = prisma

function getTokenFromCookies(cookie: string | null): string | null {
  if (!cookie) return null
  const match = cookie.match(/(?:^|;\s*)auth_token=([^;]+)/)
  return match ? match[1] : null
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    // try parse token from body (clients may send token in body) without crashing
    let bodyToken: string | undefined
    try {
      const parsed = (await req.json()) as { token?: string } | null
      bodyToken = parsed?.token
    } catch {
      bodyToken = undefined
    }
    // also accept Authorization: Bearer <token>
    const authHeader = req.headers.get('authorization')
    let headerToken: string | null = null
    if (authHeader && authHeader.startsWith('Bearer ')) headerToken = authHeader.slice(7)

    const token = bodyToken ?? headerToken ?? getTokenFromCookies(req.headers.get('cookie'))
    if (!token) return badRequest('Authentication required')

    try {
      await verifyJwt(token)
    } catch {
      return badRequest('Invalid or expired token')
    }

    // await params in Next.js 16+
    const resolvedParams = await params
    // robust id parsing (support params or URL fallback)
    let idRaw: string | undefined = resolvedParams?.id
    if (!idRaw) {
      try {
        const url = new URL(req.url)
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

    await prisma.gallery.delete({ where: { id } })
    return ok({ message: 'Deleted' })
  } catch {
    return serverError('Failed to delete gallery item')
  }
}