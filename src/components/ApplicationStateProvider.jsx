'use client'

import {
  createContext,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { useStore } from 'zustand'
import AuthLoading from '@/components/auth/AuthLoading'
import { useToast } from '@/components/ToastProvider'
import { createQueryClient } from '@/lib/query-client'
import { CURRENT_USER_QUERY_KEY } from '@/lib/queries/account'
import { ROUTES } from '@/lib/constants'
import { createUiStore } from '@/stores/ui-store'

const ApplicationStateContext = createContext(null)

export function useApplicationState() {
  const context = useContext(ApplicationStateContext)
  if (!context)
    throw new Error('Application state requires ApplicationStateProvider.')
  return context
}

export function useUiStore(selector) {
  const { uiStore } = useApplicationState()
  return useStore(uiStore, selector)
}

/** The authenticated layout keys this provider by user ID, isolating accounts. */
export default function ApplicationStateProvider({ user, children }) {
  const [state] = useState(() => {
    const queryClient = createQueryClient()
    queryClient.setQueryData(CURRENT_USER_QUERY_KEY, user)
    return { queryClient, uiStore: createUiStore() }
  })
  const [sessionController] = useState(() => new AbortController())
  const isSessionEndingRef = useRef(false)
  const cleanupTimerRef = useRef(null)
  useEffect(() => {
    // Strict Mode replays effects; defer disposal so its next setup can cancel it.
    clearTimeout(cleanupTimerRef.current)
    isSessionEndingRef.current = false
    return () => {
      isSessionEndingRef.current = true
      cleanupTimerRef.current = setTimeout(() => {
        sessionController.abort()
        state.queryClient.clear()
        state.uiStore.getState().reset()
      }, 0)
    }
  }, [state, sessionController])
  const { notifyOnNextPage } = useToast()
  const isSessionEnding = useCallback(() => isSessionEndingRef.current, [])
  const clearSessionState = useCallback(async () => {
    isSessionEndingRef.current = true
    sessionController.abort()
    await state.queryClient.cancelQueries()
    state.queryClient.clear()
    state.uiStore.getState().reset()
  }, [state, sessionController])
  const expireSession = useCallback(async () => {
    if (isSessionEndingRef.current) return
    await clearSessionState()
    notifyOnNextPage({
      type: 'info',
      message: 'Votre session a expiré. Reconnectez-vous.',
    })
    window.location.replace(ROUTES.signIn)
  }, [clearSessionState, notifyOnNextPage])

  return (
    <ApplicationStateContext.Provider
      value={{
        queryClient: state.queryClient,
        uiStore: state.uiStore,
        sessionSignal: sessionController.signal,
        userId: user.id,
        clearSessionState,
        expireSession,
        isSessionEnding,
      }}
    >
      <QueryClientProvider client={state.queryClient}>
        <Suspense fallback={<AuthLoading />}>{children}</Suspense>
      </QueryClientProvider>
    </ApplicationStateContext.Provider>
  )
}
