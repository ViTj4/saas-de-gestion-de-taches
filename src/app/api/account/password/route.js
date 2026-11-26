import { handleAccountUpdate } from '@/lib/server/account-handlers'

export async function PUT(request) {
  return handleAccountUpdate(request, 'password')
}
