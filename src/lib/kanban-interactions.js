import { PROJECT_TASK_STATUSES } from '@/lib/project-task-data'

export const KANBAN_TASK_STATUSES = Object.freeze(
  PROJECT_TASK_STATUSES.filter((status) => status.value !== 'CANCELLED'),
)
export const MIN_SWIPE_DISTANCE = 56
const HORIZONTAL_DOMINANCE = 1.5

export function getKanbanStatus(value) {
  return (
    KANBAN_TASK_STATUSES.find(
      (status) => status.value === value || status.id === value,
    ) ?? null
  )
}

/** A short gesture or a predominantly vertical movement must remain ordinary scrolling. */
export function getSwipeTaskStatus(value, deltaX, deltaY) {
  if (
    !Number.isFinite(deltaX) ||
    !Number.isFinite(deltaY) ||
    Math.abs(deltaX) < MIN_SWIPE_DISTANCE ||
    Math.abs(deltaX) <= Math.abs(deltaY) * HORIZONTAL_DOMINANCE
  )
    return null
  const index = KANBAN_TASK_STATUSES.findIndex(
    (status) => status.value === value,
  )
  if (index < 0) return null
  return KANBAN_TASK_STATUSES[index + (deltaX > 0 ? 1 : -1)] ?? null
}
