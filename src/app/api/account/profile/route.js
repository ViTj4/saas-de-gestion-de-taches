import {
  handleAccountUpdate,
  handleGetAccountProfile,
} from '@/lib/server/account-handlers'

export async function PUT(request) {
  return handleAccountUpdate(request, 'profile')
}

export async function GET() {
  return handleGetAccountProfile()
}
