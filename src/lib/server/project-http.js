import 'server-only'

import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { HTTP_STATUS_CODES } from '@/lib/http-status-codes'
import {
  SESSION_COOKIE_NAME,
  getTokenExpiration,
} from '@/lib/server/auth-session'
import { isValidId } from '@/lib/project-data'

export function jsonResponse(body, status = HTTP_STATUS_CODES.OK) {
  return NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  })
}
export async function getSessionToken() {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value
  return getTokenExpiration(token) ? token : null
}
export function unauthorizedResponse() {
  return jsonResponse(
    { success: false, message: 'Votre session a expiré. Reconnectez-vous.' },
    HTTP_STATUS_CODES.UNAUTHORIZED,
  )
}
export function failureResponse(result, message) {
  if (result.status === HTTP_STATUS_CODES.UNAUTHORIZED)
    return unauthorizedResponse()
  if (result.status === HTTP_STATUS_CODES.NOT_FOUND)
    return jsonResponse(
      { success: false, message: 'La ressource demandée est introuvable.' },
      HTTP_STATUS_CODES.NOT_FOUND,
    )
  if (result.status === HTTP_STATUS_CODES.FORBIDDEN)
    return jsonResponse(
      { success: false, message: 'Cette opération n’est pas autorisée.' },
      HTTP_STATUS_CODES.FORBIDDEN,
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
  if (result.status === HTTP_STATUS_CODES.TOO_MANY_REQUESTS)
    return jsonResponse(
      {
        success: false,
        message: 'Trop de tentatives. Réessayez dans quelques instants.',
      },
      HTTP_STATUS_CODES.TOO_MANY_REQUESTS,
    )
  return jsonResponse(
    { success: false, message },
    HTTP_STATUS_CODES.SERVICE_UNAVAILABLE,
  )
}

/** Shared write boundary; backend permissions remain authoritative. */
export async function readProjectActionRequest(
  request,
  { projectId, taskId, hasBody = true },
) {
  if (request.headers.get('origin') !== new URL(request.url).origin)
    return {
      response: jsonResponse(
        { success: false, message: 'Origine de la requête non autorisée.' },
        HTTP_STATUS_CODES.FORBIDDEN,
      ),
    }
  const token = await getSessionToken()
  if (!token) return { response: unauthorizedResponse() }
  if (!isValidId(projectId) || (taskId !== undefined && !isValidId(taskId)))
    return {
      response: jsonResponse(
        { success: false, message: 'Ressource introuvable.' },
        HTTP_STATUS_CODES.NOT_FOUND,
      ),
    }
  if (!hasBody) return { token }
  if (
    request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !==
    'application/json'
  )
    return {
      response: jsonResponse(
        { success: false, message: 'Une requête JSON est attendue.' },
        HTTP_STATUS_CODES.UNSUPPORTED_MEDIA_TYPE,
      ),
    }
  try {
    const values = await request.json()
    if (!values || typeof values !== 'object' || Array.isArray(values))
      throw new Error('Invalid JSON body.')
    return { token, values }
  } catch {
    return {
      response: jsonResponse(
        { success: false, message: 'La requête est invalide.' },
        HTTP_STATUS_CODES.BAD_REQUEST,
      ),
    }
  }
}
