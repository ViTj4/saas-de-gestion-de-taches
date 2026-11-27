import { createRequestError, requestApi } from '@/lib/api-client'

export const CURRENT_USER_QUERY_KEY = Object.freeze(['account', 'profile'])

function isValidUser(user) {
  return (
    user &&
    typeof user.id === 'string' &&
    user.id.length > 0 &&
    typeof user.name  === 'string' &&
    typeof user.email === 'string'
  )
}

function requestAccount(path, options) {
  return requestApi(path, options, [
    'name',
    'email',
    'currentPassword',
    'newPassword',
  ])
}

export async function fetchCurrentUser({ signal }) {
  const result = await requestAccount('/api/account/profile', { signal })
  if (!isValidUser(result.user))
    throw createRequestError('Le service a renvoyé un profil invalide.')
  return {
    id   : result.user.id,
    name : result.user.name,
    email: result.user.email,
  }
}

export async function updateAccount(kind, values) {
  const result = await requestAccount(`/api/account/${kind}`, {
    method : 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body   : JSON.stringify(values),
  })
  if (kind === 'profile' && !isValidUser(result.user))
    throw createRequestError('Le service a renvoyé un profil invalide.')
  if (kind === 'profile')
    return {
      success: true,
      user   : {
        id   : result.user.id,
        name : result.user.name,
        email: result.user.email,
      },
    }
  return { success: true }
}
