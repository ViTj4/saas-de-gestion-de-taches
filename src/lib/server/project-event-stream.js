import 'server-only'

import { getSessionToken } from '@/lib/server/project-http'
import { HTTP_STATUS_CODES } from '@/lib/http-status-codes'

const CONNECT_TIMEOUT_MS = 10000
const STREAM_HEADERS = Object.freeze({
  'Content-Type': 'text/event-stream; charset=utf-8',
  'Cache-Control': 'no-store, no-transform',
  'X-Accel-Buffering': 'no',
})

function expiredSessionStream() {
  // EventSource does not expose HTTP error statuses; this terminal event carries no private data.
  return new Response('event: session-expired\ndata: {}\n\n', {
    headers: STREAM_HEADERS,
  })
}

export async function handleProjectEventStream(request) {
  const origin = request.headers.get('origin')
  if (
    (origin && origin !== new URL(request.url).origin) ||
    request.headers.get('sec-fetch-site') === 'cross-site'
  )
    return new Response(null, { status: HTTP_STATUS_CODES.FORBIDDEN })
  const token = await getSessionToken()
  if (!token) return expiredSessionStream()
  const upstreamController = new AbortController()
  const abort = () => upstreamController.abort()
  request.signal.addEventListener('abort', abort, { once: true })
  if (request.signal.aborted) abort()
  const timeout = setTimeout(abort, CONNECT_TIMEOUT_MS)
  try {
    const baseUrl = process.env.BACKEND_URL || 'http://127.0.0.1:8000'
    const url = new URL(`${baseUrl.replace(/\/$/, '')}/events/projects`)
    if (!['http:', 'https:'].includes(url.protocol))
      throw new Error('Invalid backend protocol.')
    const upstream = await fetch(url, {
      headers: {
        Accept: 'text/event-stream',
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
      redirect: 'error',
      signal: upstreamController.signal,
    })
    clearTimeout(timeout)
    if (
      !upstream.ok ||
      !upstream.body ||
      !upstream.headers.get('content-type')?.startsWith('text/event-stream')
    ) {
      await upstream.body?.cancel()
      request.signal.removeEventListener('abort', abort)
      abort()
      if (upstream.status === HTTP_STATUS_CODES.UNAUTHORIZED)
        return expiredSessionStream()
      return new Response(null, {
        status: HTTP_STATUS_CODES.SERVICE_UNAVAILABLE,
      })
    }
    const reader = upstream.body.getReader()
    let isClosed = false
    function cleanup() {
      request.signal.removeEventListener('abort', abort)
      abort()
    }
    // Pull only when the downstream consumer is ready, keeping buffering bounded.
    const stream = new ReadableStream({
      async pull(controller) {
        try {
          const result = await reader.read()
          if (isClosed) return
          if (result.done) {
            isClosed = true
            cleanup()
            controller.close()
          } else controller.enqueue(result.value)
        } catch {
          if (isClosed) return
          isClosed = true
          cleanup()
          if (request.signal.aborted) controller.close()
          else
            controller.error(new Error('Project synchronization interrupted.'))
        }
      },
      async cancel() {
        isClosed = true
        cleanup()
        try {
          await reader.cancel()
        } catch (error) {
          if (error.name !== 'AbortError')
            console.warn('Project event stream cancellation failed.')
        }
      },
    })
    return new Response(stream, { headers: STREAM_HEADERS })
  } catch {
    clearTimeout(timeout)
    request.signal.removeEventListener('abort', abort)
    abort()
    return new Response(null, { status: HTTP_STATUS_CODES.SERVICE_UNAVAILABLE })
  }
}
