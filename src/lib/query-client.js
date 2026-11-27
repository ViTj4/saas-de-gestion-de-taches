import { QueryClient } from '@tanstack/react-query'
import { HTTP_STATUS_CODES } from '@/lib/http-status-codes'

const DEFAULT_STALE_TIME_MS = 60000

/** QueryClient is the library API; application logic does not define custom classes. */
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: DEFAULT_STALE_TIME_MS,
        retry: (failureCount, error) =>
          failureCount < 1 &&
          (!error.status ||
            error.status >= HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR),
      },
      mutations: { retry: false, gcTime: 0 },
    },
  })
}
