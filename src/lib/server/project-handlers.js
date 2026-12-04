import 'server-only'

import { HTTP_STATUS_CODES } from '@/lib/http-status-codes'
import {
  jsonResponse,
  getSessionToken,
  unauthorizedResponse,
  failureResponse,
} from '@/lib/server/project-http'
import { requestBackend } from '@/lib/server/backend-client'
import {
  isValidId,
  mapProject,
  mapSearchUsers,
  withProjectProgress,
} from '@/lib/project-data'
import { mapProjectTask } from '@/lib/project-task-data'
import {
  isValidContributorEmail,
  validateProjectDetails,
} from '@/lib/project-validation'

const PROGRESS_BATCH_SIZE = 4

async function loadProgress(project, token) {
  if (project.totalTaskCount === 0) return project
  const result = await requestBackend(`/projects/${project.id}`, { token })
  if (result.status === HTTP_STATUS_CODES.UNAUTHORIZED)
    throw Object.assign(new Error('Session expired.'), {
      status: result.status,
    })
  if (!result.ok || result.data?.project?.id !== project.id) return project
  try {
    return withProjectProgress(project, result.data.project.tasks)
  } catch {
    return project
  }
}

export async function handleGetProjects() {
  const token = await getSessionToken()
  if (!token) return unauthorizedResponse()
  const result = await requestBackend('/projects', { token })
  if (!result.ok)
    return failureResponse(
      result,
      'La liste des projets n’a pas pu être chargée.',
    )
  try {
    if (!Array.isArray(result.data?.projects))
      throw new Error('Invalid project list.')
    const projects = result.data.projects.map(mapProject)
    const summaries = []
    // Only non-empty projects need details; bound concurrent backend requests.
    for (let start = 0; start < projects.length; start += PROGRESS_BATCH_SIZE) {
      const batch = await Promise.all(
        projects
          .slice(start, start + PROGRESS_BATCH_SIZE)
          .map((project) => loadProgress(project, token)),
      )
      summaries.push(...batch)
    }
    return jsonResponse({ success: true, projects: summaries })
  } catch (error) {
    if (error.status === HTTP_STATUS_CODES.UNAUTHORIZED)
      return unauthorizedResponse()
    return jsonResponse(
      {
        success: false,
        message: 'Le service a renvoyé une liste de projets invalide.',
      },
      HTTP_STATUS_CODES.BAD_GATEWAY,
    )
  }
}

export async function handleCreateProject(request) {
  if (request.headers.get('origin') !== new URL(request.url).origin)
    return jsonResponse(
      { success: false, message: 'Origine de la requête non autorisée.' },
      HTTP_STATUS_CODES.FORBIDDEN,
    )
  if (
    request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !==
    'application/json'
  )
    return jsonResponse(
      { success: false, message: 'Une requête JSON est attendue.' },
      HTTP_STATUS_CODES.UNSUPPORTED_MEDIA_TYPE,
    )
  const token = await getSessionToken()
  if (!token) return unauthorizedResponse()
  let values
  try {
    values = await request.json()
  } catch {
    return jsonResponse(
      { success: false, message: 'La requête est invalide.' },
      HTTP_STATUS_CODES.BAD_REQUEST,
    )
  }
  const errors = validateProjectDetails({
    title: values?.name,
    description: values?.description,
  })
  const contributors = values?.contributors ?? []
  if (
    !Array.isArray(contributors) ||
    contributors.some((email) => !isValidContributorEmail(email))
  )
    errors.contributors = 'Choisissez des collaborateurs valides.'
  if (Object.keys(errors).length > 0)
    return jsonResponse(
      { success: false, message: 'Vérifiez les champs du formulaire.', errors },
      HTTP_STATUS_CODES.BAD_REQUEST,
    )
  const body = {
    name: values.name.trim(),
    description: values.description.trim(),
    contributors: [
      ...new Set(contributors.map((email) => email.trim().toLowerCase())),
    ],
  }
  const result = await requestBackend('/projects', {
    method: 'POST',
    body,
    token,
  })
  if (!result.ok)
    return failureResponse(
      result,
      'La création n’a pas pu être confirmée. Vérifiez la liste avant de réessayer.',
    )
  try {
    return jsonResponse(
      { success: true, project: mapProject(result.data?.project) },
      HTTP_STATUS_CODES.CREATED,
    )
  } catch {
    return jsonResponse(
      {
        success: false,
        message:
          'Le projet a été enregistré, mais sa réponse est invalide. Actualisez la liste.',
      },
      HTTP_STATUS_CODES.BAD_GATEWAY,
    )
  }
}

