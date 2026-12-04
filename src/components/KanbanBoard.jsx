'use client'

import { useId, useRef, useState } from 'react'
import TasksList from '@/components/TasksList'
import KanbanTaskCard from '@/components/KanbanTaskCard'
import { getKanbanStatus } from '@/lib/kanban-interactions'
import { getKanbanColumns, TASK_STATUSES } from '@/lib/task-selectors'
import { cn as combineClassNames } from '@/lib/utils'

export default function KanbanBoard({
  tasks = [],
  statuses = TASK_STATUSES,
  onViewTask,
  headingLevel = 2,
  className,
  onStatusChange,
  disabled = false,
}) {
  const generatedId = useId()
  const [draggedTaskId, setDraggedTaskId] = useState(null)
  const [dropColumn, setDropColumn] = useState(null)
  const [interactionError, setInteractionError] = useState('')
  const focusAfterMove = useRef(null)
  const boardRef = useRef(null)
  const safeHeadingLevel = [2, 3, 4, 5].includes(headingLevel)
    ? headingLevel
    : 2
  const Heading = `h${safeHeadingLevel}`
  const columns = getKanbanColumns(tasks, statuses)
  const isInteractive = typeof onStatusChange === 'function'
  const draggedTask = tasks.find((task) => task.id === draggedTaskId)
  function clearDrag() {
    setDraggedTaskId(null)
    setDropColumn(null)
  }
  async function changeStatus(task, value) {
    if (disabled || !task.canUpdateStatus || !isInteractive) return
    const previousFocus = document.activeElement
    const shouldRestoreFocus = previousFocus?.closest(
      `[data-kanban-task='${task.id}']`,
    )
    const changeId = `${task.projectId}-${task.id}`
    focusAfterMove.current = changeId
    setInteractionError('')
    try {
      await onStatusChange(task, value)
    } catch {
      setInteractionError('Le statut n’a pas pu être modifié. Réessayez.')
    }
    if (shouldRestoreFocus && focusAfterMove.current === changeId) {
      requestAnimationFrame(() => {
        if (
          document.activeElement === document.body ||
          document.activeElement === previousFocus
        )
          boardRef.current
            ?.querySelector(`[data-kanban-task='${task.id}'] select`)
            ?.focus({ preventScroll: true })
      })
    }
  }
  return (
    <div
      ref={boardRef}
      className={combineClassNames(
        'grid min-w-0 grid-cols-1 items-start gap-5 font-inter xl:grid-cols-3',
        className,
      )}
    >
      {isInteractive && (
        <p className='text-sm leading-6 text-muted xl:col-span-3'>
          Sur ordinateur, déplacez une tâche vers une autre colonne. Sur mobile,
          glissez vers la droite pour avancer ou vers la gauche pour revenir. Le
          sélecteur de statut est aussi accessible au clavier.
        </p>
      )}
      {interactionError && (
        <p role='alert' className='text-sm text-error xl:col-span-3'>
          {interactionError}
        </p>
      )}
      {columns.map((column) => {
        const titleId = `${generatedId}-${column.id}`
        return (
          <section
            key={column.id}
            aria-labelledby={titleId}
            data-kanban-column={column.id}
            onDragOver={(event) => {
              const status = getKanbanStatus(column.id)
              if (
                !isInteractive ||
                disabled ||
                !draggedTask?.canUpdateStatus ||
                !status ||
                status.value === draggedTask.status.value
              )
                return
              event.preventDefault()
              event.dataTransfer.dropEffect = 'move'
              setDropColumn(column.id)
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget))
                setDropColumn(null)
            }}
            onDrop={(event) => {
              event.preventDefault()
              const status = getKanbanStatus(column.id)
              const taskId = event.dataTransfer.getData('text/plain')
              if (
                !disabled &&
                draggedTask?.id === taskId &&
                status &&
                status.value !== draggedTask.status.value
              )
                changeStatus(draggedTask, status.value)
              clearDrag()
            }}
            className={combineClassNames(
              'h-full min-w-0 rounded-xl border border-brand-soft bg-white p-4 sm:p-5',
              dropColumn === column.id && 'bg-brand-soft ring-2 ring-link',
            )}
          >
            <Heading
              id={titleId}
              className='mb-6 flex min-w-0 flex-wrap items-center gap-2 text-base leading-6 font-normal text-foreground'
            >
              <span className='min-w-0 [overflow-wrap:anywhere]'>
                {column.label}
              </span>
              <span className='inline-flex min-w-6 items-center justify-center rounded-full bg-ui-border px-2 py-0.5 text-xs leading-4 text-tag-gray-foreground'>
                {column.tasks.length}
                <span className='sr-only'>
                  {' '}
                  tâche{column.tasks.length !== 1 ? 's' : ''}
                </span>
              </span>
            </Heading>
            {isInteractive && column.tasks.length > 0 ? (
              <ul
                aria-label={`Tâches — ${column.label}`}
                className='flex min-w-0 flex-col gap-4'
              >
                {column.tasks.map((task) => (
                  <li key={task.id} className='min-w-0 overflow-x-clip'>
                    <KanbanTaskCard
                      task={task}
                      onViewTask={onViewTask}
                      headingLevel={safeHeadingLevel + 1}
                      onStatusChange={changeStatus}
                      disabled={disabled}
                      onDragTask={(item) => setDraggedTaskId(item.id)}
                      onDragEnd={clearDrag}
                      isDragging={draggedTaskId === task.id}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <TasksList
                tasks={column.tasks}
                onViewTask={onViewTask}
                headingLevel={safeHeadingLevel + 1}
                emptyMessage='Aucune tâche pour le moment.'
                aria-label={`Tâches — ${column.label}`}
              />
            )}
          </section>
        )
      })}
    </div>
  )
}
