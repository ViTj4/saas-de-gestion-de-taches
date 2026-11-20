import { Suspense } from 'react'
import AuthLoading from '@/components/auth/AuthLoading'
import Dashboard from '@/components/dashboard/Dashboard'
import { requireCurrentUser } from '@/lib/server/auth-session'

export const metadata = {
  title: 'Tableau de bord',
  robots: { index: false, follow: false },
}

async function AuthenticatedDashboard() {
  const user = await requireCurrentUser()
  return <Dashboard user={user} />
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <AuthenticatedDashboard />
    </Suspense>
  )
}
