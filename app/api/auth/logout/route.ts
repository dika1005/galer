import { NextResponse } from 'next/server'
import { ok } from '../../../lib/response'

export async function POST() {
  const res = NextResponse.json({ success: true, data: { message: 'Logged out' } }, { status: 200 })
  res.cookies.set({
    name: 'auth_token',
    value: '',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  })
  return res
}