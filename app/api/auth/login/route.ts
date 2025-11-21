import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { PrismaClient } from '../../../generated/prisma'
import { ok, badRequest, unauthorized, serverError } from '../../../lib/response'
import { signJwt } from '../../../../lib/auth/jwt'

declare global {
  var prisma: PrismaClient | undefined
}

const prisma: PrismaClient = globalThis.prisma ?? new PrismaClient()
if (process.env.NODE_ENV !== 'production') globalThis.prisma = prisma

type LoginBody = { email?: string; password?: string }

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as LoginBody
    const email = body.email?.trim()
    const password = body.password
    if (!email || !password) return badRequest('email and password required')

    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, name: true, password: true, createdAt: true },
    })
    if (!user) return unauthorized('invalid credentials')

    const valid = await bcrypt.compare(password, user.password)
    if (!valid) return unauthorized('invalid credentials')

    const token = await signJwt({ email: user.email, name: user.name ?? undefined }, user.id, '7d')

    const safeUser = { id: user.id, email: user.email, name: user.name, createdAt: user.createdAt }

    const res = NextResponse.json({ success: true, data: { user: safeUser } }, { status: 200 })
    res.cookies.set({
      name: 'auth_token',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    })

    return res
  } catch {
    return serverError('Failed to login')
  }
}