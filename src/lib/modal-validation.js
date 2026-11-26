import { TASK_STATUSES } from '@/lib/task-selectors'

export const TASK_STATUS_OPTIONS = Object.freeze(
  TASK_STATUSES.map((status) =>
    Object.freeze({
      ...status,
      label: status.id === 'done' ? 'Terminée' : status.label,
    }),
  ),
)

function getText(value) {
  return typeof value === 'string' ? value.trim() : ''
}
function getIds(value) {
  if (!Array.isArray(value)) return []
  return [
    ...new Set(
      value
        .filter((id) => typeof id === 'string' || typeof id === 'number')
        .map(String),
    ),
  ].sort()
}

export function getCollaboratorOptions(collaborators = []) {
  return Array.from(
    new Map(
      collaborators
        .filter(
          (person) => person && person.id !== undefined && person.id !== null,
        )
        .map((person) => [
          String(person.id),
          {
            value: String(person.id),
            label:
              getText(person.name) || getText(person.email) || 'Collaborateur',
          },
        ]),
    ).values(),
  )
}

export function createProjectValues(project = {}) {
  return {
    title: getText(project.title),
    description: getText(project.description),
    contributorIds: getIds(
      project.contributorIds ?? project.members?.map((person) => person.id),
    ),
  }
}

export function createTaskValues(task = {}) {
  return {
    title: getText(task.title),
    description: getText(task.description),
    dueDate: getText(task.dueDate),
    assigneeIds: getIds(
      task.assigneeIds ?? task.assignees?.map((person) => person.id),
    ),
    statusId: getText(task.statusId ?? task.status?.id) || 'todo',
  }
}

export function isValidDateInput(value) {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value.startsWith('0000')
  )
    return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  )
}

export function validateEntityValues(
  values,
  { entityType = 'task', collaborators = [], isDueDateRequired = true } = {},
) {
  const errors = {}
  if (!getText(values.title)) errors.title = 'Renseignez un titre.'
  if (!getText(values.description))
    errors.description = 'Renseignez une description.'
  const isTask = entityType === 'task'
  if (isTask) {
    if (isDueDateRequired && !values.dueDate)
      errors.dueDate = 'Renseignez une échéance.'
    else if (values.dueDate && !isValidDateInput(values.dueDate))
      errors.dueDate = 'Renseignez une date valide.'
    if (!TASK_STATUS_OPTIONS.some((status) => status.id === values.statusId))
      errors.statusId = 'Choisissez un statut valide.'
  }
  const selectionName = isTask ? 'assigneeIds' : 'contributorIds'
  const allowedIds = new Set(
    getCollaboratorOptions(collaborators).map((person) => person.value),
  )
  if (
    !Array.isArray(values[selectionName]) ||
    values[selectionName].some((id) => !allowedIds.has(id))
  )
    errors[selectionName] = 'Choisissez des collaborateurs disponibles.'
  return errors
}

/** The generation callback returns drafts, never already-persisted tasks. */
export function normalizeAiTasks(result, collaborators = []) {
  if (!Array.isArray(result) || result.length === 0)
    throw new Error('Expected a non-empty array of task drafts.')
  return result.map((task) => {
    if (!task || typeof task !== 'object' || Array.isArray(task))
      throw new Error('Invalid task draft.')
    if (task.assigneeIds !== undefined && !Array.isArray(task.assigneeIds))
      throw new Error('Invalid assignee identifiers.')
    if (
      task.assigneeIds?.some(
        (id) => typeof id !== 'string' && typeof id !== 'number',
      )
    )
      throw new Error('Invalid assignee identifier.')
    if (task.statusId !== undefined && typeof task.statusId !== 'string')
      throw new Error('Invalid task status.')
    if (task.dueDate !== undefined && typeof task.dueDate !== 'string')
      throw new Error('Invalid task due date.')
    const values = createTaskValues(task)
    const errors = validateEntityValues(values, {
      collaborators,
      isDueDateRequired: false,
    })
    if (Object.keys(errors).length > 0)
      throw new Error('Invalid generated task fields.')
    return values
  })
}
