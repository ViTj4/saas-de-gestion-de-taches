import { Suspense } from 'react'
import AuthLoading from '@/components/auth/AuthLoading'
import ProtectedApplication from '@/components/auth/ProtectedApplication'

export default function ApplicationRouteLayout({ children }) {
  return (
    <Suspense fallback={<AuthLoading />}>
      <ProtectedApplication>{children}</ProtectedApplication>
    </Suspense>
  )
}
