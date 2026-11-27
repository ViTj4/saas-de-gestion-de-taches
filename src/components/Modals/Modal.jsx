'use client'

import { useEffect, useId, useRef } from 'react'
import { useToastDialogRegistration } from '@/components/ToastProvider'
import { cn as combineClassNames } from '@/lib/utils'

function ModalSurface({
  title,
  onClose,
  children,
  footer,
  hasAiIcon,
  className,
}) {
  const registerDialog = useToastDialogRegistration()
  const dialogRef = useRef(null)
  const titleRef = useRef(null)
  const backdropPress = useRef(false)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    const returnTarget = document.activeElement
    const previousOverflow = document.body.style.overflow
    dialog.showModal()
    const unregisterDialog = registerDialog?.(dialog)
    document.body.style.overflow = 'hidden'
    return () => {
      unregisterDialog?.()
      dialog.close()
      document.body.style.overflow = previousOverflow
      if (returnTarget instanceof HTMLElement && returnTarget.isConnected)
        returnTarget.focus({ preventScroll: true })
    }
  }, [registerDialog])

  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true })
  }, [title])

  function isOutsideDialog(event) {
    const bounds = dialogRef.current.getBoundingClientRect()
    return (
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom
    )
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-modal={true}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onPointerDown={(event) => {
        backdropPress.current =
          event.target === event.currentTarget && isOutsideDialog(event)
      }}
      onClick={(event) => {
        if (
          backdropPress.current &&
          event.target === event.currentTarget &&
          isOutsideDialog(event)
        )
          onClose()
        backdropPress.current = false
      }}
      className={combineClassNames(
        'fixed inset-0 m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_32px)] max-w-xl overflow-y-auto overscroll-contain rounded-xl border-0 bg-white p-0 font-inter text-foreground shadow-xl backdrop:bg-foreground/30',
        className,
      )}
    >
      <div className='flex min-w-0 flex-col'>
        <header className='relative shrink-0 px-[min(1.5rem,5vw)] pt-14 pb-8 sm:px-14 sm:pt-16'>
          <h2
            id={titleId}
            ref={titleRef}
            tabIndex={-1}
            className='flex min-w-0 items-center gap-3 text-2xl leading-8 font-medium [overflow-wrap:anywhere] focus:outline-none'
          >
            {hasAiIcon && (
              <span
                aria-hidden={true}
                className='inline-block size-5 shrink-0 bg-brand [-webkit-mask:url(/svg/starIcon.svg)_center/contain_no-repeat] [mask:url(/svg/starIcon.svg)_center/contain_no-repeat]'
              />
            )}
            {title}
          </h2>
          <button
            type='button'
            aria-label='Fermer la fenêtre'
            onClick={onClose}
            className='absolute top-3 right-3 inline-flex size-11 items-center justify-center rounded-md text-muted hover:bg-background hover:text-foreground sm:top-4 sm:right-4'
          >
            <svg
              aria-hidden={true}
              viewBox='0 0 24 24'
              fill='none'
              className='size-6'
            >
              <path
                d='m6 6 12 12M6 18 18 6'
                stroke='currentColor'
                strokeWidth={1.5}
                strokeLinecap='round'
              />
            </svg>
          </button>
        </header>
        <div className='min-w-0 px-[min(1.5rem,5vw)] pb-8 sm:px-14 sm:pb-14'>
          {children}
        </div>
        {footer && (
          <footer className='shrink-0 border-t border-ui-border px-[min(1.5rem,5vw)] py-5 sm:px-14 sm:py-6'>
            {footer}
          </footer>
        )}
      </div>
    </dialog>
  )
}

/** Native modal dialogs supply background inertness, focus containment and Escape. */
export default function Modal({ isOpen = false, onClose, ...props }) {
  if (!isOpen) return null
  if (typeof onClose !== 'function')
    throw new Error('An open Modal requires an onClose callback.')
  return <ModalSurface {...props} onClose={onClose} />
}
