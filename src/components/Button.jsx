'use client'

import { cn as combineClassNames } from '@/lib/utils'

/** Selection is controlled by the parent; focus never creates a pressed state. */
export default function Button({
  children,
  className,
  type = 'button',
  variant = 'primary',
  size = 'default',
  isSelected,
  disabled = false,
  ...buttonProps
}) {
  const isLinkVariant = variant === 'link'
  const hasSelectionState = typeof isSelected === 'boolean'

  return (
    <button
      {...buttonProps}
      type={type}
      disabled={disabled}
      aria-pressed={
        hasSelectionState ? isSelected : buttonProps['aria-pressed']
      }
      className={combineClassNames(
        'inline-flex min-w-0 max-w-full items-center justify-center gap-2 font-inter font-normal transition-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-link disabled:cursor-not-allowed disabled:text-disabled',
        isLinkVariant
          ? 'min-h-11 rounded-sm text-sm leading-5 text-link underline underline-offset-2 enabled:hover:text-surface-inverse focus-visible:text-surface-inverse'
          : 'rounded-[10px] border disabled:border-transparent disabled:bg-ui-border enabled:focus:border-brand enabled:focus:bg-white enabled:focus:text-link',
        !isLinkVariant &&
          (size === 'compact'
            ? 'min-h-11 px-4 py-2 text-sm leading-5'
            : 'min-h-[3.375rem] px-6 py-3 text-base leading-6'),
        !isLinkVariant &&
          (isSelected
            ? 'border-brand bg-white text-link'
            : 'border-transparent bg-foreground text-white enabled:hover:bg-surface-inverse'),
        className,
      )}
    >
      <span className='min-w-0 [overflow-wrap:anywhere]'>{children}</span>
    </button>
  )
}
