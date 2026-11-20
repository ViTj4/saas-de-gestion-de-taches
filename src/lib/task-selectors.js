const PRIORITY_RANKS = Object.freeze({ high: 0, medium: 1, low: 2 })

export const TASK_STATUSES = Object.freeze([
  Object.freeze({ id: 'todo', label: 'À faire', color: 'red' }),
  Object.freeze({ id: 'in-progress', label: 'En cours', color: 'yellow' }),
  Object.freeze({ id: 'done', label: 'Terminées', color: 'green' }),
])

function getPriorityRank(priority) {
  return Object.prototype.hasOwnProperty.call(PRIORITY_RANKS, priority)
    ? PRIORITY_RANKS[priority]
    : Object.keys(PRIORITY_RANKS).length
}

function normalizeSearchText(value) {
  if (typeof value !== 'string') return ''
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('fr-FR')
    .trim()
}

/** ES2020 stable sorting retains the incoming order for equal priorities. */
export function sortTasksByPriority(tasks) {
  return [...tasks].sort(
    (first, second) =>
      getPriorityRank(first.priority) - getPriorityRank(second.priority),
  )
}

export function filterTasks(tasks, query) {
  const normalizedQuery = normalizeSearchText(query)
  if (!normalizedQuery) return tasks
  return tasks.filter((task) =>
    [task.title, task.description, task.projectName].some((value) =>
      normalizeSearchText(value).includes(normalizedQuery),
    ),
  )
}

/** Unknown statuses remain visible rather than silently dropping a task. */
export function getKanbanColumns(tasks, statuses = TASK_STATUSES) {
  const knownStatusIds = new Set(statuses.map((status) => status.id))
  const columns = statuses.map((status) => ({
    ...status,
    tasks: tasks.filter((task) => task.status?.id === status.id),
  }))
  const unclassifiedTasks = tasks.filter(
    (task) => !knownStatusIds.has(task.status?.id),
  )
  if (unclassifiedTasks.length === 0) return columns
  return [
    ...columns,
    {
      id: 'unclassified',
      label: 'Statut à préciser',
      color: 'gray',
      tasks: unclassifiedTasks,
    },
  ]
}
