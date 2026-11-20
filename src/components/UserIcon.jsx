'use client'

import { getInitials } from '@/lib/get-initials'
import { cn as combineClassNames } from '@/lib/utils'

function getSizeClassName(size) {
  if (size === 'extra-small') return 'size-8 text-xs'
  if (size === 'small') return 'size-12 text-sm'
  if (size === 'large') return 'size-24 text-xl'
  return 'size-16 text-sm'
}

function getVariantClassName(variant) {
  if (variant === 'primary') return 'bg-brand-strong text-white'
  if (variant === 'neutral') return 'bg-tag-gray-background text-foreground'
  return 'bg-brand-soft text-foreground'
}

/**
 * Display an avatar by default. Supplying onClick makes it a native button;
 * isInteractive can explicitly request that behavior for other integrations.
 */
export default function UserIcon({
  name = '',
  initials,
  variant = 'secondary',
  size = 'medium',
  onClick,
  isInteractive = typeof onClick === 'function',
  disabled = false,
  type = 'button',
  className,
  'aria-label': accessibleLabel,
  ...elementProps
}) {
  const displayName = typeof name === 'string' ? name.trim() : ''
  const initialsOverride =
    typeof initials === 'string' ? initials.normalize('NFC').trim() : ''
  const visibleInitials = initialsOverride
    ? Array.from(initialsOverride).slice(0, 2).join('').toUpperCase()
    : getInitials(displayName)
  const baseLabel =
    accessibleLabel ??
    (displayName ? `Compte de ${displayName}` : 'Compte utilisateur')
  // Include the visible initials so speech-input users can identify the control.
  const label =
    baseLabel === visibleInitials
      ? baseLabel
      : `${visibleInitials} — ${baseLabel}`
  const combinedClassName = combineClassNames(
    'inline-flex shrink-0 items-center justify-center rounded-full p-0 align-middle font-inter leading-none font-normal',
    getSizeClassName(size),
    getVariantClassName(variant),
    isInteractive &&
      'min-h-11 min-w-11 cursor-pointer transition-[background-color,color] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-link disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none',
    className,
  )
  const content = <span aria-hidden={true}>{visibleInitials}</span>

  if (isInteractive) {
    return (
      <button
        {...elementProps}
        type={type}
        onClick={onClick}
        disabled={disabled}
        aria-label={label}
        className={combinedClassName}
      >
        {content}
      </button>
    )
  }

  return (
    <span
      {...elementProps}
      role='img'
      aria-label={label}
      className={combinedClassName}
    >
      {content}
    </span>
  )
}
