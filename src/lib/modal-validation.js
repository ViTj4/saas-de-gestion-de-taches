import { PROJECT_TASK_STATUSES } from '@/lib/project-task-data'
import { validateProjectDetails } from '@/lib/project-validation'
import {
  DEFAULT_TASK_PRIORITY,
  TASK_PRIORITIES,
  normalizeTaskPriority,
} from '@/lib/task-priorities'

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
            ...(person.disabled ? { disabled: true } : {}),
            ...(person.hidden ? { hidden: true } : {}),
            label:
              getText(person.label) ||
              getText(person.name) ||
              getText(person.email) ||
              'Collaborateur',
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
    priority: normalizeTaskPriority(
      task.priority === undefined ? DEFAULT_TASK_PRIORITY : task.priority,
    ),
    status:
      getText(
        typeof task.status === 'string' ? task.status : task.status?.value,
      ) || 'TODO',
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
  if (!isTask) Object.assign(errors, validateProjectDetails(values))
  if (isTask) {
    if (getText(values.title).length < 2 || getText(values.title).length > 200)
      errors.title = 'Le titre doit contenir entre 2 et 200 caractères.'
    if (getText(values.description).length > 1000)
      errors.description =
        'La description ne doit pas dépasser 1 000 caractères.'
    if (isDueDateRequired && !values.dueDate)
      errors.dueDate = 'Renseignez une échéance.'
    else if (values.dueDate && !isValidDateInput(values.dueDate))
      errors.dueDate = 'Renseignez une date valide.'
    if (!TASK_PRIORITIES.some((priority) => priority.value === values.priority))
      errors.priority = 'Choisissez une priorité valide.'
    if (!PROJECT_TASK_STATUSES.some((status) => status.value === values.status))
      errors.status = 'Choisissez un statut valide.'
  }
  const selectionName = isTask ? 'assigneeIds' : 'contributorIds'
  const allowedIds = new Set(
    getCollaboratorOptions(
      collaborators.filter((person) => person && person.isAvailable !== false),
    ).map((person) => person.value),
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
    if (task.priority !== undefined && typeof task.priority !== 'string')
      throw new Error('Invalid task priority.')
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
