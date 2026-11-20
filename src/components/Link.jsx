'use client'

import SelectableControl from '@/components/SelectableControl'
import { cn as combineClassNames } from '@/lib/utils'

export default function Link({
  children,
  href,
  disabled = false,
  size = 'default',
  className,
  ...linkProps
}) {
  return (
    <SelectableControl
      {...linkProps}
      isLink={true}
      href={href}
      disabled={disabled}
      className={combineClassNames(
        'inline-flex min-h-11 min-w-0 max-w-full items-center rounded-sm font-inter font-normal underline decoration-1 underline-offset-4 transition-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-link',
        size === 'compact' ? 'text-sm leading-5' : 'text-base leading-6',
        disabled
          ? 'cursor-not-allowed text-disabled'
          : 'text-link hover:text-surface-inverse focus-visible:text-surface-inverse',
        className,
      )}
    >
      <span className='min-w-0 [overflow-wrap:anywhere]'>{children}</span>
    </SelectableControl>
  )
}
