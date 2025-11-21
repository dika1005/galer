import { ok, badRequest, serverError } from '../../../lib/response';
import { PrismaClient } from '../../../generated/prisma';
import { verifyJwt } from '../../../../lib/auth/jwt';
import fs from 'fs'
import path from 'path'

declare global {
  // avoid multiple PrismaClient in dev
  var prisma: PrismaClient | undefined
}

const prisma: PrismaClient = globalThis.prisma ?? new PrismaClient()
if (process.env.NODE_ENV !== 'production') globalThis.prisma = prisma

type CreateBody = {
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

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as CreateBody

    // ambil token dari body dulu, jika tidak ada fallback ke cookie
    const token = body.token ?? getTokenFromCookies(req.headers.get('cookie'))
    if (!token) return badRequest('Authentication required')

    try {
      await verifyJwt(token)
    } catch {
      return badRequest('Invalid or expired token')
    }

    const imageUrl = body.imageUrl?.trim()
    const name = body.name?.trim()
    const description = body.description?.trim() ?? null

    if (!imageUrl && !name) return badRequest('image and name are required')

    let storedImagePath = imageUrl
    // if client sent a data URL (base64), save it to public/uploads and store the path
    if (imageUrl && imageUrl.startsWith('data:')) {
      try {
        const matches = imageUrl.match(/^data:(image\/(png|jpeg|jpg|webp|gif));base64,(.+)$/)
        if (!matches) return badRequest('Unsupported image format')
        const ext = matches[2] === 'jpeg' ? 'jpg' : matches[2]
        const b64 = matches[3]
        const buffer = Buffer.from(b64, 'base64')

        const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
        await fs.promises.mkdir(uploadsDir, { recursive: true })
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2,9)}.${ext}`
        const filePath = path.join(uploadsDir, fileName)
        await fs.promises.writeFile(filePath, buffer)
        // store a web-accessible path
        storedImagePath = `/uploads/${fileName}`
      } catch {
        return serverError('Failed to save uploaded image')
      }
    }

    if (!storedImagePath || !name) return badRequest('image and name are required')

    const gallery = await prisma.gallery.create({
      data: { imageUrl: storedImagePath!, name, description },
    })

    return ok(gallery)
  } catch (err: unknown) {
    console.error('POST /api/galery/post error:', err)
    return serverError('Failed to create gallery item')
  }
}

// usage example (paste into your route handler)
// const body = (await req.json()) as { token?: string } | null
// const token = body?.token ?? (() => {
//   const c = req.headers.get('cookie') ?? ''
//   const m = c.match(/(?:^|;\s*)auth_token=([^;]+)/)
//   return m ? m[1] : null
// })()

// if (!token) return badRequest('Authentication required')
// try {
//   await verifyJwt(token)
// } catch {
//   return badRequest('Invalid or expired token')
// }