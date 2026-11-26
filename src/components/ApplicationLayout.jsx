'use client'

import { usePathname } from 'next/navigation'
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
    disabled: true,
  }),
])

/** Navigation availability follows implemented routes; session checks belong on the server. */
export default function ApplicationLayout({ children, user }) {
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
      <div className='min-w-0 flex-1'>{children}</div>
      <Footer />
    </div>
  )
}
