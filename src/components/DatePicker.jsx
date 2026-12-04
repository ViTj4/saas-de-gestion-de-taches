'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import {
  addCalendarDays,
  formatCalendarDate,
  getCalendarDays,
  getDateKey,
  isCalendarDate,
  navigateCalendar,
} from '@/lib/calendar-dates'
import { cn } from '@/lib/utils'

const WEEKDAYS = ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di']
const MONTHS = Array.from({ length: 12 }, (_, index) =>
  formatCalendarDate(`2020-${String(index + 1).padStart(2, '0')}-01`, {
    month: 'long',
    day: undefined,
    year: undefined,
  }),
)

/** Values stay YYYY-MM-DD; presentation and navigation use calendar days, not timestamps. */
export default function DatePicker({
  id,
  name,
  value,
  defaultValue = '',
  onChange,
  disabled = false,
  required = false,
  min,
  max,
  placeholder = 'Choisir une date',
  className,
  ...buttonProps
}) {
  const [internalValue, setInternalValue] = useState(defaultValue)
  const selectedDate = value ?? internalValue
  const [isOpen, setIsOpen] = useState(false)
  const [anchor, setAnchor] = useState(() =>
    isCalendarDate(selectedDate) ? selectedDate : getDateKey(new Date()),
  )
  const containerRef = useRef(null)
  const triggerRef = useRef(null)
  const gridRef = useRef(null)
  const shouldFocusDate = useRef(false)
  const panelId = useId()
  const days = getCalendarDays(anchor, 'month')
  const year = Number(anchor.slice(0, 4))
  const month = anchor.slice(0, 7)
  const today = getDateKey(new Date())
  const isUnavailable = (date) =>
    Boolean((min && date < min) || (max && date > max))

  useEffect(() => {
    if (!isOpen) return undefined
    function closeOutside(event) {
      if (!containerRef.current?.contains(event.target)) setIsOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [isOpen])

  useLayoutEffect(() => {
    if (!isOpen || !shouldFocusDate.current) return
    shouldFocusDate.current = false
    gridRef.current
      ?.querySelector(`[data-date='${anchor}']`)
      ?.focus({ preventScroll: true })
  }, [anchor, isOpen])

  function closeCalendar() {
    setIsOpen(false)
    triggerRef.current?.focus({ preventScroll: true })
  }

  function selectDate(date) {
    setInternalValue(date)
    onChange?.({
      target: { name, value: date },
      currentTarget: { name, value: date },
    })
    closeCalendar()
  }

  function focusDate(date) {
    if (isUnavailable(date)) return
    shouldFocusDate.current = true
    setAnchor(date)
  }

  return (
    <div
      ref={containerRef}
      className='relative min-w-0'
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          setIsOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !isOpen) return
        event.preventDefault()
        event.stopPropagation()
        closeCalendar()
      }}
    >
      <input
        type='hidden'
        name={name}
        value={selectedDate}
        disabled={disabled}
      />
      <button
        {...buttonProps}
        id={id}
        ref={triggerRef}
        type='button'
        disabled={disabled}
        aria-haspopup='dialog'
        aria-expanded={isOpen && !disabled}
        aria-controls={isOpen ? panelId : undefined}
        onClick={() => {
          if (!isOpen) {
            shouldFocusDate.current = true
            setAnchor(isCalendarDate(selectedDate) ? selectedDate : today)
          }
          setIsOpen((previous) => !previous)
        }}
        className={cn(
          className,
          'flex items-center justify-between gap-3 text-left',
        )}
      >
        <span className={cn(!selectedDate && 'text-muted')}>
          {isCalendarDate(selectedDate)
            ? formatCalendarDate(selectedDate)
            : placeholder}
        </span>
        <span
          aria-hidden={true}
          className='size-5 shrink-0 bg-muted [-webkit-mask:url(/svg/calendarIcon.svg)_center/contain_no-repeat] [mask:url(/svg/calendarIcon.svg)_center/contain_no-repeat]'
        />
      </button>
      {isOpen && !disabled && (
        <div
          id={panelId}
          role='dialog'
          aria-label='Choisir une date'
          className='absolute top-full right-0 z-30 mt-2 w-[min(20rem,calc(100vw_-_4rem))] max-w-full rounded-xl border border-ui-border bg-white p-3 shadow-lg'
        >
          <div className='mb-3 flex items-center justify-between gap-1'>
            <button
              type='button'
              aria-label='Mois précédent'
              onClick={() => setAnchor(navigateCalendar(anchor, 'month', -1))}
              className='size-11 shrink-0 rounded-lg text-xl hover:bg-brand-soft'
            >
              ‹
            </button>
            <div className='flex min-w-0 items-center gap-1'>
              <select
                aria-label='Mois'
                value={Number(anchor.slice(5, 7))}
                onChange={(event) =>
                  setAnchor(
                    `${year}-${String(event.target.value).padStart(2, '0')}-01`,
                  )
                }
                className='min-h-11 min-w-0 rounded-md bg-white text-sm font-medium capitalize'
              >
                {MONTHS.map((label, index) => (
                  <option key={label} value={index + 1}>
                    {label}
                  </option>
                ))}
              </select>
              <select
                aria-label='Année'
                value={year}
                onChange={(event) =>
                  setAnchor(`${event.target.value}-${anchor.slice(5, 7)}-01`)
                }
                className='min-h-11 rounded-md bg-white text-sm font-medium'
              >
                {Array.from({ length: 201 }, (_, index) => year - 100 + index)
                  .filter((option) => option >= 1 && option <= 9999)
                  .map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
              </select>
            </div>
            <button
              type='button'
              aria-label='Mois suivant'
              onClick={() => setAnchor(navigateCalendar(anchor, 'month', 1))}
              className='size-11 shrink-0 rounded-lg text-xl hover:bg-brand-soft'
            >
              ›
            </button>
          </div>
          <p className='sr-only' role='status' aria-live='polite'>
            {formatCalendarDate(anchor, { day: undefined })}
          </p>
          <div
            ref={gridRef}
            role='grid'
            aria-label={formatCalendarDate(anchor, { day: undefined })}
          >
            <div role='row' className='grid grid-cols-7'>
              {WEEKDAYS.map((day) => (
                <span
                  key={day}
                  role='columnheader'
                  className='py-2 text-center text-xs text-muted'
                >
                  {day}
                </span>
              ))}
            </div>
            {Array.from({ length: days.length / 7 }, (_, week) => (
              <div key={week} role='row' className='grid grid-cols-7'>
                {days.slice(week * 7, week * 7 + 7).map((date) => (
                  <div
                    key={date}
                    role='gridcell'
                    aria-selected={date === selectedDate}
                  >
                    <button
                      type='button'
                      data-date={date}
                      tabIndex={date === anchor ? 0 : -1}
                      aria-label={formatCalendarDate(date)}
                      aria-current={date === today ? 'date' : undefined}
                      disabled={isUnavailable(date)}
                      onClick={() => selectDate(date)}
                      onKeyDown={(event) => {
                        const offsets = {
                          ArrowLeft: -1,
                          ArrowRight: 1,
                          ArrowUp: -7,
                          ArrowDown: 7,
                        }
                        let nextDate
                        if (offsets[event.key])
                          nextDate = addCalendarDays(date, offsets[event.key])
                        if (event.key === 'Home')
                          nextDate = getCalendarDays(date, 'week')[0]
                        if (event.key === 'End')
                          nextDate = getCalendarDays(date, 'week')[6]
                        if (event.key === 'PageUp' || event.key === 'PageDown')
                          nextDate = navigateCalendar(
                            date,
                            'month',
                            event.key === 'PageUp' ? -1 : 1,
                          )
                        if (!nextDate) return
                        event.preventDefault()
                        focusDate(nextDate)
                      }}
                      className={cn(
                        'my-0.5 min-h-9 w-full rounded-lg text-sm transition-colors hover:bg-brand-soft disabled:opacity-40',
                        date.slice(0, 7) !== month && 'text-muted',
                        date === today &&
                          'font-bold ring-1 ring-brand ring-inset',
                        date === selectedDate &&
                          'bg-brand-soft font-bold text-link',
                      )}
                    >
                      {Number(date.slice(8))}
                    </button>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className='mt-3 flex justify-between gap-2 border-t border-ui-border pt-2'>
            <button
              type='button'
              disabled={isUnavailable(today)}
              onClick={() => selectDate(today)}
              className='min-h-11 rounded-md px-2 text-sm text-link hover:bg-brand-soft disabled:opacity-40'
            >
              Aujourd’hui
            </button>
            {!required && (
              <button
                type='button'
                onClick={() => selectDate('')}
                className='min-h-11 rounded-md px-2 text-sm text-muted hover:bg-background'
              >
                Effacer
              </button>
            )}
            <button
              type='button'
              onClick={closeCalendar}
              className='min-h-11 rounded-md px-2 text-sm hover:bg-background'
            >
              Fermer
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