export async function handleSearchProjectUsers(request) {
  const token = await getSessionToken()
  if (!token) return unauthorizedResponse()
  const query = new URL(request.url).searchParams.get('query')?.trim() ?? ''
  const page = Number(new URL(request.url).searchParams.get('page') ?? 1)
  if (query.length > 100 || !Number.isInteger(page) || page < 1 || page > 10000)
    return jsonResponse(
      {
        success: false,
        message: 'Les paramètres de recherche sont invalides.',
      },
      HTTP_STATUS_CODES.BAD_REQUEST,
    )
  const result = await requestBackend(
    `/users/search?query=${encodeURIComponent(query)}&page=${page}`,
    { token },
  )
  if (!result.ok)
    return failureResponse(result, 'La recherche de collaborateurs a échoué.')
  try {
    if (typeof result.data?.hasMore !== 'boolean')
      throw new Error('Invalid user pagination.')
    return jsonResponse({
      success: true,
      users: mapSearchUsers(result.data?.users),
      hasMore: result.data.hasMore,
    })
  } catch {
    return jsonResponse(
      {
        success: false,
        message: 'Le service a renvoyé des collaborateurs invalides.',
      },
      HTTP_STATUS_CODES.BAD_GATEWAY,
    )
  }
}

export async function handleGetProject(projectId) {
  const token = await getSessionToken()
  if (!token) return unauthorizedResponse()
  if (!isValidId(projectId))
    return jsonResponse(
      { success: false, message: 'Projet introuvable.' },
      HTTP_STATUS_CODES.NOT_FOUND,
    )
  const result = await requestBackend(`/projects/${projectId}`, { token })
  if (result.status === HTTP_STATUS_CODES.NOT_FOUND)
    return jsonResponse(
      { success: false, message: 'Projet introuvable.' },
      HTTP_STATUS_CODES.NOT_FOUND,
    )
  if (!result.ok)
    return failureResponse(result, 'Le projet n’a pas pu être chargé.')
  const tasksResult = await requestBackend(`/projects/${projectId}/tasks`, {
    token,
  })
  if (!tasksResult.ok)
    return failureResponse(
      tasksResult,
      'Les tâches n’ont pas pu être chargées.',
    )
  try {
    const project = mapProject(result.data?.project)
    if (project.id !== projectId || !Array.isArray(tasksResult.data?.tasks))
      throw new Error('Invalid project detail.')
    const tasks = tasksResult.data.tasks.map((task) =>
      mapProjectTask(task, projectId),
    )
    return jsonResponse({
      success: true,
      project: {
        ...withProjectProgress(
          project,
          tasks.map((task) => ({ status: task.status.value })),
        ),
        members: mapSearchUsers([
          result.data.project.owner,
          ...result.data.project.members.map((membership) => membership.user),
        ])
          .map((person) => ({
            ...person,
            name: person.name.trim() || person.email,
          }))
          .filter(
            (person, index, people) =>
              people.findIndex((candidate) => candidate.id === person.id) ===
              index,
          ),
        canModify: result.data.project.userRole === 'ADMIN',
        tasks,
      },
    })
  } catch {
    return jsonResponse(
      { success: false, message: 'Le service a renvoyé un projet invalide.' },
      HTTP_STATUS_CODES.BAD_GATEWAY,
    )
  }
}
