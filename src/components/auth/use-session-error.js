'use client'

import { useCallback } from 'react'
import { useApplicationState } from '@/components/ApplicationStateProvider'
import { handleSessionError } from '@/lib/session-errors'

export default function useSessionError() {
  const { expireSession, isSessionEnding } = useApplicationState()
  return useCallback(
    (error) =>
      handleSessionError(error, {
        expireSession,
        isSessionEnding,
        onFailure: () => window.location.reload(),
      }),
    [expireSession, isSessionEnding],
  )
}
