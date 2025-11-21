import { NextResponse } from 'next/server'
import type { ApiResponse } from '../../lib/api/types'

function jsonResponse<T>(payload: ApiResponse<T>, status = 200) {
  return NextResponse.json(payload, { status })
}

export function ok<T>(data: T, meta?: Record<string, unknown>) {
  return jsonResponse<T>({ success: true, data, meta }, 200)
}

export function created<T>(data: T) {
  return jsonResponse<T>({ success: true, data }, 201)
}

export function badRequest(message = 'Bad request', code?: string, details?: unknown) {
  return jsonResponse<null>({ success: false, error: { message, code, details } }, 400)
}

export function unauthorized(message = 'Unauthorized', code?: string) {
  return jsonResponse<null>({ success: false, error: { message, code } }, 401)
}

export function conflict(message = 'Conflict', code?: string) {
  return jsonResponse<null>({ success: false, error: { message, code } }, 409)
}

export function serverError(message = 'Internal server error', details?: unknown) {
  return jsonResponse<null>({ success: false, error: { message, details } }, 500)
}