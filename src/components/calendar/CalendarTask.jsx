'use client'

import Tag from '@/components/Tag'
import { formatCalendarDate } from '@/lib/calendar-dates'
import { cn as combineClassNames } from '@/lib/utils'

const STATUS_STYLES = Object.freeze({
  red: 'bg-tag-red-background text-tag-red-foreground',
  yellow: 'bg-tag-yellow-background text-tag-yellow-foreground',
  green: 'bg-tag-green-background text-tag-green-foreground',
  gray: 'bg-tag-gray-background text-tag-gray-foreground',
})

export default function CalendarTask({
  task,
  range,
  onSelect,
  showDates = false,
}) {
  let period = 'Sans échéance'
  if (range)
    period =
      range.start === range.end
        ? `Échéance le ${formatCalendarDate(range.end)}`
        : `Affectation du ${formatCalendarDate(range.start)} au ${formatCalendarDate(range.end)}`
  if (range?.isReversed) period += ' — échéance antérieure à l’affectation'
  return (
    <button
      type='button'
      onClick={() => onSelect(task)}
      className={combineClassNames(
        'flex min-h-11 w-full min-w-0 flex-wrap items-center gap-x-2 gap-y-1 rounded-xl px-3 py-2 text-left text-xs leading-5 hover:brightness-95 focus-visible:outline-offset-2',
        STATUS_STYLES[task.status.color] ?? STATUS_STYLES.gray,
      )}
    >
      <span
        aria-hidden={true}
        className='size-2 shrink-0 rounded-full bg-current'
      />
      <span className='min-w-0 max-w-full flex-1 basis-16 font-medium md:flex-none md:basis-auto [overflow-wrap:anywhere]'>
        {task.title}
      </span>{' '}
      <Tag color={task.status.color} className='text-xs'>
        {task.status.label}
      </Tag>{' '}
      <span
        className={
          showDates
            ? 'w-full text-xs leading-5 [overflow-wrap:anywhere]'
            : 'sr-only'
        }
      >
        {period}
      </span>
      <span className='sr-only'> Modifier la tâche</span>
    </button>
  )
}
