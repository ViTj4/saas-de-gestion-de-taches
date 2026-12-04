'use client'

import { useEffect, useId, useRef, useState } from 'react'
import Icon from '@/components/Icon'
import { useToast } from '@/components/ToastProvider'
import IconButtons from '@/components/IconButtons'
import { cn as combineClassNames } from '@/lib/utils'

/** A disclosure with native buttons preserves the normal Tab order. */
export default function TaskActions({
  title,
  onEdit,
  onDelete,
  display = 'dropdown',
  className,
}) {
  const { notify } = useToast()
  const actionLock = useRef(false)
  const [isActionPending, setIsActionPending] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const groupId = useId()
  const containerRef = useRef(null)
  const triggerRef = useRef(null)
  const panelRef = useRef(null)
  const isInline = display === 'inline'

  useEffect(() => {
    if (!isOpen || isInline) return undefined
    const panel = panelRef.current
    const firstAction = panel?.querySelector('button:not(:disabled)')
    if (firstAction) firstAction.focus()
    else panel?.focus()
    function handleOutsidePointer(event) {
      if (!containerRef.current?.contains(event.target)) setIsOpen(false)
    }
    document.addEventListener('pointerdown', handleOutsidePointer)
    return () =>
      document.removeEventListener('pointerdown', handleOutsidePointer)
  }, [isOpen, isInline])

  async function handleAction(callback, action) {
    if (actionLock.current || typeof callback !== 'function') return
    actionLock.current = true
    setIsActionPending(true)
    setIsOpen(false)
    if (!isInline) triggerRef.current?.focus()
    try {
      // Callbacks request an editor or confirmation; they do not confirm a mutation.
      await callback()
    } catch {
      notify({
        type: 'error',
        message:
          action === 'edit'
            ? 'La modification de cette tâche n’a pas pu être ouverte.'
            : 'La demande de suppression n’a pas pu être traitée.',
      })
    } finally {
      actionLock.current = false
      setIsActionPending(false)
    }
  }

  function handleKeyDown(event) {
    if (event.key !== 'Escape' || !isOpen) return
    event.preventDefault()
    event.stopPropagation()
    setIsOpen(false)
    triggerRef.current?.focus()
  }

  const actions = (
    <>
      {typeof onEdit === 'function' && (
        <button
          type='button'
          disabled={isActionPending || typeof onEdit !== 'function'}
          onClick={() => handleAction(onEdit, 'edit')}
          aria-label={`Modifier la tâche ${title}`}
          className='inline-flex min-h-11 min-w-0 items-center gap-2 rounded-md px-2 py-2 text-left text-sm leading-5 text-muted enabled:hover:text-foreground disabled:cursor-not-allowed disabled:text-disabled'
        >
          <Icon name='edit' />{' '}
          <span className='min-w-0 [overflow-wrap:anywhere]'>Modifier</span>
        </button>
      )}
      {typeof onDelete === 'function' && (
        <button
          type='button'
          disabled={isActionPending || typeof onDelete !== 'function'}
          onClick={() => handleAction(onDelete, 'delete')}
          aria-label={`Supprimer la tâche ${title}`}
          className='inline-flex min-h-11 min-w-0 items-center gap-2 rounded-md px-2 py-2 text-left text-sm leading-5 text-muted enabled:hover:text-error disabled:cursor-not-allowed disabled:text-disabled'
        >
          <Icon name='delete' />{' '}
          <span className='min-w-0 [overflow-wrap:anywhere]'>Supprimer</span>
        </button>
      )}
    </>
  )
  if (isInline) {
    return (
      <div
        role='group'
        aria-label={`Actions pour ${title}`}
        className={combineClassNames(
          'flex min-w-0 flex-wrap gap-x-3 font-inter',
          className,
        )}
      >
        {actions}
      </div>
    )
  }
  return (
    <div
      ref={containerRef}
      onKeyDown={handleKeyDown}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false)
      }}
      className={combineClassNames('relative shrink-0 font-inter', className)}
    >
      <IconButtons
        ref={triggerRef}
        icon='more'
        size='compact'
        aria-label={`Actions pour la tâche ${title}`}
        aria-expanded={isOpen}
        aria-controls={groupId}
        onClick={() => setIsOpen((previous) => !previous)}
      />
      <div
        id={groupId}
        ref={panelRef}
        hidden={!isOpen}
        role='group'
        tabIndex={-1}
        aria-label={`Actions pour ${title}`}
        className='absolute top-full right-0 z-10 mt-2 w-44 max-w-[calc(100vw-3rem)] rounded-xl border border-input-border bg-white p-2 shadow-lg'
      >
        <div className='flex flex-col'>{actions}</div>
      </div>
    </div>
  )
}
