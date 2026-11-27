'use client'

import CalendarTask from '@/components/calendar/CalendarTask'
import { formatCalendarDate, getCalendarSegments } from '@/lib/calendar-dates'
import { cn as combineClassNames } from '@/lib/utils'

const WEEKDAYS = Object.freeze([
  'Lun',
  'Mar',
  'Mer',
  'Jeu',
  'Ven',
  'Sam',
  'Dim',
])

/** Native task buttons keep keyboard navigation simple; the date display is not a date picker. */
export default function CalendarGrid({
  days,
  ranges,
  anchor,
  mode,
  today,
  onSelectTask,
}) {
  const weeks = []
  const columnCount = mode === 'day' ? 1 : 7
  for (let index = 0; index < days.length; index += columnCount)
    weeks.push(days.slice(index, index + columnCount))
  return (
    <div className='hidden md:block'>
      <div
        aria-hidden={true}
        className={combineClassNames(
          'mb-3 grid text-center text-sm leading-6',
          mode === 'day' ? 'grid-cols-1' : 'grid-cols-7',
        )}
      >
        {(mode === 'day'
          ? [formatCalendarDate(anchor, { weekday: 'long' })]
          : WEEKDAYS
        ).map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <div className='overflow-hidden rounded-xl border border-ui-border'>
        {weeks.map((week) => {
          const segments = getCalendarSegments(ranges, week)
          const laneCount = Math.max(
            1,
            ...segments.map((segment) => segment.lane + 1),
          )
          return (
            <section
              key={week[0]}
              aria-label={
                mode === 'day'
                  ? formatCalendarDate(week[0])
                  : `Semaine du ${formatCalendarDate(week[0])}`
              }
              className='relative min-h-36 border-b border-ui-border last:border-b-0'
            >
              <ol
                aria-label='Jours du calendrier'
                className='absolute inset-0 grid'
                style={{
                  gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
                }}
              >
                {week.map((day) => {
                  const isWeekend = [0, 6].includes(
                    new Date(`${day}T00:00:00.000Z`).getUTCDay(),
                  )
                  return (
                    <li
                      key={day}
                      className={combineClassNames(
                        'min-w-0 border-r border-ui-border p-2 last:border-r-0',
                        isWeekend && 'bg-[#fcfaf8]',
                        mode === 'month' &&
                          day.slice(0, 7) !== anchor.slice(0, 7) &&
                          'text-tag-gray-foreground',
                      )}
                    >
                      <time
                        dateTime={day}
                        aria-label={formatCalendarDate(day, {
                          weekday: 'long',
                        })}
                        aria-current={day === today ? 'date' : undefined}
                        className={combineClassNames(
                          'inline-flex size-7 items-center justify-center rounded-full text-sm leading-5',
                          day === today && 'bg-brand-strong text-white',
                        )}
                      >
                        {Number(day.slice(8, 10))}
                      </time>
                    </li>
                  )
                })}
              </ol>
              <ul
                aria-label='Tâches de la période'
                className='relative grid gap-y-1 pt-11 pb-3'
                style={{
                  gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${laneCount}, minmax(2.75rem, auto))`,
                }}
              >
                {segments.map((segment) => (
                  <li
                    key={segment.task.id}
                    className='min-w-0 self-start px-1'
                    style={{
                      gridColumn: `${segment.firstColumn} / ${segment.lastColumn + 1}`,
                      gridRow: segment.lane + 1,
                    }}
                  >
                    <CalendarTask
                      task={segment.task}
                      range={segment}
                      onSelect={onSelectTask}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}
