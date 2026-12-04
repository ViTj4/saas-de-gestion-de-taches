import { requestApi, createRequestError } from '@/lib/api-client'
import { isProjectSummary, isValidId } from '@/lib/project-data'
import { isProjectTask } from '@/lib/project-task-data'
import { mapDashboardStats } from '@/lib/dashboard-stats'

export async function fetchDashboard({ signal }, path = '/api/dashboard') {
  const result = await requestApi(path, { signal })
  if (
    !Array.isArray(result.tasks) ||
    !Array.isArray(result.projects) ||
    !result.projects.every(isProjectSummary) ||
    !result.tasks.every(
      (task) =>
        isProjectTask(task) &&
        isValidId(task.projectId) &&
        typeof task.canUpdateStatus === 'boolean' &&
        typeof task.projectName === 'string',
    )
  )
    throw createRequestError(
      'Le service a renvoyé un tableau de bord invalide.',
    )
  return {
    projects: result.projects,
    tasks: result.tasks.map((task) => ({
      ...task,
      href: `/projects/${task.projectId}#task-${task.id}`,
    })),
  }
}

export function fetchDashboardProjects(context) {
  return fetchDashboard(context, '/api/dashboard/projects')
}

export async function fetchDashboardStats({ signal }) {
  const result = await requestApi('/api/dashboard/stats', { signal })
  try {
    return mapDashboardStats(result.stats)
  } catch {
    throw createRequestError('Le service a renvoyé des statistiques invalides.')
  }
}
