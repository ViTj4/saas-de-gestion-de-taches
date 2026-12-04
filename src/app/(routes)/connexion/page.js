import { Suspense } from 'react'
import AuthLoading from '@/components/auth/AuthLoading'
import GuestOnly from '@/components/auth/GuestOnly'
import AuthForm from '@/components/auth/AuthForm'
import AuthLayout from '@/components/auth/AuthLayout'
import Link from '@/components/Link'
import { ROUTES } from '@/lib/constants'

export const metadata = {
  title: 'Connexion',
  robots: { index: false, follow: false },
}

export default function SignInPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <GuestOnly>
        <AuthLayout
          title='Connexion'
          imageSrc='/images/connexion.jpg'
          footer={
            <>
              <span>Pas encore de compte ?</span>
              <Link size='compact' href={ROUTES.signUp}>
                Créer un compte
              </Link>
            </>
          }
        >
          <AuthForm mode='login' />
        </AuthLayout>
      </GuestOnly>
    </Suspense>
  )
}
