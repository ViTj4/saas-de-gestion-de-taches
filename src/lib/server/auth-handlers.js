import 'server-only'

import { NextResponse } from 'next/server'
import { validateAuthCredentials } from '@/lib/auth-validation'
import {
  getPublicUser,
  getSessionCookieOptions,
  getTokenExpiration,
  SESSION_COOKIE_NAME,
} from '@/lib/server/auth-session'
import { requestBackend } from '@/lib/server/backend-client'

const UNAVAILABLE_MESSAGE =
  'Le service d’authentification est momentanément indisponible. Réessayez.'

function jsonResponse(body, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  })
}

function hasTrustedOrigin(request) {
  // SameSite cookies alone do not prevent login CSRF.
  return request.headers.get('origin') === new URL(request.url).origin
}

function getBackendFailure(result, mode) {
  if (result.status === 401)
    return { message: 'Email ou mot de passe incorrect.', status: 401 }
  if (result.status === 409 && result.code === 'EMAIL_ALREADY_EXISTS') {
    return {
      message: 'Cette adresse email est déjà utilisée.',
      errors: { email: 'Cette adresse email est déjà utilisée.' },
      status: 409,
    }
  }
  if (result.status === 400) {
    return {
      message:
        mode === 'register'
          ? 'Vérifiez votre adresse email et les règles du mot de passe.'
          : 'Vérifiez votre adresse email et votre mot de passe.',
      status: 400,
    }
  }
  if (result.status === 429)
    return {
      message: 'Trop de tentatives. Réessayez dans quelques instants.',
      status: 429,
    }
  return { message: UNAVAILABLE_MESSAGE, status: 503 }
}

export async function handleAuthentication(request, mode) {
  if (!hasTrustedOrigin(request))
    return jsonResponse(
      { success: false, message: 'Origine de la requête non autorisée.' },
      403,
    )
  const contentType = request.headers
    .get('content-type')
    ?.split(';')[0]
    .trim()
    .toLowerCase()
  if (contentType !== 'application/json')
    return jsonResponse(
      { success: false, message: 'Une requête JSON est attendue.' },
      415,
    )
  let credentials
  try {
    credentials = await request.json()
  } catch {
    return jsonResponse(
      { success: false, message: 'La requête est invalide.' },
      400,
    )
  }
  const errors = validateAuthCredentials(credentials, mode)
  if (Object.keys(errors).length > 0)
    return jsonResponse(
      { success: false, message: 'Vérifiez les champs du formulaire.', errors },
      400,
    )
  const result = await requestBackend(`/auth/${mode}`, {
    method: 'POST',
    body: { email: credentials.email.trim(), password: credentials.password },
  })
  if (!result.ok) {
    const { status, ...failure } = getBackendFailure(result, mode)
    return jsonResponse({ success: false, ...failure }, status)
  }
  const token = result.data?.token
  const expires = getTokenExpiration(token)
  if (!expires || !getPublicUser(result.data?.user))
    return jsonResponse({ success: false, message: UNAVAILABLE_MESSAGE }, 502)
  const response = jsonResponse({ success: true })
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    ...getSessionCookieOptions(),
    expires,
  })
  return response
}

export async function handleLogout(request) {
  if (!hasTrustedOrigin(request))
    return jsonResponse(
      { success: false, message: 'Origine de la requête non autorisée.' },
      403,
    )
  const response = jsonResponse({ success: true })
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    ...getSessionCookieOptions(),
    expires: new Date(0),
    maxAge: 0,
  })
  return response
}
