import ApplicationLayout from '@/components/ApplicationLayout'
import { requireCurrentUser } from '@/lib/server/auth-session'

export default async function ProtectedApplication({ children }) {
  const user = await requireCurrentUser()
  return <ApplicationLayout user={user}>{children}</ApplicationLayout>
}
