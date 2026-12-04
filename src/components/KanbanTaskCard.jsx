'use client'

import { useId, useRef, useState } from 'react'
import TaskItem from '@/components/TaskItem'
import {
  getKanbanStatus,
  getSwipeTaskStatus,
  KANBAN_TASK_STATUSES,
  MIN_SWIPE_DISTANCE,
} from '@/lib/kanban-interactions'
import { cn } from '@/lib/utils'

const INTERACTIVE_SELECTOR =
  'a, button, input, select, textarea, [contenteditable=true]'
const MAX_SWIPE_PREVIEW = 64

export default function KanbanTaskCard({
  task,
  onViewTask,
  onStatusChange,
  onDragTask,
  onDragEnd,
  isDragging,
  disabled,
  headingLevel,
}) {
  const [offset, setOffset] = useState(0)
  const gesture = useRef(null)
  const suppressClick = useRef(false)
  const hintId = useId()
  const canEdit =
    typeof onStatusChange === 'function' &&
    task.canUpdateStatus === true &&
    Boolean(getKanbanStatus(task.status.value))
  const canMove = canEdit && !disabled
  const preview = getSwipeTaskStatus(task.status.value, offset, 0)

  function clearGesture() {
    gesture.current = null
    setOffset(0)
  }
  function handlePointerDown(event) {
    suppressClick.current = false
    if (event.pointerType !== 'touch') return
    if (!event.isPrimary) {
      clearGesture()
      return
    }
    if (!canMove || event.target.closest(INTERACTIVE_SELECTOR)) return
    gesture.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  function handlePointerMove(event) {
    const start = gesture.current
    if (!start || start.id !== event.pointerId || !canMove) return
    const deltaX = event.clientX - start.x
    const deltaY = event.clientY - start.y
    if (Math.abs(deltaY) > Math.abs(deltaX)) {
      clearGesture()
      return
    }
    setOffset(Math.max(-MAX_SWIPE_PREVIEW, Math.min(MAX_SWIPE_PREVIEW, deltaX)))
  }
  function handlePointerUp(event) {
    const start = gesture.current
    clearGesture()
    if (!start || start.id !== event.pointerId || !canMove) return
    const deltaX = event.clientX - start.x
    const deltaY = event.clientY - start.y
    if (Math.abs(deltaX) >= MIN_SWIPE_DISTANCE) suppressClick.current = true
    const nextStatus = getSwipeTaskStatus(task.status.value, deltaX, deltaY)
    if (nextStatus) onStatusChange(task, nextStatus.value)
  }

  return (
    <div
      data-kanban-task={task.id}
      draggable={canMove}
      onDragStart={(event) => {
        if (!canMove || event.target.closest(INTERACTIVE_SELECTOR)) {
          event.preventDefault()
          return
        }
        event.dataTransfer.effectAllowed = 'move'
        event.dataTransfer.setData('text/plain', task.id)
        onDragTask(task)
      }}
      onDragEnd={onDragEnd}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={clearGesture}
      onLostPointerCapture={clearGesture}
      onClickCapture={(event) => {
        if (!suppressClick.current) return
        suppressClick.current = false
        event.preventDefault()
        event.stopPropagation()
      }}
      className={cn(
        'relative min-w-0 rounded-xl border border-ui-border bg-white',
        canEdit && '[touch-action:pan-y_pinch-zoom]',
        canMove && 'cursor-grab active:cursor-grabbing',
        isDragging && 'opacity-50',
        disabled && 'opacity-75',
      )}
      style={offset ? { transform: `translateX(${offset}px)` } : undefined}
      aria-busy={disabled || undefined}
    >
      <TaskItem
        task={task}
        onView={onViewTask}
        headingLevel={headingLevel}
        className='border-0'
      />
      {canEdit && (
        <div className='border-t border-ui-border px-4 py-3'>
          <label className='block text-xs leading-5 text-muted'>
            <span className='sr-only'>Statut de la tâche « {task.title} »</span>
            <select
              aria-describedby={hintId}
              value={task.status.value}
              disabled={disabled}
              onChange={(event) => onStatusChange(task, event.target.value)}
              className='min-h-11 w-full min-w-0 rounded-md border border-input-border bg-white px-3 py-2 text-sm text-foreground disabled:cursor-wait'
            >
              {KANBAN_TASK_STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </label>
          <p id={hintId} className='mt-2 text-xs leading-5 text-muted'>
            Glissez à droite pour avancer, à gauche pour revenir.
          </p>
        </div>
      )}
      {typeof onStatusChange === 'function' && !canEdit && (
        <p className='border-t border-ui-border px-4 py-3 text-xs leading-5 text-muted'>
          Seul un administrateur du projet peut modifier le statut.
        </p>
      )}
      {preview && (
        <p
          aria-hidden={true}
          className='pointer-events-none absolute right-3 bottom-3 left-3 rounded-lg bg-foreground px-3 py-2 text-center text-sm text-white'
        >
          Passer à « {preview.label} »
        </p>
      )}
    </div>
  )
}
