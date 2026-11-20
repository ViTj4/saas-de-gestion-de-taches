import { handleAuthentication } from '@/lib/server/auth-handlers'

export async function POST(request) {
  return handleAuthentication(request, 'register')
}
