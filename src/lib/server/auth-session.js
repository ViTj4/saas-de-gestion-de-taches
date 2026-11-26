import 'server-only'

import { HTTP_STATUS_CODES } from '@/lib/http-status-codes'

import { cache } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { ROUTES } from '@/lib/constants'
import { requestBackend } from '@/lib/server/backend-client'

export const SESSION_COOKIE_NAME = 'abricot_session'
const MAX_TOKEN_LENGTH = 3800

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  }
}

/** Decode expiry only; authorization always relies on the backend's signature check. */
export function getTokenExpiration(token) {
  if (
    typeof token !== 'string' ||
    token.length > MAX_TOKEN_LENGTH ||
    !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token)
  )
    return null
  try {
    const payload = JSON.parse(
      Buffer.from(token.split('.')[1], 'base64').toString('utf8'),
    )
    if (!Number.isFinite(payload.exp)) return null
    const expires = new Date(payload.exp * 1000)
    return Number.isFinite(expires.getTime()) && expires.getTime() > Date.now()
      ? expires
      : null
  } catch {
    return null
  }
}

export function getPublicUser(user) {
  if (
    !user ||
    typeof user.id !== 'string' ||
    !user.id ||
    typeof user.email !== 'string'
  )
    return null
  return { id: user.id, name: typeof user.name === 'string' ? user.name : '' }
}

// React cache deduplicates layout/page checks only within the current server render.
export const getCurrentUser = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value
  if (!token) return null
  // Expiration is checked at request time, never during partial prefetching.
  await connection()
  if (!getTokenExpiration(token)) return null
  const result = await requestBackend('/auth/profile', { token })
  if (
    result.status === HTTP_STATUS_CODES.UNAUTHORIZED ||
    result.status === HTTP_STATUS_CODES.FORBIDDEN
  )
    return null
  if (!result.ok)
    throw new Error(
      'Le service d’authentification est momentanément indisponible.',
    )
  const user = getPublicUser(result.data?.user)
  if (!user)
    throw new Error(
      'Le service d’authentification a renvoyé un profil invalide.',
    )
  return { ...user, email: result.data.user.email }
})

export async function requireCurrentUser() {
  const user = await getCurrentUser()
  if (!user) redirect(ROUTES.signIn)
  return user
}
