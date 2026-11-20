'use client'

import SelectableControl from '@/components/SelectableControl'
import { cn as combineClassNames } from '@/lib/utils'

const ICON_CLASS_NAMES = Object.freeze({
  dashboard:
    '[-webkit-mask:url(/svg/dashboardIcon.svg)_center/contain_no-repeat] [mask:url(/svg/dashboardIcon.svg)_center/contain_no-repeat]',
  folder:
    '[-webkit-mask:url(/svg/folderIcon.svg)_center/contain_no-repeat] [mask:url(/svg/folderIcon.svg)_center/contain_no-repeat]',
})

/** Selection changes stay immediate to preserve foreground/background contrast. */
export default function MenuItems({
  children,
  icon,
  href,
  isSelected = false,
  disabled = false,
  size = 'default',
  type = 'button',
  className,
  ...elementProps
}) {
  const iconClassName = Object.prototype.hasOwnProperty.call(
    ICON_CLASS_NAMES,
    icon,
  )
    ? ICON_CLASS_NAMES[icon]
    : undefined

  return (
    <SelectableControl
      {...elementProps}
      href={href}
      isSelected={isSelected}
      disabled={disabled}
      type={type}
      className={combineClassNames(
        'inline-flex min-w-0 max-w-full items-center justify-center gap-4 rounded-[10px] align-middle font-inter font-normal transition-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-link',
        size === 'compact'
          ? 'min-h-12 px-4 py-3 text-sm leading-5'
          : 'min-h-20 w-full px-6 py-5 text-base leading-6',
        isSelected ? 'bg-surface-inverse text-white' : 'bg-white text-link',
        !disabled &&
          !isSelected &&
          'hover:bg-brand-soft active:bg-brand-soft-hover',
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
        className,
      )}
    >
      {iconClassName && (
        <span
          aria-hidden={true}
          className={combineClassNames(
            'block size-6 shrink-0 bg-current',
            isSelected ? 'text-white' : 'text-brand',
            iconClassName,
          )}
        />
      )}
      <span className='min-w-0 text-left [overflow-wrap:anywhere]'>
        {children}
      </span>
    </SelectableControl>
  )
}
