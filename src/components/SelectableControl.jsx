'use client'

import Link from 'next/link'

/** Shared native semantics for selection buttons and navigation links. */
export default function SelectableControl({
  children,
  href,
  isLink = Boolean(href),
  isSelected = false,
  disabled = false,
  type = 'button',
  className,
  ...elementProps
}) {
  const ariaCurrentValue =
    elementProps['aria-current'] ?? (isSelected ? 'page' : undefined)

  if (isLink && disabled) {
    const inactiveProperties = Object.fromEntries(
      Object.entries(elementProps).filter(
        ([name]) => !name.startsWith('on') && name !== 'tabIndex',
      ),
    )
    return (
      <span
        {...inactiveProperties}
        role='link'
        aria-disabled={true}
        aria-current={ariaCurrentValue}
        className={className}
      >
        {children}
      </span>
    )
  }

  if (isLink) {
    return (
      <Link
        {...elementProps}
        href={href}
        aria-current={ariaCurrentValue}
        className={className}
      >
        {children}
      </Link>
    )
  }

  return (
    <button
      {...elementProps}
      type={type}
      disabled={disabled}
      aria-pressed={isSelected}
      className={className}
    >
      {children}
    </button>
  )
}
