import { handleGetDashboard } from '@/lib/server/dashboard-handlers'

export async function GET() {
  return handleGetDashboard()
}
