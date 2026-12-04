import 'server-only'

import { requestBackend } from '@/lib/server/backend-client'
import {
  failureResponse,
  getSessionToken,
  jsonResponse,
  unauthorizedResponse,
} from '@/lib/server/project-http'
import { mapProject } from '@/lib/project-data'
import { mapProjectTask } from '@/lib/project-task-data'
import { HTTP_STATUS_CODES } from '@/lib/http-status-codes'
import { mapDashboardStats } from '@/lib/dashboard-stats'

export async function handleGetDashboard({ projectsOnly = false } = {}) {
  const token = await getSessionToken()
  if (!token) return unauthorizedResponse()
  const [assigned, accessible] = await Promise.all([
    requestBackend(
      projectsOnly
        ? '/dashboard/projects-with-tasks'
        : '/dashboard/assigned-tasks',
      { token },
    ),
    requestBackend('/projects', { token }),
  ])
  const failure =
    [assigned, accessible].find(
      (result) => result.status === HTTP_STATUS_CODES.UNAUTHORIZED,
    ) ?? [assigned, accessible].find((result) => !result.ok)
  if (failure)
    return failureResponse(
      failure,
      'Le tableau de bord n’a pas pu être chargé.',
    )
  try {
    const assignedTasks = projectsOnly
      ? assigned.data?.projects?.flatMap((project) => {
          if (
            !Array.isArray(project.tasks) ||
            project.tasks.some((task) => task.projectId !== project.id)
          )
            throw new Error('Invalid assigned project.')
          return project.tasks
        })
      : assigned.data?.tasks
    if (
      !Array.isArray(assignedTasks) ||
      !Array.isArray(accessible.data?.projects)
    )
      throw new Error('Invalid dashboard response.')
    const projects = accessible.data.projects.map(mapProject)
    const projectsById = new Map(
      projects.map((project) => [project.id, project]),
    )
    const editableProjects = new Set(
      accessible.data.projects
        .filter((project) => project.userRole === 'ADMIN')
        .map((project) => project.id),
    )
    // An old assignment must not expose a project after its membership was removed.
    const tasks = assignedTasks
      .filter((task) => projectsById.has(task.projectId))
      .map((task) => ({
        ...mapProjectTask(task, task.projectId),
        projectId: task.projectId,
        projectName: projectsById.get(task.projectId).title,
        canUpdateStatus: editableProjects.has(task.projectId),
      }))
    const assignedProjects = projects.filter((project) =>
      tasks.some((task) => task.projectId === project.id),
    )
    return jsonResponse({ success: true, tasks, projects: assignedProjects })
  } catch {
    return jsonResponse(
      {
        success: false,
        message: 'Le service a renvoyé un tableau de bord invalide.',
      },
      HTTP_STATUS_CODES.BAD_GATEWAY,
    )
  }
}

export async function handleGetDashboardStats() {
  const token = await getSessionToken()
  if (!token) return unauthorizedResponse()
  const result = await requestBackend('/dashboard/stats', { token })
  if (!result.ok)
    return failureResponse(
      result,
      'Les statistiques n’ont pas pu être chargées.',
    )
  try {
    return jsonResponse({
      success: true,
      stats: mapDashboardStats(result.data?.stats),
    })
  } catch {
    return jsonResponse(
      {
        success: false,
        message: 'Le service a renvoyé des statistiques invalides.',
      },
      HTTP_STATUS_CODES.BAD_GATEWAY,
    )
  }
}
