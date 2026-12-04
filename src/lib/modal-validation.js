import { validateProjectDetails } from './project-validation.js'
import { validateTaskFields } from './task-rules.js'
import {
  DEFAULT_TASK_PRIORITY,
  normalizeTaskPriority,
} from './task-priorities.js'

export { isValidDateInput } from './task-rules.js'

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

export function validateEntityValues(
  values,
  { entityType = 'task', collaborators = [], isDueDateRequired = true } = {},
) {
  const isTask = entityType === 'task'
  const errors = isTask
    ? validateTaskFields(values, { isDueDateRequired, isStatusRequired: true })
    : validateProjectDetails(values)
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
