'use client'

import { useEffect, useId, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import UserIcon from '@/components/UserIcon'
import LogoutButton from '@/components/auth/LogoutButton'
import { ROUTES } from '@/lib/constants'

/** Native links and buttons keep the usual Tab order within this disclosure. */
export default function UserMenu({ name, initials }) {
  const [isOpen, setIsOpen] = useState(false)
  const panelId = useId()
  const containerRef = useRef(null)
  const triggerRef = useRef(null)
  const pathname = usePathname()
  const isAccountPage = pathname === ROUTES.account

  useEffect(() => {
    if (!isOpen) return undefined
    function handleOutsidePointer(event) {
      if (!containerRef.current?.contains(event.target)) setIsOpen(false)
    }
    document.addEventListener('pointerdown', handleOutsidePointer)
    return () =>
      document.removeEventListener('pointerdown', handleOutsidePointer)
  }, [isOpen])

  return (
    <div
      ref={containerRef}
      className='relative min-w-0 font-inter'
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !isOpen) return
        event.preventDefault()
        event.stopPropagation()
        setIsOpen(false)
        triggerRef.current?.focus()
      }}
    >
      <UserIcon
        ref={triggerRef}
        name={name}
        initials={initials}
        fallback='logo'
        size='small'
        variant={isOpen || isAccountPage ? 'primary' : 'secondary'}
        aria-label='Menu du compte'
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((previous) => !previous)}
      />
      <nav
        id={panelId}
        hidden={!isOpen}
        aria-label='Compte utilisateur'
        className='absolute top-full right-0 z-30 mt-3 w-60 max-w-[calc(100vw_-_2rem)] rounded-xl border border-ui-border bg-white p-2 shadow-lg'
      >
        <Link
          href={ROUTES.account}
          aria-current={isAccountPage ? 'page' : undefined}
          onClick={() => setIsOpen(false)}
          className='flex min-h-11 items-center rounded-md px-3 py-2 text-sm leading-6 text-foreground hover:bg-background focus-visible:outline-offset-2'
        >
          Mon compte
        </Link>
        <div className='border-t border-ui-border px-3 [&_button]:w-full [&_button]:justify-start'>
          <LogoutButton />
        </div>
      </nav>
    </div>
  )
}
