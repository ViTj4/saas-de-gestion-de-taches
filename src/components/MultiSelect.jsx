'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { cn as combineClassNames } from '@/lib/utils'

/** A checkbox disclosure avoids imposing desktop listbox keyboard shortcuts. */
export default function MultiSelect({
  label,
  options = [],
  value = [],
  onChange,
  disabled = false,
  error,
  placeholder = 'Choisir un ou plusieurs collaborateurs',
  name = 'collaborators',
  searchContent,
  emptyMessage = 'Aucun collaborateur disponible.',
}) {
  const [isOpen, setIsOpen] = useState(false)
  const generatedId = useId()
  const labelId = `${generatedId}-label`
  const summaryId = `${generatedId}-summary`
  const controlId = `${generatedId}-control`
  const panelId = `${generatedId}-options`
  const errorId = `${generatedId}-error`
  const emptyDescriptionId =
    options.length === 0 && !searchContent ? `${generatedId}-empty` : undefined
  const containerRef = useRef(null)
  const triggerRef = useRef(null)
  const selectedNames = options
    .filter((option) => value.includes(option.value))
    .map((option) => option.label)
  const visibleOptions = options.filter((option) => !option.hidden)
  const summary =
    value.length > 0
      ? `${value.length} collaborateur${value.length > 1 ? 's' : ''}`
      : placeholder

  useEffect(() => {
    if (!isOpen) return undefined
    function handleOutsidePointer(event) {
      if (!containerRef.current?.contains(event.target)) setIsOpen(false)
    }
    document.addEventListener('pointerdown', handleOutsidePointer)
    return () =>
      document.removeEventListener('pointerdown', handleOutsidePointer)
  }, [isOpen])

  return (
    <div
      ref={containerRef}
      className='min-w-0'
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
        setIsOpen(false)
        triggerRef.current?.focus()
      }}
    >
      <label
        id={labelId}
        htmlFor={controlId}
        className='mb-2 block text-sm leading-5'
      >
        {label}
      </label>
      <button
        id={controlId}
        ref={triggerRef}
        type='button'
        disabled={disabled || (options.length === 0 && !searchContent)}
        aria-labelledby={`${labelId} ${summaryId}`}
        aria-expanded={isOpen && !disabled}
        aria-controls={panelId}
        aria-describedby={error ? errorId : emptyDescriptionId}
        onClick={() => setIsOpen((previous) => !previous)}
        className={combineClassNames(
          'flex min-h-[3.375rem] w-full min-w-0 items-center justify-between gap-3 rounded-sm border bg-white px-4 py-3 text-left text-sm leading-6 disabled:cursor-not-allowed disabled:bg-background',
          error ? 'border-error' : 'border-input-border',
          value.length === 0 && 'text-muted',
        )}
      >
        <span id={summaryId} className='min-w-0 [overflow-wrap:anywhere]'>
          {summary}
          {selectedNames.length > 0 && (
            <span className='sr-only'> : {selectedNames.join(', ')}</span>
          )}
        </span>
        <svg
          aria-hidden={true}
          viewBox='0 0 24 24'
          fill='none'
          className={combineClassNames(
            'size-5 shrink-0',
            isOpen && 'rotate-180',
          )}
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
      <div
        id={panelId}
        hidden={!isOpen || disabled}
        role='group'
        aria-label={label}
        className='mt-2 rounded-md border border-input-border bg-white p-2'
      >
        {searchContent && <div className='mb-2 px-2 py-2'>{searchContent}</div>}
        {searchContent && visibleOptions.length === 0 && emptyMessage && (
          <p className='px-2 py-2 text-sm leading-6 text-muted'>
            {emptyMessage}
          </p>
        )}
        <div className='max-h-56 overflow-y-auto overscroll-contain'>
          {visibleOptions.map((option) => (
            <label
              key={option.value}
              className='flex min-h-11 cursor-pointer items-center gap-3 rounded-sm px-2 py-2 text-sm leading-6 hover:bg-background has-[:disabled]:cursor-not-allowed'
            >
              <input
                type='checkbox'
                name={name}
                value={option.value}
                checked={value.includes(option.value)}
                disabled={disabled || option.disabled}
                onChange={(event) =>
                  onChange(
                    event.target.checked
                      ? [...value, option.value]
                      : value.filter((id) => id !== option.value),
                  )
                }
                className='size-4 shrink-0 accent-link'
              />
              <span className='min-w-0 [overflow-wrap:anywhere]'>
                {option.label}
              </span>
            </label>
          ))}
        </div>
      </div>
      {options.length === 0 && !searchContent && (
        <p
          id={`${generatedId}-empty`}
          className='mt-2 text-sm leading-5 text-muted'
        >
          Aucun collaborateur disponible.
        </p>
      )}
      {error && (
        <p id={errorId} className='mt-2 text-sm leading-5 text-error'>
          {error}
        </p>
      )}
    </div>
  )
}
