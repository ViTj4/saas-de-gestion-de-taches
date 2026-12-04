'use client'

import { useCallback, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import ApplicationStateProvider, {
  useApplicationState,
} from '@/components/ApplicationStateProvider'
import useCurrentUser from '@/components/account/use-current-user'
import { useToast } from '@/components/ToastProvider'
import { HTTP_STATUS_CODES } from '@/lib/http-status-codes'
import ProjectCreationDialog from '@/components/projects/ProjectCreationDialog'
import ProjectSynchronization from '@/components/projects/ProjectSynchronization'
import Footer from '@/components/Footer'
import Menu from '@/components/Menu'
import UserMenu from '@/components/UserMenu'
import { ROUTES } from '@/lib/constants'

const APPLICATION_MENU_ITEMS = Object.freeze([
  Object.freeze({
    id: 'dashboard',
    label: 'Tableau de bord',
    href: ROUTES.dashboard,
    icon: 'dashboard',
  }),
  Object.freeze({
    id: 'projects',
    label: 'Projets',
    href: ROUTES.projects,
    icon: 'folder',
  }),
])

/** Navigation availability follows implemented routes; session checks belong on the server. */
function ApplicationContent({ children }) {
  const profile = useCurrentUser()
  const user = profile.data
  const { expireSession, isSessionEnding } = useApplicationState()
  const handleSessionError = useCallback(
    (error) => {
      if (error?.status !== HTTP_STATUS_CODES.UNAUTHORIZED) return false
      if (!isSessionEnding())
        expireSession().catch(() => window.location.reload())
      return true
    },
    [expireSession, isSessionEnding],
  )
  const { notify } = useToast()
  useEffect(() => {
    if (!profile.error || isSessionEnding()) return
    if (handleSessionError(profile.error)) return
    if (profile.error.status === HTTP_STATUS_CODES.FORBIDDEN) {
      expireSession().catch(() => window.location.replace(ROUTES.signIn))
      return
    }
    notify({
      type: 'error',
      message: 'Le profil n’a pas pu être actualisé. Réessayez ultérieurement.',
    })
  }, [
    profile.error,
    profile.errorUpdatedAt,
    expireSession,
    handleSessionError,
    isSessionEnding,
    notify,
  ])
  const pathname = usePathname()
  const activeItem = APPLICATION_MENU_ITEMS.find(
    (item) => pathname === item.href || pathname?.startsWith(`${item.href}/`),
  )
  return (
    <div className='flex min-h-dvh min-w-0 flex-col bg-background font-inter'>
      <Menu
        items={APPLICATION_MENU_ITEMS}
        activeItemId={activeItem?.id}
        userName={user?.name}
        userInitials={user?.initials}
        userControl={<UserMenu name={user?.name} initials={user?.initials} />}
        className='shadow-sm'
      />
      <ProjectSynchronization />
      <div className='min-w-0 flex-1'>{children}</div>
      <Footer />
      <ProjectCreationDialog />
    </div>
  )
}

export default function ApplicationLayout({ children, user }) {
  return (
    <ApplicationStateProvider key={user.id} user={user}>
      <ApplicationContent>{children}</ApplicationContent>
    </ApplicationStateProvider>
  )
}
