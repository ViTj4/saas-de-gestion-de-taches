'use client'

import { useEffect, useRef, useState } from 'react'
import { cn as combineClassNames } from '@/lib/utils'

const TYPE_CLASS_NAMES = Object.freeze({
  success: 'border-toast-success-accent bg-toast-success-background',
  info: 'border-toast-info-accent bg-toast-info-background',
  error: 'border-toast-error-accent bg-toast-error-background',
})
const ICON_CLASS_NAMES = Object.freeze({
  success:
    'bg-toast-success-accent [-webkit-mask:url(/svg/checkCircle.svg)_center/contain_no-repeat] [mask:url(/svg/checkCircle.svg)_center/contain_no-repeat]',
  info: 'bg-toast-info-accent [-webkit-mask:url(/svg/infoCircle.svg)_center/contain_no-repeat] [mask:url(/svg/infoCircle.svg)_center/contain_no-repeat]',
  error:
    'bg-toast-error-accent [-webkit-mask:url(/svg/errorCircle.svg)_center/contain_no-repeat] [mask:url(/svg/errorCircle.svg)_center/contain_no-repeat]',
})

export default function Toast({ notification, onDismiss, isPageActive }) {
  const { id, type, title, message, duration, focusTarget } = notification
  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const remainingTime = useRef(duration)
  const containerRef = useRef(null)
  const isPaused = isHovered || isFocused || !isPageActive

  useEffect(() => {
    if (duration === 0 || isPaused) return undefined
    const startedAt = performance.now()
    const timer = setTimeout(() => onDismiss(id), remainingTime.current)
    return () => {
      clearTimeout(timer)
      remainingTime.current = Math.max(
        0,
        remainingTime.current - (performance.now() - startedAt),
      )
    }
  }, [duration, id, isPaused, onDismiss])

  function handleDismiss() {
    const shouldRestoreFocus = containerRef.current?.contains(
      document.activeElement,
    )
    onDismiss(id)
    if (!shouldRestoreFocus) return
    requestAnimationFrame(() => {
      if (
        focusTarget?.isConnected &&
        focusTarget !== document.body &&
        !focusTarget.disabled
      )
        focusTarget.focus()
      else document.getElementById('main-content')?.focus()
    })
  }

  return (
    <li
      ref={containerRef}
      className={combineClassNames(
        'toast-notification pointer-events-auto grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-[12px] gap-y-1 rounded-xl border border-l-4 p-[16px] font-inter text-foreground shadow-lg',
        TYPE_CLASS_NAMES[type],
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setIsFocused(false)
      }}
    >
      <span
        aria-hidden={true}
        className={combineClassNames(
          'mt-1 block size-[24px] shrink-0',
          ICON_CLASS_NAMES[type],
        )}
      />
      <p className='min-w-0 text-sm leading-6 font-semibold [overflow-wrap:anywhere]'>
        {title}
      </p>
      <button
        type='button'
        onClick={handleDismiss}
        aria-label={`Fermer la notification ${title.toLocaleLowerCase('fr-FR')}`}
        className='-mt-[8px] -mr-[8px] inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-md hover:bg-white/50 focus-visible:outline-offset-0'
      >
        <svg
          aria-hidden={true}
          focusable='false'
          viewBox='0 0 24 24'
          fill='none'
          stroke='currentColor'
          strokeWidth={1.5}
          className='size-5'
        >
          <path d='m6 6 12 12M18 6 6 18' strokeLinecap='round' />
        </svg>
      </button>
      <p className='col-span-3 min-w-0 text-sm leading-6 [overflow-wrap:anywhere]'>
        {message}
      </p>
    </li>
  )
}
