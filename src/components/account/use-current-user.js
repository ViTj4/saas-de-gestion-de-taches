'use client'

import { useQuery } from '@tanstack/react-query'
import { CURRENT_USER_QUERY_KEY, fetchCurrentUser } from '@/lib/queries/account'

export default function useCurrentUser() {
  return useQuery({
    queryKey: CURRENT_USER_QUERY_KEY,
    queryFn: fetchCurrentUser,
  })
}
