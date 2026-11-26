import 'server-only'

import { HTTP_STATUS_CODES } from '@/lib/http-status-codes'

const BACKEND_TIMEOUT_MS = 10000

/** The backend address and Bearer token never enter the browser bundle. */
export async function requestBackend(
  path,
  { method = 'GET', body, token } = {},
) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), BACKEND_TIMEOUT_MS)
  try {
    const baseUrl = process.env.BACKEND_URL || 'http://127.0.0.1:8000'
    const url = new URL(`${baseUrl.replace(/\/$/, '')}${path}`)
    if (!['http:', 'https:'].includes(url.protocol))
      return { ok: false, status: HTTP_STATUS_CODES.SERVICE_UNAVAILABLE }
    const response = await fetch(url, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      cache: 'no-store',
      redirect: 'error',
      signal: controller.signal,
    })
    const payload = await response.json()
    if (
      !payload ||
      typeof payload !== 'object' ||
      typeof payload.success !== 'boolean'
    )
      return { ok: false, status: HTTP_STATUS_CODES.BAD_GATEWAY }
    return {
      ok: response.ok && payload.success,
      status: response.status,
      data: payload.data,
      code: payload.error,
    }
  } catch {
    // Network, timeout and malformed upstream responses must not expose credentials.
    return { ok: false, status: HTTP_STATUS_CODES.SERVICE_UNAVAILABLE }
  } finally {
    clearTimeout(timeout)
  }
}
