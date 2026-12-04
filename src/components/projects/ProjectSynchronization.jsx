'use client'

import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useApplicationState } from '@/components/ApplicationStateProvider'
import {
  DASHBOARD_QUERY_KEY,
  PROJECTS_QUERY_KEY,
  getProjectQueryKey,
} from '@/lib/queries/projects'
import {
  getProjectReconnectDelay,
  parseProjectChange,
} from '@/lib/project-sync'

const CHANGE_BATCH_DELAY_MS = 200

/** One stream per visible authenticated tab; no periodic resource reads. */
export default function ProjectSynchronization() {
  const queryClient = useQueryClient()
  const { sessionSignal, isSessionEnding, expireSession, userId } =
    useApplicationState()
  const [status, setStatus] = useState('connecting')
  useEffect(() => {
    let source = null
    let retryTimer = null
    let refreshTimer = null
    let stopped = false
    let attempts = 0
    let isRefreshing = false
    let shouldRefreshAll = false
    const pendingProjects = new Set()
    const hasProjectReaders = () =>
      queryClient
        .getQueryCache()
        .findAll({ queryKey: PROJECTS_QUERY_KEY, type: 'active' }).length > 0
    let hasActiveProjects = hasProjectReaders()
    const canConnect = () =>
      !stopped &&
      hasActiveProjects &&
      !sessionSignal.aborted &&
      !isSessionEnding() &&
      navigator.onLine &&
      document.visibilityState === 'visible'
    function disconnect() {
      if (source) {
        source.close()
        source = null
      }
      clearTimeout(retryTimer)
      retryTimer = null
      clearTimeout(refreshTimer)
      refreshTimer = null
      pendingProjects.clear()
      shouldRefreshAll = false
    }
    function scheduleRefresh() {
      if (!canConnect() || isRefreshing || refreshTimer !== null) return
      refreshTimer = setTimeout(async () => {
        refreshTimer = null
        if (!canConnect()) return
        const fullRefresh = shouldRefreshAll
        const projects = [...pendingProjects]
        shouldRefreshAll = false
        pendingProjects.clear()
        isRefreshing = true
        try {
          if (fullRefresh)
            await queryClient.invalidateQueries({
              queryKey: PROJECTS_QUERY_KEY,
            })
          else if (projects.length)
            await Promise.all([
              queryClient.invalidateQueries({
                queryKey: DASHBOARD_QUERY_KEY,
              }),
              queryClient.invalidateQueries({
                queryKey: PROJECTS_QUERY_KEY,
                exact: true,
              }),
              ...projects.map((projectId) =>
                queryClient.invalidateQueries({
                  queryKey: getProjectQueryKey(projectId),
                }),
              ),
            ])
        } catch {
          if (canConnect()) setStatus('refresh-error')
        } finally {
          isRefreshing = false
          // A notification arriving during a fetch must trigger a later snapshot.
          if (canConnect() && (shouldRefreshAll || pendingProjects.size))
            scheduleRefresh()
        }
      }, CHANGE_BATCH_DELAY_MS)
    }
    function connect() {
      if (!canConnect() || source) return
      if (typeof EventSource !== 'function') {
        setStatus('unsupported')
        return
      }
      const connection = new EventSource('/api/events/projects')
      source = connection
      connection.addEventListener('ready', () => {
        if (source !== connection || !canConnect()) return
        attempts = 0
        setStatus('connected')
        // Catch up after hidden/offline periods, reconnects and the initial subscription race.
        shouldRefreshAll = true
        scheduleRefresh()
      })
      connection.addEventListener('project-changed', (event) => {
        if (source !== connection || !canConnect()) return
        const change = parseProjectChange(event.data)
        if (!change) return
        // The local mutation already invalidates this browser's project cache when it settles.
        if (
          change.actorId === userId &&
          queryClient.isMutating({ mutationKey: PROJECTS_QUERY_KEY }) > 0
        )
          return
        pendingProjects.add(change.projectId)
        scheduleRefresh()
      })
      connection.addEventListener('session-expired', () => {
        if (source !== connection) return
        stopped = true
        disconnect()
        expireSession().catch(() => window.location.reload())
      })
      connection.onerror = () => {
        if (source !== connection) return
        connection.close()
        source = null
        if (!canConnect()) return
        setStatus('reconnecting')
        const delay = getProjectReconnectDelay(attempts)
        attempts += 1
        retryTimer = setTimeout(() => {
          retryTimer = null
          connect()
        }, delay)
      }
    }
    function handleActivity() {
      disconnect()
      if (canConnect()) connect()
      else if (!hasActiveProjects) setStatus('idle')
      else if (!navigator.onLine) setStatus('offline')
    }
    function stop() {
      stopped = true
      disconnect()
    }
    const unsubscribeCache = queryClient.getQueryCache().subscribe((event) => {
      if (
        ![
          'observerAdded',
          'observerRemoved',
          'observerOptionsUpdated',
        ].includes(event.type)
      )
        return
      const next = hasProjectReaders()
      if (next === hasActiveProjects) return
      hasActiveProjects = next
      handleActivity()
    })
    document.addEventListener('visibilitychange', handleActivity)
    window.addEventListener('online', handleActivity)
    window.addEventListener('offline', handleActivity)
    sessionSignal.addEventListener('abort', stop, { once: true })
    connect()
    return () => {
      stop()
      unsubscribeCache()
      document.removeEventListener('visibilitychange', handleActivity)
      window.removeEventListener('online', handleActivity)
      window.removeEventListener('offline', handleActivity)
      sessionSignal.removeEventListener('abort', stop)
    }
  }, [queryClient, sessionSignal, isSessionEnding, expireSession, userId])
  const messages = {
    reconnecting:
      'La synchronisation est interrompue. Reconnexion automatique en cours…',
    offline:
      'Vous êtes hors connexion. La synchronisation reprendra au retour du réseau.',
    'refresh-error':
      'Les données n’ont pas pu être actualisées. Réessayez ou revenez dans cet onglet.',
    unsupported:
      'La synchronisation automatique n’est pas disponible dans ce navigateur.',
  }
  if (!messages[status]) return null
  return (
    <p
      role='status'
      className='mx-auto w-full max-w-7xl px-4 py-3 text-sm leading-6 text-tag-gray-foreground sm:px-6'
    >
      {messages[status]}
    </p>
  )
}
