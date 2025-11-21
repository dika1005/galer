import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { PrismaClient } from '../../../generated/prisma'
import { created, badRequest, conflict, serverError } from '../../../lib/response'

declare global {
  // prevent multiple PrismaClients in dev
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined
}

const prisma: PrismaClient = globalThis.prisma ?? new PrismaClient()
if (process.env.NODE_ENV !== 'production') globalThis.prisma = prisma

type RegisterBody = {
  email?: string
  password?: string
  name?: string
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as RegisterBody

    const email = body.email?.trim()
    const password = body.password
    const name = body.name?.trim() ?? null

    if (!email || !password) return badRequest('email and password required')

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) return conflict('email already in use')

    const hashed = await bcrypt.hash(password, 10)
    const user = await prisma.user.create({
      data: { email, password: hashed, name },
      select: { id: true, email: true, name: true, createdAt: true, updatedAt: true },
    })

    return created(user)
  } catch (err) {
    // log error for debugging while using the variable to satisfy linter

    console.error(err)
    return serverError('Failed to register user')
  }
}