'use client'

import SelectableControl from '@/components/SelectableControl'
import { cn as combineClassNames } from '@/lib/utils'

const ICON_CLASS_NAMES = Object.freeze({
  dashboard:
    '[-webkit-mask:url(/svg/dashboardIcon.svg)_center/contain_no-repeat] [mask:url(/svg/dashboardIcon.svg)_center/contain_no-repeat]',
  tasks:
    '[-webkit-mask:url(/svg/taskCheckMarkIcon.svg)_center/contain_no-repeat] [mask:url(/svg/taskCheckMarkIcon.svg)_center/contain_no-repeat]',
  calendar:
    '[-webkit-mask:url(/svg/calendarIcon.svg)_center/contain_no-repeat] [mask:url(/svg/calendarIcon.svg)_center/contain_no-repeat]',
  folder:
    '[-webkit-mask:url(/svg/folderIcon.svg)_center/contain_no-repeat] [mask:url(/svg/folderIcon.svg)_center/contain_no-repeat]',
})

/**
 * Use href for navigation, onClick for actions, and isSelected for controlled
 * selection. The parent controls both the visual and accessible active state.
 */
export default function Chips({
  children,
  icon,
  iconSize = 'default',
  isSelected = false,
  href,
  disabled = false,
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
  const combinedClassName = combineClassNames(
    'inline-flex min-h-11 min-w-0 max-w-full items-center justify-center gap-3 rounded-lg px-4 py-3 align-middle font-inter text-sm leading-5 font-normal text-link transition-[background-color,color] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-link motion-reduce:transition-none',
    isSelected ? 'bg-brand-soft ring-1 ring-link ring-inset' : 'bg-white',
    disabled
      ? 'cursor-not-allowed opacity-50'
      : 'cursor-pointer hover:bg-brand-soft-hover hover:text-link-hover active:bg-brand-soft-hover',
    className,
  )
  const content = (
    <>
      {iconClassName && (
        <span
          aria-hidden={true}
          className={combineClassNames(
            'block shrink-0 bg-current text-brand',
            iconSize === 'large' ? 'size-6' : 'size-4',
            iconClassName,
          )}
        />
      )}
      <span className='min-w-0 text-left [overflow-wrap:anywhere]'>
        {children}
      </span>
    </>
  )

  return (
    <SelectableControl
      {...elementProps}
      href={href}
      isSelected={isSelected}
      disabled={disabled}
      type={type}
      className={combinedClassName}
    >
      {content}
    </SelectableControl>
  )
}
