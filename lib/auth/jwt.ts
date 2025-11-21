import { SignJWT, jwtVerify, type JWTPayload } from 'jose'

const encoder = new TextEncoder()

export type JwtPayload<T extends Record<string, unknown> = Record<string, unknown>> = T & {
  sub?: string
  iat?: number
  exp?: number
}

/** helper untuk mendapatkan secret sebagai Uint8Array, throw jika tidak dikonfigurasi */
function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET ?? ''
  if (!secret) throw new Error('JWT_SECRET not configured')
  return encoder.encode(secret)
}

/** tanda tangan token — payload bebas (hindari data sensitif), subject biasanya userId */
export async function signJwt<T extends Record<string, unknown>>(
  payload: T,
  subject: string | number,
  expiresIn = '7d'
): Promise<string> {
  return await new SignJWT(payload as Record<string, unknown>)
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(subject))
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(getSecret())
}

/** verifikasi token dan kembalikan payload ber-typing */
export async function verifyJwt<T extends Record<string, unknown> = Record<string, unknown>>(
  token: string
): Promise<JwtPayload<T>> {
  const { payload } = await jwtVerify(token, getSecret())
  // jose returns JWTPayload which is Record<string, unknown> | undefined fields
  return payload as JwtPayload<T>
}

/** ambil token dari header "Authorization: Bearer <token>" */
export function getTokenFromHeader(authHeader?: string): string | null {
  if (!authHeader) return null
  const parts = authHeader.split(' ')
  if (parts.length !== 2) return null
  const [scheme, token] = parts
  if (!/^Bearer$/i.test(scheme)) return null
  return token
}