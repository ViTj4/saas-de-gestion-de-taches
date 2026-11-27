import { handleSearchProjectUsers } from '@/lib/server/project-handlers'

export async function GET(request) {
  return handleSearchProjectUsers(request)
}
