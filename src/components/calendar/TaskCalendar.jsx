'use client'

import { useEffect, useId, useState } from 'react'
import CalendarGrid from '@/components/calendar/CalendarGrid'
import CalendarTask from '@/components/calendar/CalendarTask'
import IconButtons from '@/components/IconButtons'
import {
  CALENDAR_MODES,
  isCalendarDate,
  getDateKey,
  getCalendarDays,
  navigateCalendar,
  getVisibleCalendarRanges,
  formatCalendarDate,
} from '@/lib/calendar-dates'
import { cn as combineClassNames } from '@/lib/utils'

const MIN_DATE = '0001-01-01'
const MAX_DATE = '9998-12-31'

export default function TaskCalendar({ tasks, onSelectTask }) {
  const [anchor, setAnchor] = useState(null)
  const [today, setToday] = useState(null)
  const [mode, setMode] = useState('month')
  const headingId = useId()
  useEffect(() => {
    function refreshToday() {
      const value = getDateKey(new Date())
      setToday(value)
      setAnchor((previous) => previous ?? value)
    }
    refreshToday()
    window.addEventListener('focus', refreshToday)
    document.addEventListener('visibilitychange', refreshToday)
    return () => {
      window.removeEventListener('focus', refreshToday)
      document.removeEventListener('visibilitychange', refreshToday)
    }
  }, [])
  if (!anchor) return <p role='status'>Chargement du calendrier…</p>
  const days = getCalendarDays(anchor, mode)
  const ranges = getVisibleCalendarRanges(tasks, days)
  const undatedTasks = tasks.filter((task) => !task.dueDate)
  const previous = navigateCalendar(anchor, mode, -1)
  const next = navigateCalendar(anchor, mode, 1)
  let periodLabel = formatCalendarDate(anchor)
  if (mode === 'month')
    periodLabel = formatCalendarDate(anchor, { day: undefined })
  if (mode === 'week')
    periodLabel = `Du ${formatCalendarDate(days[0])} au ${formatCalendarDate(days[days.length - 1])}`
  function changeAnchor(value) {
    if (value >= MIN_DATE && value <= MAX_DATE && isCalendarDate(value))
      setAnchor(value)
  }
  return (
    <section
      aria-labelledby={headingId}
      className='min-w-0 rounded-xl border border-ui-border p-[min(1rem,4vw)] sm:p-5'
    >
      <header className='mb-6 flex min-w-0 flex-col gap-4 xl:flex-row xl:items-center xl:justify-between'>
        <div className='flex max-w-full flex-wrap items-center gap-2'>
          <IconButtons
            icon='back'
            size='compact'
            aria-label='Période précédente'
            disabled={previous < MIN_DATE}
            onClick={() => setAnchor(previous)}
          />
          <IconButtons
            icon='back'
            size='compact'
            className='rotate-180'
            aria-label='Période suivante'
            disabled={next > MAX_DATE}
            onClick={() => setAnchor(next)}
          />
          <button
            type='button'
            onClick={() => {
              const value = getDateKey(new Date())
              setToday(value)
              setAnchor(value)
            }}
            className='min-h-11 rounded-lg border border-ui-border bg-white px-3 py-2 text-sm leading-6 hover:bg-background'
          >
            Aujourd’hui
          </button>
        </div>
        <div className='flex min-w-0 flex-col gap-2 xl:max-w-64'>
          <h3
            id={headingId}
            className={combineClassNames(
              'text-base leading-6 font-medium [overflow-wrap:anywhere]',
              mode === 'month' && 'sr-only',
            )}
          >
            {periodLabel}
          </h3>
          <input
            type={mode === 'month' ? 'month' : 'date'}
            aria-label={
              mode === 'month' ? 'Choisir le mois' : 'Choisir la date'
            }
            value={mode === 'month' ? anchor.slice(0, 7) : anchor}
            min={mode === 'month' ? MIN_DATE.slice(0, 7) : MIN_DATE}
            max={mode === 'month' ? MAX_DATE.slice(0, 7) : MAX_DATE}
            onChange={(event) =>
              changeAnchor(
                mode === 'month'
                  ? `${event.target.value}-01`
                  : event.target.value,
              )
            }
            className={combineClassNames(
              'min-h-11 w-full min-w-0 rounded-lg border bg-white px-3 py-2 leading-6 xl:w-48',
              mode === 'month'
                ? 'border-transparent text-base font-medium'
                : 'border-input-border text-sm',
            )}
          />
        </div>
        <div
          role='group'
          aria-label='Période du calendrier'
          className='flex max-w-full flex-wrap rounded-lg border border-ui-border'
        >
          {CALENDAR_MODES.map((option) => (
            <button
              key={option.value}
              type='button'
              aria-pressed={mode === option.value}
              onClick={() => setMode(option.value)}
              className={combineClassNames(
                'min-h-11 flex-1 rounded-lg px-4 py-2 text-sm leading-6',
                mode === option.value
                  ? 'bg-brand-soft text-link'
                  : 'bg-white text-tag-gray-foreground hover:bg-background',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </header>
      <p className='mb-5 text-xs leading-5 text-muted'>
        Période : première affectation actuelle → échéance. Sans affectation, la
        tâche apparaît à son échéance.
      </p>
      {!ranges.length && (
        <p className='mb-4 text-sm leading-6'>
          Aucune tâche avec échéance dans cette période.
        </p>
      )}
      <CalendarGrid
        days={days}
        ranges={ranges}
        anchor={anchor}
        mode={mode}
        today={today}
        onSelectTask={onSelectTask}
      />
      {ranges.length > 0 && (
        <ul
          aria-label='Agenda de la période'
          className='flex min-w-0 flex-col gap-3 md:hidden'
        >
          {ranges.map((range) => (
            <li key={range.task.id} className='min-w-0'>
              <CalendarTask
                task={range.task}
                range={range}
                onSelect={onSelectTask}
                showDates
              />
            </li>
          ))}
        </ul>
      )}
      {undatedTasks.length > 0 && (
        <section
          aria-label='Tâches sans échéance'
          className='mt-6 border-t border-ui-border pt-5'
        >
          <h4 className='mb-3 text-sm leading-6 font-medium'>
            Sans échéance ({undatedTasks.length})
          </h4>
          <ul className='flex min-w-0 flex-col gap-3'>
            {undatedTasks.map((task) => (
              <li key={task.id}>
                <CalendarTask task={task} onSelect={onSelectTask} showDates />
              </li>
            ))}
          </ul>
        </section>
      )}
      <p role='status' aria-atomic={true} className='sr-only'>
        {periodLabel}. {ranges.length} tâche{ranges.length !== 1 ? 's' : ''}{' '}
        dans la période, {undatedTasks.length} sans échéance.
      </p>
    </section>
  )
}
