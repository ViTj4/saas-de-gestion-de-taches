import { redirect } from 'next/navigation'
import { ROUTES } from '@/lib/constants'
import { getCurrentUser } from '@/lib/server/auth-session'

export default async function GuestOnly({ children }) {
  const user = await getCurrentUser()
  if (user) redirect(ROUTES.dashboard)
  return children
}
