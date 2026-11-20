'use client'

import { useSyncExternalStore } from 'react'
import BrandLogo from '@/components/BrandLogo'
import { APP_NAME } from '@/lib/constants'
import { cn as combineClassNames } from '@/lib/utils'

// Read the clock only in the browser to keep prerendered HTML deterministic.
function getCurrentYear() {
  return new Date().getFullYear()
}

function getServerYear() {
  return null
}

function subscribeToWindowFocus(onChange) {
  window.addEventListener('focus', onChange)
  return () => window.removeEventListener('focus', onChange)
}

export default function Footer({
  brandName = APP_NAME,
  year,
  children,
  className,
  ...footerProps
}) {
  const currentYear = useSyncExternalStore(
    subscribeToWindowFocus,
    getCurrentYear,
    getServerYear,
  )
  const displayedYear = year ?? currentYear

  return (
    <footer
      {...footerProps}
      className={combineClassNames(
        'w-full bg-white font-inter text-sm leading-5 font-normal text-foreground',
        className,
      )}
    >
      <div className='flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4 sm:px-8'>
        <BrandLogo variant='black' width={104} />
        <div className='flex min-w-0 flex-wrap items-center justify-end gap-x-6 gap-y-3'>
          {children}
          <p className='[overflow-wrap:anywhere]'>
            {brandName}
            {displayedYear !== null && ` ${displayedYear}`}
          </p>
        </div>
      </div>
    </footer>
  )
}
