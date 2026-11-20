import { cn as combineClassNames } from '@/lib/utils'

const COLOR_CLASS_NAMES = Object.freeze({
  green: 'bg-tag-green-background text-tag-green-foreground',
  red: 'bg-tag-red-background text-tag-red-foreground',
  yellow: 'bg-tag-yellow-background text-tag-yellow-foreground',
  blue: 'bg-tag-blue-background text-tag-blue-foreground',
  orange: 'bg-brand-soft text-link',
  gray: 'bg-tag-gray-background text-tag-gray-foreground',
})

/** A static label; its meaning must remain understandable without its color. */
export default function Tag({
  children,
  color = 'gray',
  className,
  ...spanProps
}) {
  const colorClassName = Object.prototype.hasOwnProperty.call(
    COLOR_CLASS_NAMES,
    color,
  )
    ? COLOR_CLASS_NAMES[color]
    : COLOR_CLASS_NAMES.gray

  return (
    <span
      {...spanProps}
      className={combineClassNames(
        'inline-flex min-h-[25px] min-w-16 max-w-full items-center justify-center gap-2.5 rounded-[50px] px-4 py-1 align-middle font-inter text-sm leading-[1.2] font-normal',
        colorClassName,
        className,
      )}
    >
      <span className='min-w-0 [overflow-wrap:anywhere]'>{children}</span>
    </span>
  )
}
