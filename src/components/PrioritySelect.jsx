'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { TASK_PRIORITIES } from '@/lib/task-priorities'
import { cn as combineClassNames } from '@/lib/utils'

const TYPEAHEAD_DELAY_MS = 700
const ICONS = Object.freeze({
  URGENT: {
    path: 'm5 11 7-5 7 5M5 17l7-5 7 5',
    color: 'text-tag-red-foreground',
  },
  HIGH: { path: 'm5 15 7-6 7 6', color: 'text-brand' },
  MEDIUM: { path: 'M5 9h14M5 15h14', color: 'text-tag-yellow-foreground' },
  LOW: { path: 'm5 9 7 6 7-6', color: 'text-tag-blue-foreground' },
})

function PriorityIcon({ value }) {
  const icon = ICONS[value]
  if (!icon) return null
  return (
    <svg
      aria-hidden={true}
      viewBox='0 0 24 24'
      fill='none'
      className={combineClassNames('size-5 shrink-0', icon.color)}
    >
      <path
        d={icon.path}
        stroke='currentColor'
        strokeWidth={2}
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </svg>
  )
}

/** Select-only combobox: focus stays on the control while options are explored. */
export default function PrioritySelect({
  value,
  onChange,
  name = 'priority',
  label = 'Priorité',
  disabled = false,
  error,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const generatedId = useId()
  const containerRef = useRef(null)
  const triggerRef = useRef(null)
  const listRef = useRef(null)
  const typeaheadRef = useRef({ text: '', time: 0 })
  const labelId = `${generatedId}-label`
  const valueId = `${generatedId}-value`
  const panelId = `${generatedId}-list`
  const errorId = `${generatedId}-error`
  const selectedIndex = TASK_PRIORITIES.findIndex(
    (priority) => priority.value === value,
  )
  const selected = TASK_PRIORITIES[selectedIndex]
  const hasPopup = isOpen && !disabled

  useEffect(() => {
    if (!hasPopup) return undefined
    listRef.current?.scrollIntoView({ block: 'nearest' })
    function handleOutsidePointer(event) {
      if (containerRef.current?.contains(event.target)) return
      onChange(TASK_PRIORITIES[activeIndex].value)
      setIsOpen(false)
    }
    document.addEventListener('pointerdown', handleOutsidePointer)
    return () =>
      document.removeEventListener('pointerdown', handleOutsidePointer)
  }, [hasPopup, activeIndex, onChange])

  useEffect(() => {
    if (hasPopup)
      document
        .getElementById(`${panelId}-${activeIndex}`)
        ?.scrollIntoView({ block: 'nearest' })
  }, [hasPopup, activeIndex, panelId])

  function openPopup(index = Math.max(selectedIndex, 0)) {
    typeaheadRef.current = { text: '', time: 0 }
    setActiveIndex(index)
    setIsOpen(true)
  }
  function commit(index, shouldFocus = true) {
    onChange(TASK_PRIORITIES[index].value)
    setIsOpen(false)
    if (shouldFocus) triggerRef.current?.focus()
  }
  function handleKeyDown(event) {
    if (disabled) return
    const lastIndex = TASK_PRIORITIES.length - 1
    if (event.key === 'Escape') {
      if (!hasPopup) return
      event.preventDefault()
      event.stopPropagation()
      setIsOpen(false)
      return
    }
    if (event.key === 'Tab') {
      if (hasPopup) commit(activeIndex, false)
      return
    }
    if (['Enter', ' '].includes(event.key)) {
      event.preventDefault()
      if (hasPopup) commit(activeIndex)
      else openPopup()
      return
    }
    if (
      ['ArrowDown', 'ArrowUp', 'Home', 'End', 'PageUp', 'PageDown'].includes(
        event.key,
      )
    ) {
      event.preventDefault()
      let nextIndex = Math.max(selectedIndex, 0)
      if (hasPopup) nextIndex = activeIndex
      if (event.key === 'Home' || event.key === 'PageUp') nextIndex = 0
      else if (event.key === 'End' || event.key === 'PageDown')
        nextIndex = lastIndex
      else if (hasPopup && event.key === 'ArrowDown')
        nextIndex = Math.min(activeIndex + 1, lastIndex)
      else if (hasPopup && event.key === 'ArrowUp')
        nextIndex = Math.max(activeIndex - 1, 0)
      if (hasPopup && event.altKey && event.key === 'ArrowUp')
        commit(activeIndex)
      else {
        setActiveIndex(nextIndex)
        setIsOpen(true)
      }
      return
    }
    if (
      event.key.length !== 1 ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    )
      return
    const now = Date.now()
    const previous = typeaheadRef.current
    let text =
      now - previous.time < TYPEAHEAD_DELAY_MS
        ? `${previous.text}${event.key}`
        : event.key
    if (Array.from(text).every((character) => character === text[0]))
      text = event.key
    typeaheadRef.current = { text, time: now }
    const match = TASK_PRIORITIES.findIndex((priority) =>
      priority.label
        .toLocaleLowerCase('fr-FR')
        .startsWith(text.toLocaleLowerCase('fr-FR')),
    )
    if (match === -1) return
    event.preventDefault()
    setActiveIndex(match)
    setIsOpen(true)
  }

  return (
    <div
      ref={containerRef}
      className='relative min-w-0 font-inter'
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget) && hasPopup)
          commit(activeIndex, false)
      }}
    >
      <label
        id={labelId}
        htmlFor={`${generatedId}-control`}
        className='mb-2 block text-sm leading-5'
      >
        {label}
      </label>
      <input
        type='hidden'
        name={name}
        value={value ?? ''}
        disabled={disabled}
      />
      <button
        ref={triggerRef}
        id={`${generatedId}-control`}
        type='button'
        role='combobox'
        aria-labelledby={`${labelId} ${valueId}`}
        aria-controls={panelId}
        aria-expanded={hasPopup}
        aria-haspopup='listbox'
        aria-activedescendant={
          hasPopup ? `${panelId}-${activeIndex}` : undefined
        }
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        disabled={disabled}
        onKeyDown={handleKeyDown}
        onClick={() => {
          if (hasPopup) setIsOpen(false)
          else openPopup()
        }}
        className={combineClassNames(
          'flex min-h-[3.375rem] w-full min-w-0 items-center gap-[min(.75rem,3vw)] rounded-sm border bg-white px-[min(1rem,4vw)] py-3 text-left text-base leading-6 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:bg-ui-border',
          error ? 'border-error' : 'border-input-border',
        )}
      >
        <PriorityIcon value={value} />
        <span id={valueId} className='min-w-0 flex-1 [overflow-wrap:anywhere]'>
          {selected?.label ?? 'Choisir une priorité'}
        </span>
        <svg
          aria-hidden={true}
          viewBox='0 0 24 24'
          fill='none'
          className='size-5 shrink-0 text-muted'
        >
          <path
            d='m6 9 6 6 6-6'
            stroke='currentColor'
            strokeWidth={1.5}
            strokeLinecap='round'
            strokeLinejoin='round'
          />
        </svg>
      </button>
      <ul
        ref={listRef}
        id={panelId}
        hidden={!hasPopup}
        role='listbox'
        aria-labelledby={labelId}
        className='absolute top-full right-0 left-0 z-20 mt-2 max-h-[min(60dvh,18rem)] overflow-y-auto overscroll-contain rounded-lg border border-ui-border bg-white py-2 shadow-lg'
      >
        {TASK_PRIORITIES.map((priority, index) => (
          <li
            id={`${panelId}-${index}`}
            key={priority.value}
            role='option'
            tabIndex={-1}
            aria-selected={index === activeIndex}
            onPointerDown={(event) => event.preventDefault()}
            onPointerMove={() => setActiveIndex(index)}
            onClick={() => commit(index)}
            onKeyDown={(event) => {
              if (['Enter', ' '].includes(event.key)) {
                event.preventDefault()
                commit(index)
              }
            }}
            className={combineClassNames(
              'flex min-h-11 min-w-0 cursor-pointer items-center gap-[min(.75rem,3vw)] border-l-2 px-[min(1rem,4vw)] py-2 text-base leading-6',
              index === activeIndex
                ? 'border-tag-blue-foreground bg-surface-subtle'
                : 'border-transparent',
            )}
          >
            <PriorityIcon value={priority.value} />
            <span className='min-w-0 [overflow-wrap:anywhere]'>
              {priority.label}
            </span>
          </li>
        ))}
      </ul>
      {error && (
        <p id={errorId} className='mt-2 text-sm leading-5 text-error'>
          {error}
        </p>
      )}
    </div>
  )
}
