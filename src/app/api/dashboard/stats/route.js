import { handleGetDashboardStats } from '@/lib/server/dashboard-handlers'

export async function GET() {
  return handleGetDashboardStats()
}
