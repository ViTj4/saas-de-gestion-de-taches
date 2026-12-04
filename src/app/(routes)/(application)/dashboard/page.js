import { Suspense } from 'react'
import AuthLoading from '@/components/auth/AuthLoading'
import Dashboard from '@/components/dashboard/Dashboard'
import { requireCurrentUser } from '@/lib/server/auth-session'
import { getDateKey } from '@/lib/calendar-dates'

export const metadata = {
  title: 'Tableau de bord',
  robots: { index: false, follow: false },
}

async function AuthenticatedDashboard() {
  const user = await requireCurrentUser()
  return (
    <Dashboard user={user} initialMonth={getDateKey(new Date()).slice(0, 7)} />
  )
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <AuthenticatedDashboard />
    </Suspense>
  )
}
