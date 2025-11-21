import { PrismaClient } from '../../../../generated/prisma'
import { ok, badRequest, serverError } from '../../../../lib/response'
import { verifyJwt } from '../../../../../lib/auth/jwt'
import fs from 'fs'
import path from 'path'

declare global {
  // prevent multiple PrismaClients in dev
  var prisma: PrismaClient | undefined
}

const prisma: PrismaClient = globalThis.prisma ?? new PrismaClient()
if (process.env.NODE_ENV !== 'production') globalThis.prisma = prisma

type UpdateBody = {
  imageUrl?: string
  name?: string
  description?: string | null
  token?: string
}

function getTokenFromCookies(cookie: string | null): string | null {
  if (!cookie) return null
  const match = cookie.match(/(?:^|;\s*)auth_token=([^;]+)/)
  return match ? match[1] : null
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const body = (await req.json()) as UpdateBody
    const token = body.token ?? getTokenFromCookies(req.headers.get('cookie'))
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

    const data: { imageUrl?: string; name?: string; description?: string | null } = {}
    if (body.imageUrl !== undefined) {
      let imageVal = body.imageUrl.trim()
      // if it's a data URL, save to public/uploads and substitute path
      if (imageVal && imageVal.startsWith('data:')) {
        try {
          const matches = imageVal.match(/^data:(image\/(png|jpeg|jpg|webp|gif));base64,(.+)$/)
          if (!matches) return badRequest('Unsupported image format')
          const ext = matches[2] === 'jpeg' ? 'jpg' : matches[2]
          const b64 = matches[3]
          const buffer = Buffer.from(b64, 'base64')

          const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
          await fs.promises.mkdir(uploadsDir, { recursive: true })
          const fileName = `${Date.now()}-${Math.random().toString(36).slice(2,9)}.${ext}`
          const filePath = path.join(uploadsDir, fileName)
          await fs.promises.writeFile(filePath, buffer)
          imageVal = `/uploads/${fileName}`
        } catch {
          return serverError('Failed to save uploaded image')
        }
      }
      data.imageUrl = imageVal
    }
    if (body.name !== undefined) data.name = body.name.trim()
    if (body.description !== undefined) data.description = body.description

    if (Object.keys(data).length === 0) {
      return badRequest('No fields provided to update')
    }
    const updated = await prisma.gallery.update({ where: { id }, data })
    return ok(updated)
  } catch {
    return serverError('Failed to update gallery item')
  }
}