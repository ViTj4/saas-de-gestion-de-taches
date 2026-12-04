import { HTTP_STATUS_CODES } from './http-status-codes.js'

/** Return whether this error belongs to session cleanup rather than business UI. */
export function handleSessionError(
  error,
  { expireSession, isSessionEnding, onFailure },
) {
  if (error?.status !== HTTP_STATUS_CODES.UNAUTHORIZED) return false
  if (!isSessionEnding()) expireSession().catch(onFailure)
  return true
}
