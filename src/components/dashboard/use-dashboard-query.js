'use client'

import { useApplicationState } from '@/components/ApplicationStateProvider'

import { useCallback, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { DASHBOARD_QUERY_KEY } from '@/lib/queries/projects'
import { HTTP_STATUS_CODES } from '@/lib/http-status-codes'

export default function useDashboardQuery(name, queryFn) {
  const { expireSession, isSessionEnding } = useApplicationState()
  const handleSessionError = useCallback(
    (error) => {
      if (error?.status !== HTTP_STATUS_CODES.UNAUTHORIZED) return false
      if (!isSessionEnding())
        expireSession().catch(() => window.location.reload())
      return true
    },
    [expireSession, isSessionEnding],
  )
  const query = useQuery({ queryKey: [...DASHBOARD_QUERY_KEY, name], queryFn })
  useEffect(() => {
    handleSessionError(query.error)
  }, [query.error, handleSessionError])
  const isAccessDenied = [
    HTTP_STATUS_CODES.UNAUTHORIZED,
    HTTP_STATUS_CODES.FORBIDDEN,
  ].includes(query.error?.status)
  return { ...query, data: isAccessDenied ? undefined : query.data }
}
