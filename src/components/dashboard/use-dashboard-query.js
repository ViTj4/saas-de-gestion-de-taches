'use client'

import useSessionError from '@/components/auth/use-session-error'
import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { DASHBOARD_QUERY_KEY } from '@/lib/queries/projects'
import { HTTP_STATUS_CODES } from '@/lib/http-status-codes'

export default function useDashboardQuery(name, queryFn) {
  const handleSessionError = useSessionError()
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
