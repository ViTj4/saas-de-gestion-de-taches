'use client'

import { cn as combineClassNames } from '@/lib/utils'

const ICON_DETAILS = Object.freeze({
  back: Object.freeze({
    label: 'Retour',
    tone: 'text-foreground',
    className:
      '[-webkit-mask:url(/svg/leftArrow.svg)_center/contain_no-repeat] [mask:url(/svg/leftArrow.svg)_center/contain_no-repeat]',
  }),
  more: Object.freeze({
    label: 'Plus d’options',
    tone: 'text-muted',
    className:
      '[-webkit-mask:url(/svg/tripleDots.svg)_center/contain_no-repeat] [mask:url(/svg/tripleDots.svg)_center/contain_no-repeat]',
  }),
})

/** The caller supplies the action and any popup-specific ARIA attributes. */
export default function IconButtons({
  icon = 'back',
  size = 'default',
  type = 'button',
  className,
  'aria-label': accessibleLabel,
  ...buttonProps
}) {
  const iconDetails = Object.prototype.hasOwnProperty.call(ICON_DETAILS, icon)
    ? ICON_DETAILS[icon]
    : ICON_DETAILS.back

  return (
    <button
      {...buttonProps}
      type={type}
      aria-label={accessibleLabel ?? iconDetails.label}
      className={combineClassNames(
        'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-ui-border bg-white p-0 align-middle transition-[background-color,color] enabled:hover:border-brand enabled:hover:text-brand focus-visible:border-brand focus-visible:text-brand focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-link disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none',
        size === 'compact' ? 'size-11' : 'size-14',
        iconDetails.tone,
        className,
      )}
    >
      <span
        aria-hidden={true}
        className={combineClassNames(
          'block size-4 bg-current',
          iconDetails.className,
        )}
      />
    </button>
  )
}
