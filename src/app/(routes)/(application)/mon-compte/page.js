import { Suspense } from 'react'
import AuthLoading from '@/components/auth/AuthLoading'
import Account from '@/components/account/Account'
import { requireCurrentUser } from '@/lib/server/auth-session'

export const metadata = {
  title: 'Mon compte',
  robots: { index: false, follow: false },
}

async function AuthenticatedAccount() {
  const user = await requireCurrentUser()
  return <Account user={user} />
}

export default function AccountPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <AuthenticatedAccount />
    </Suspense>
  )
}
