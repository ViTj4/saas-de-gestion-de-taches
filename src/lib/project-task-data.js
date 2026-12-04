import { isValidId, mapPerson } from '@/lib/project-data'

export const PROJECT_TASK_STATUSES = Object.freeze([
  Object.freeze({ value: 'TODO', id: 'todo', label: 'À faire', color: 'red' }),
  Object.freeze({
    value: 'IN_PROGRESS',
    id: 'in-progress',
    label: 'En cours',
    color: 'yellow',
  }),
  Object.freeze({
    value: 'DONE',
    id: 'done',
    label: 'Terminée',
    color: 'green',
  }),
  Object.freeze({
    value: 'CANCELLED',
    id: 'cancelled',
    label: 'Annulée',
    color: 'gray',
  }),
])

function mapDate(value) {
  if (typeof value !== 'string' || Number.isNaN(new Date(value).getTime()))
    throw new Error('Invalid task date.')
  return new Date(value).toISOString()
}

/** Only public fields reach the client; assignment IDs belong to users, not joins. */
export function mapProjectTask(task, projectId) {
  const status = PROJECT_TASK_STATUSES.find(
    (item) => item.value === task?.status,
  )
  if (
    !task ||
    !isValidId(task.id) ||
    task.projectId !== projectId ||
    typeof task.title !== 'string' ||
    !task.title.trim() ||
    !status ||
    !['LOW', 'MEDIUM', 'HIGH', 'URGENT'].includes(task.priority) ||
    !Array.isArray(task.assignees) ||
    !Array.isArray(task.comments)
  )
    throw new Error('Invalid project task.')
  const assignees = Array.from(
    new Map(
      task.assignees.map((assignment) => {
        const person = mapPerson(assignment.user)
        const assignedAt = assignment.assignedAt
          ? mapDate(assignment.assignedAt)
          : null
        return [person.id, { ...person, assignedAt }]
      }),
    ).values(),
  )
  return {
    id: task.id,
    title: task.title,
    description: typeof task.description === 'string' ? task.description : '',
    status: { ...status },
    priority: task.priority,
    firstAssignedAt:
      task.assignees
        .map((assignment) =>
          assignment.assignedAt ? mapDate(assignment.assignedAt) : null,
        )
        .filter(Boolean)
        .sort()[0] ?? null,
    dueDate: task.dueDate ? mapDate(task.dueDate).slice(0, 10) : '',
    assignees,
    comments: task.comments.map(mapTaskComment),
  }
}

export function isProjectTask(task) {
  const isPerson = (person) =>
    Boolean(person && isValidId(person.id) && typeof person.name === 'string')
  return Boolean(
    task &&
    isValidId(task.id) &&
    typeof task.title === 'string' &&
    typeof task.description === 'string' &&
    typeof task.dueDate === 'string' &&
    (task.firstAssignedAt == null ||
      (typeof task.firstAssignedAt === 'string' &&
        !Number.isNaN(new Date(task.firstAssignedAt).getTime()))) &&
    ['LOW', 'MEDIUM', 'HIGH', 'URGENT'].includes(task.priority) &&
    PROJECT_TASK_STATUSES.some(
      (status) =>
        status.value === task.status?.value && status.id === task.status.id,
    ) &&
    Array.isArray(task.assignees) &&
    task.assignees.every(isPerson) &&
    Array.isArray(task.comments) &&
    task.comments.every(isTaskComment),
  )
}

export function isTaskComment(comment) {
  return Boolean(
    comment &&
    isValidId(comment.id) &&
    typeof comment.content === 'string' &&
    typeof comment.createdAt === 'string' &&
    !Number.isNaN(new Date(comment.createdAt).getTime()) &&
    comment.author &&
    isValidId(comment.author.id) &&
    typeof comment.author.name === 'string',
  )
}

export function mapTaskComment(comment) {
  if (!comment || !isValidId(comment.id) || typeof comment.content !== 'string')
    throw new Error('Invalid task comment.')
  return {
    id: comment.id,
    content: comment.content,
    createdAt: mapDate(comment.createdAt),
    author: mapPerson(comment.author),
  }
}
