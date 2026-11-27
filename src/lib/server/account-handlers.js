import 'server-only'

import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { HTTP_STATUS_CODES } from '@/lib/http-status-codes'
import {
  validateAccountPassword,
  validateAccountProfile,
} from '@/lib/account-validation'
import {
  getPublicUser,
  getTokenExpiration,
  SESSION_COOKIE_NAME,
} from '@/lib/server/auth-session'
import { requestBackend } from '@/lib/server/backend-client'

function jsonResponse(body, status = HTTP_STATUS_CODES.OK) {
  return NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  })
}

/** The browser only reaches same-origin endpoints; Bearer credentials stay server-side. */
export async function handleAccountUpdate(request, kind) {
  if (request.headers.get('origin') !== new URL(request.url).origin)
    return jsonResponse(
      { success: false, message: 'Origine de la requête non autorisée.' },
      HTTP_STATUS_CODES.FORBIDDEN,
    )
  if (
    request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !==
    'application/json'
  )
    return jsonResponse(
      { success: false, message: 'Une requête JSON est attendue.' },
      HTTP_STATUS_CODES.UNSUPPORTED_MEDIA_TYPE,
    )
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value
  if (!getTokenExpiration(token))
    return jsonResponse(
      { success: false, message: 'Votre session a expiré. Reconnectez-vous.' },
      HTTP_STATUS_CODES.UNAUTHORIZED,
    )
  let values
  try {
    values = await request.json()
  } catch {
    return jsonResponse(
      { success: false, message: 'La requête est invalide.' },
      HTTP_STATUS_CODES.BAD_REQUEST,
    )
  }
  const isPassword = kind === 'password'
  const errors = isPassword
    ? validateAccountPassword(values)
    : validateAccountProfile(values)
  if (Object.keys(errors).length > 0)
    return jsonResponse(
      { success: false, message: 'Vérifiez les champs du formulaire.', errors },
      HTTP_STATUS_CODES.BAD_REQUEST,
    )
  const body = isPassword
    ? {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      }
    : {
        ...(values.name !== undefined ? { name: values.name.trim() } : {}),
        ...(values.email !== undefined
          ? { email: values.email.trim().toLowerCase() }
          : {}),
      }
  const result = await requestBackend(`/auth/${kind}`, {
    method: 'PUT',
    body,
    token,
  })
  if (!result.ok) {
    if (result.code === 'INVALID_CURRENT_PASSWORD')
      return jsonResponse(
        {
          success: false,
          message: 'Le mot de passe actuel est incorrect.',
          errors: { currentPassword: 'Le mot de passe actuel est incorrect.' },
        },
        HTTP_STATUS_CODES.BAD_REQUEST,
      )
    if (result.status === HTTP_STATUS_CODES.CONFLICT)
      return jsonResponse(
        {
          success: false,
          message: 'Cette adresse email est déjà utilisée.',
          errors: { email: 'Cette adresse email est déjà utilisée.' },
        },
        HTTP_STATUS_CODES.CONFLICT,
      )
    if (
      result.status === HTTP_STATUS_CODES.UNAUTHORIZED ||
      result.status === HTTP_STATUS_CODES.NOT_FOUND
    )
      return jsonResponse(
        {
          success: false,
          message: 'Votre session n’est plus valide. Reconnectez-vous.',
        },
        HTTP_STATUS_CODES.UNAUTHORIZED,
      )
    if (result.status === HTTP_STATUS_CODES.BAD_REQUEST)
      return jsonResponse(
        {
          success: false,
          message:
            'Les informations saisies ne sont pas acceptées. Vérifiez-les.',
        },
        HTTP_STATUS_CODES.BAD_REQUEST,
      )
    if (result.status === HTTP_STATUS_CODES.FORBIDDEN)
      return jsonResponse(
        { success: false, message: 'Cette modification n’est pas autorisée.' },
        HTTP_STATUS_CODES.FORBIDDEN,
      )
    if (result.status === HTTP_STATUS_CODES.TOO_MANY_REQUESTS)
      return jsonResponse(
        {
          success: false,
          message: 'Trop de tentatives. Réessayez dans quelques instants.',
        },
        HTTP_STATUS_CODES.TOO_MANY_REQUESTS,
      )
    return jsonResponse(
      {
        success: false,
        message: 'Le service est momentanément indisponible. Réessayez.',
      },
      HTTP_STATUS_CODES.SERVICE_UNAVAILABLE,
    )
  }
  if (isPassword) return jsonResponse({ success: true })
  const user = getPublicUser(result.data?.user)
  if (!user)
    return jsonResponse(
      { success: false, message: 'Le service a renvoyé une réponse invalide.' },
      HTTP_STATUS_CODES.BAD_GATEWAY,
    )
  return jsonResponse({
    success: true,
    user: { ...user, email: result.data.user.email },
  })
}

export async function handleGetAccountProfile() {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value
  if (!getTokenExpiration(token))
    return jsonResponse(
      { success: false, message: 'Votre session a expiré. Reconnectez-vous.' },
      HTTP_STATUS_CODES.UNAUTHORIZED,
    )
  const result = await requestBackend('/auth/profile', { token })
  if (
    result.status === HTTP_STATUS_CODES.UNAUTHORIZED ||
    result.status === HTTP_STATUS_CODES.FORBIDDEN
  )
    return jsonResponse(
      {
        success: false,
        message: 'Votre session n’est plus valide. Reconnectez-vous.',
      },
      HTTP_STATUS_CODES.UNAUTHORIZED,
    )
  if (!result.ok)
    return jsonResponse(
      { success: false, message: 'Le profil n’a pas pu être actualisé.' },
      HTTP_STATUS_CODES.SERVICE_UNAVAILABLE,
    )
  const user = getPublicUser(result.data?.user)
  if (!user)
    return jsonResponse(
      { success: false, message: 'Le service a renvoyé un profil invalide.' },
      HTTP_STATUS_CODES.BAD_GATEWAY,
    )
  return jsonResponse({
    success: true,
    user: { ...user, email: result.data.user.email },
  })
}
