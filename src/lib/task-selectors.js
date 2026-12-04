import { TASK_PRIORITIES, normalizeTaskPriority } from './task-priorities.js'

const NO_DUE_DATE_SORT_KEY = '9999-12-31'

export const TASK_STATUSES = Object.freeze([
  Object.freeze({ id: 'todo', label: 'À faire', color: 'red' }),
  Object.freeze({ id: 'in-progress', label: 'En cours', color: 'yellow' }),
  Object.freeze({ id: 'done', label: 'Terminées', color: 'green' }),
])

function getPriorityRank(priority) {
  const normalizedPriority = normalizeTaskPriority(priority)
  const rank = TASK_PRIORITIES.findIndex(
    (option) => option.value === normalizedPriority,
  )
  return rank === -1 ? TASK_PRIORITIES.length : rank
}

function normalizeSearchText(value) {
  if (typeof value !== 'string') return ''
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('fr-FR')
    .trim()
}

/** Priority precedes deadline; ES2020 stable sorting preserves ties. */
export function sortTasksByPriority(tasks) {
  return [...tasks].sort(
    (first, second) =>
      getPriorityRank(first.priority) - getPriorityRank(second.priority) ||
      (first.dueDate || NO_DUE_DATE_SORT_KEY).localeCompare(
        second.dueDate || NO_DUE_DATE_SORT_KEY,
      ),
  )
}

export function filterProjectTasks(
  tasks,
  {
    search = '',
    status = '',
    assigneeId = '',
    dueBefore = '',
    priority = '',
  } = {},
) {
  return filterTasks(tasks, search).filter(
    (task) =>
      (!status || task.status.value === status) &&
      (!assigneeId ||
        task.assignees.some((person) => person.id === assigneeId)) &&
      (!dueBefore || (task.dueDate && task.dueDate <= dueBefore)) &&
      (!priority || task.priority === priority),
  )
}

/** Projects are ranked by their most urgent unfinished assigned task. */
export function getAssignedProjects(projects, tasks) {
  return projects
    .map((project) => {
      const assignedTasks = sortTasksByPriority(
        tasks.filter((task) => task.projectId === project.id),
      )
      const activeTasks = assignedTasks.filter(
        (task) => !['DONE', 'CANCELLED'].includes(task.status.value),
      )
      return { ...project, assignedTasks, nextTask: activeTasks[0] ?? null }
    })
    .filter((project) => project.assignedTasks.length > 0)
    .sort((first, second) => {
      if (!first.nextTask && !second.nextTask)
        return first.title.localeCompare(second.title, 'fr')
      if (!first.nextTask) return 1
      if (!second.nextTask) return -1
      return (
        getPriorityRank(first.nextTask.priority) -
          getPriorityRank(second.nextTask.priority) ||
        (first.nextTask.dueDate || NO_DUE_DATE_SORT_KEY).localeCompare(
          second.nextTask.dueDate || NO_DUE_DATE_SORT_KEY,
        ) ||
        first.title.localeCompare(second.title, 'fr')
      )
    })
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

export function filterProjects(projects, query) {
  const normalizedQuery = normalizeSearchText(query)
  if (!normalizedQuery) return projects
  return projects.filter((project) =>
    normalizeSearchText(`${project.title} ${project.description}`).includes(
      normalizedQuery,
    ),
  )
}

/** Project and task searches share accent-insensitive matching. */
export function filterAssignedProjects(projects, tasks, query) {
  if (!normalizeSearchText(query)) return projects
  const matchingProjects = new Set(
    filterProjects(projects, query).map((project) => project.id),
  )
  const matchingProjectIds = new Set(
    filterTasks(tasks, query).map((task) => task.projectId),
  )
  return projects.filter(
    (project) =>
      matchingProjects.has(project.id) || matchingProjectIds.has(project.id),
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
