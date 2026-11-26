import Link from 'next/link'
import BrandLogo from '@/components/BrandLogo'
import MenuItems from '@/components/MenuItems'
import UserIcon from '@/components/UserIcon'
import { APP_NAME, ROUTES } from '@/lib/constants'
import { cn as combineClassNames } from '@/lib/utils'

const DEFAULT_ITEMS = Object.freeze([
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

export default function Menu({
  items = DEFAULT_ITEMS,
  activeItemId,
  userName,
  userInitials,
  onUserClick,
  userControl,
  userIconProps = {},
  logoHref = ROUTES.dashboard,
  logoLabel = `${APP_NAME} — Accueil`,
  className,
  ...headerProps
}) {
  return (
    <header
      {...headerProps}
      className={combineClassNames('w-full bg-white', className)}
    >
      <div className='mx-auto grid w-full max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-4 sm:px-6 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]'>
        <Link
          href={logoHref}
          aria-label={logoLabel}
          className='inline-flex min-h-11 min-w-0 items-center justify-self-start rounded-sm'
        >
          <BrandLogo width={144} />
        </Link>

        <nav
          aria-label='Navigation principale'
          className='col-span-2 row-start-2 min-w-0 md:col-span-1 md:col-start-2 md:row-start-1'
        >
          <ul className='flex min-w-0 flex-wrap items-center justify-center gap-2 md:gap-8'>
            {items.map((item) => (
              <li key={item.id} className='min-w-0 max-w-full'>
                <MenuItems
                  {...item.linkProps}
                  href={item.href}
                  icon={item.icon}
                  size='compact'
                  isSelected={item.id === activeItemId}
                  disabled={item.disabled}
                >
                  {item.label}
                </MenuItems>
              </li>
            ))}
          </ul>
        </nav>

        <div className='col-start-2 row-start-1 justify-self-end md:col-start-3'>
          {userControl ?? (
            <UserIcon
              fallback='logo'
              name={userName}
              initials={userInitials}
              onClick={onUserClick}
              {...userIconProps}
            />
          )}
        </div>
      </div>
    </header>
  )
}
