export const DEFAULT_TASK_PRIORITY = 'MEDIUM'

export const TASK_PRIORITIES = Object.freeze([
  Object.freeze({ value: 'URGENT', label: 'Urgente' }),
  Object.freeze({ value: 'HIGH', label: 'Haute' }),
  Object.freeze({ value: 'MEDIUM', label: 'Moyenne' }),
  Object.freeze({ value: 'LOW', label: 'Basse' }),
])

/** Accept existing lowercase UI data while emitting the backend enum. */
export function normalizeTaskPriority(priority) {
  return typeof priority === 'string' ? priority.trim().toUpperCase() : priority
}
