import { requestApi, createRequestError } from '@/lib/api-client'
import { isProjectSummary } from '@/lib/project-data'
import { isProjectTask } from '@/lib/project-task-data'

export const PROJECTS_QUERY_KEY = Object.freeze(['projects'])
export const DASHBOARD_QUERY_KEY = Object.freeze(['projects', 'dashboard'])
export const CREATE_PROJECT_MUTATION_KEY = Object.freeze(['projects', 'create'])
export const USER_SEARCH_QUERY_KEY = Object.freeze(['users', 'search', 'pages'])

export async function fetchProjects({ signal }) {
  const result = await requestApi('/api/projects', { signal })
  if (
    !Array.isArray(result.projects) ||
    !result.projects.every(isProjectSummary)
  )
    throw createRequestError('Le service a renvoyé des projets invalides.')
  return result.projects
}

export async function createProject(values) {
  const result = await requestApi(
    '/api/projects',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    },
    ['title', 'description', 'contributors'],
  )
  if (!isProjectSummary(result.project))
    throw createRequestError(
      'La création n’a pas pu être confirmée. Actualisez la liste.',
    )
  return result.project
}

export async function searchProjectUsers(query, { signal, page = 1 }) {
  const result = await requestApi(
    `/api/users/search?query=${encodeURIComponent(query)}&page=${page}`,
    { signal },
  )
  if (
    !Array.isArray(result.users) ||
    typeof result.hasMore !== 'boolean' ||
    result.users.some(
      (user) =>
        !user ||
        typeof user.id !== 'string' ||
        typeof user.name !== 'string' ||
        typeof user.email !== 'string',
    )
  )
    throw createRequestError(
      'Le service a renvoyé des collaborateurs invalides.',
    )
  return { users: result.users, hasMore: result.hasMore }
}

export function getProjectQueryKey(projectId) {
  return [...PROJECTS_QUERY_KEY, projectId]
}

export async function fetchProject(projectId, { signal }) {
  const result = await requestApi(
    `/api/projects/${encodeURIComponent(projectId)}`,
    { signal },
  )
  if (
    !isProjectSummary(result.project) ||
    result.project.id !== projectId ||
    !Array.isArray(result.project.tasks) ||
    !result.project.tasks.every(isProjectTask) ||
    typeof result.project.canModify !== 'boolean'
  )
    throw createRequestError('Le service a renvoyé un projet invalide.')
  return result.project
}
