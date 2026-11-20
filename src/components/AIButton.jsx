'use client'

import { cn as combineClassNames } from '@/lib/utils'

const VARIANT_CLASS_NAMES = Object.freeze({
  primary:
    'bg-brand text-white enabled:hover:bg-link enabled:active:bg-link-hover',
  secondary:
    'bg-brand-soft text-brand enabled:hover:bg-brand-soft-hover enabled:hover:text-link enabled:active:bg-brand-soft-hover enabled:active:text-link-hover',
})

/**
 * Icon-only action button. Adapt aria-label to describe the action it triggers.
 * A CSS mask reuses the supplied SVG for both icon colors, including Safari.
 * The focus outline is excluded from transitions so it is visible immediately.
 */
export default function AIButton({
  'aria-label': accessibleLabel = 'Utiliser l’assistant IA',
  variant = 'primary',
  size = 'default',
  type = 'button',
  className,
  ...buttonProps
}) {
  const variantClassName =
    variant === 'secondary'
      ? VARIANT_CLASS_NAMES.secondary
      : VARIANT_CLASS_NAMES.primary
  const sizeClassName = size === 'compact' ? 'size-12' : 'size-20'

  return (
    <button
      {...buttonProps}
      type={type}
      aria-label={accessibleLabel}
      className={combineClassNames(
        'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full p-0 align-middle transition-[background-color,color] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-link disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none',
        variantClassName,
        sizeClassName,
        className,
      )}
    >
      <span
        aria-hidden={true}
        className='block size-[30%] bg-current [-webkit-mask:url(/svg/starIcon.svg)_center/contain_no-repeat] [mask:url(/svg/starIcon.svg)_center/contain_no-repeat]'
      />
    </button>
  )
}
