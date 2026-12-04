import { Suspense } from 'react'
import AuthLoading from '@/components/auth/AuthLoading'
import GuestOnly from '@/components/auth/GuestOnly'
import AuthForm from '@/components/auth/AuthForm'
import AuthLayout from '@/components/auth/AuthLayout'
import Link from '@/components/Link'
import { ROUTES } from '@/lib/constants'

export const metadata = {
  title: 'Inscription',
  robots: { index: false, follow: false },
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <GuestOnly>
        <AuthLayout
          title='Inscription'
          imageSrc='/images/register.jpg'
          footer={
            <>
              <span>Déjà inscrit ?</span>
              <Link size='compact' href={ROUTES.signIn}>
                Se connecter
              </Link>
            </>
          }
        >
          <AuthForm mode='register' />
        </AuthLayout>
      </GuestOnly>
    </Suspense>
  )
}
