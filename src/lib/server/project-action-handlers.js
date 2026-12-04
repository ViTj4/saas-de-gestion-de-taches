import 'server-only'

import { HTTP_STATUS_CODES } from '@/lib/http-status-codes'
import { mapProject, mapSearchUsers, isValidId } from '@/lib/project-data'
import {
  mapProjectTask,
  mapTaskComment,
  PROJECT_TASK_STATUSES,
} from '@/lib/project-task-data'
import { validateTaskDetails } from '@/lib/task-validation'
import {
  validateProjectDetails,
  isValidContributorEmail,
} from '@/lib/project-validation'
import { requestBackend } from '@/lib/server/backend-client'
import {
  jsonResponse,
  failureResponse,
  readProjectActionRequest,
} from '@/lib/server/project-http'

const UNCERTAIN_WRITE_MESSAGE =
  'L’opération n’a pas pu être confirmée. Actualisez le projet avant de réessayer.'

function validationResponse(errors) {
  return jsonResponse(
    { success: false, message: 'Vérifiez les champs du formulaire.', errors },
    HTTP_STATUS_CODES.BAD_REQUEST,
  )
}

/** Forward only status so a board gesture cannot overwrite a task's other fields. */
export async function handleUpdateTaskStatus(request, { projectId, taskId }) {
  const context = await readProjectActionRequest(request, { projectId, taskId })
  if (context.response) return context.response
  const { token, values } = context
  if (
    Object.keys(values).some((key) => key !== 'status') ||
    !PROJECT_TASK_STATUSES.some(
      (status) =>
        status.value === values.status && status.value !== 'CANCELLED',
    )
  )
    return validationResponse({
      status: 'Choisissez À faire, En cours ou Terminée.',
    })
  const project = await requestBackend(`/projects/${projectId}`, { token })
  if (!project.ok)
    return failureResponse(
      project,
      'Les droits sur ce projet n’ont pas pu être vérifiés.',
    )
  if (
    project.data?.project?.id !== projectId ||
    project.data.project.userRole !== 'ADMIN'
  )
    return failureResponse({ status: HTTP_STATUS_CODES.FORBIDDEN })
  const result = await requestBackend(
    `/projects/${projectId}/tasks/${taskId}`,
    {
      method: 'PUT',
      token,
      body: { status: values.status },
    },
  )
  if (!result.ok) return failureResponse(result, UNCERTAIN_WRITE_MESSAGE)
  try {
    const task = mapProjectTask(result.data?.task, projectId)
    if (task.id !== taskId || task.status.value !== values.status)
      throw new Error('Invalid task status response.')
    return jsonResponse({ success: true, task })
  } catch {
    return jsonResponse(
      {
        success: false,
        message:
          'Le nouveau statut n’a pas pu être confirmé. Actualisez le projet.',
      },
      HTTP_STATUS_CODES.BAD_GATEWAY,
    )
  }
}

export async function handleSaveTask(request, { projectId, taskId }) {
  const context = await readProjectActionRequest(request, { projectId, taskId })
  if (context.response) return context.response
  const { token, values } = context
  const errors = validateTaskDetails(values)
  if (!taskId && values.status && values.status !== 'TODO')
    errors.status = 'Une nouvelle tâche démarre avec le statut À faire.'
  if (Object.keys(errors).length) return validationResponse(errors)
  const body = {
    title: values.title.trim(),
    description: values.description.trim(),
    priority: values.priority,
    dueDate: values.dueDate ? `${values.dueDate}T00:00:00.000Z` : null,
    assigneeIds: [...new Set(values.assigneeIds)],
  }
  if (taskId) {
    const project = await requestBackend(`/projects/${projectId}`, { token })
    if (!project.ok)
      return failureResponse(
        project,
        'Les droits sur ce projet n’ont pas pu être vérifiés.',
      )
    if (project.data?.project?.userRole !== 'ADMIN')
      return failureResponse({ status: HTTP_STATUS_CODES.FORBIDDEN })
    const current = await requestBackend(
      `/projects/${projectId}/tasks/${taskId}`,
      { token },
    )
    if (!current.ok)
      return failureResponse(
        current,
        'La tâche n’a pas pu être chargée avant modification.',
      )
    try {
      const task = mapProjectTask(current.data?.task, projectId)
      if (task.id !== taskId) throw new Error('Invalid task ID.')
      body.status = values.status ?? task.status.value
      const previousIds = task.assignees.map((person) => person.id).sort()
      const nextIds = [...body.assigneeIds].sort()
      // The backend recreates assignments when this field is present, resetting their dates.
      if (JSON.stringify(previousIds) === JSON.stringify(nextIds))
        delete body.assigneeIds
    } catch {
      return jsonResponse(
        { success: false, message: 'Le service a renvoyé une tâche invalide.' },
        HTTP_STATUS_CODES.BAD_GATEWAY,
      )
    }
  }
  // Creation uses the backend default; updates explicitly preserve or change status.
  const result = await requestBackend(
    `/projects/${projectId}/tasks${taskId ? `/${taskId}` : ''}`,
    {
      method: taskId ? 'PUT' : 'POST',
      token,
      body,
    },
  )
  if (!result.ok) return failureResponse(result, UNCERTAIN_WRITE_MESSAGE)
  try {
    const task = mapProjectTask(result.data?.task, projectId)
    if (taskId && task.id !== taskId)
      throw new Error('Invalid updated task ID.')
    return jsonResponse(
      { success: true, task },
      taskId ? HTTP_STATUS_CODES.OK : HTTP_STATUS_CODES.CREATED,
    )
  } catch {
    return jsonResponse(
      {
        success: false,
        message:
          'La tâche a été enregistrée, mais sa réponse est invalide. Actualisez le projet.',
      },
      HTTP_STATUS_CODES.BAD_GATEWAY,
    )
  }
}

export async function handleDeleteProject(request, { projectId }) {
  const context = await readProjectActionRequest(request, {
    projectId,
    hasBody: false,
  })
  if (context.response) return context.response
  const result = await requestBackend(`/projects/${projectId}`, {
    method: 'DELETE',
    token: context.token,
  })
  if (!result.ok) return failureResponse(result, UNCERTAIN_WRITE_MESSAGE)
  return jsonResponse({ success: true, projectId })
}

export async function handleDeleteTask(request, { projectId, taskId }) {
  const context = await readProjectActionRequest(request, {
    projectId,
    taskId,
    hasBody: false,
  })
  if (context.response) return context.response
  const result = await requestBackend(
    `/projects/${projectId}/tasks/${taskId}`,
    { method: 'DELETE', token: context.token },
  )
  if (!result.ok) return failureResponse(result, UNCERTAIN_WRITE_MESSAGE)
  return jsonResponse({ success: true, taskId })
}

export async function handleCreateTaskComment(request, { projectId, taskId }) {
  const context = await readProjectActionRequest(request, { projectId, taskId })
  if (context.response) return context.response
  const { token, values } = context
  if (
    typeof values.content !== 'string' ||
    !values.content.trim() ||
    values.content.trim().length > 2000
  )
    return validationResponse({
      content: 'Le commentaire doit contenir entre 1 et 2 000 caractères.',
    })
  const result = await requestBackend(
    `/projects/${projectId}/tasks/${taskId}/comments`,
    {
      method: 'POST',
      token,
      body: { content: values.content.trim() },
    },
  )
  if (!result.ok) return failureResponse(result, UNCERTAIN_WRITE_MESSAGE)
  try {
    return jsonResponse(
      { success: true, comment: mapTaskComment(result.data?.comment) },
      HTTP_STATUS_CODES.CREATED,
    )
  } catch {
    return jsonResponse(
      {
        success: false,
        message:
          'Le commentaire a été enregistré, mais sa réponse est invalide. Actualisez le projet.',
      },
      HTTP_STATUS_CODES.BAD_GATEWAY,
    )
  }
}

export async function handleUpdateProject(request, { projectId }) {
  const context = await readProjectActionRequest(request, { projectId })
  if (context.response) return context.response
  const { token, values } = context
  const errors = validateProjectDetails({
    title: values.name,
    description: values.description,
  })
  if (
    !Array.isArray(values.contributors) ||
    values.contributors.some((email) => !isValidContributorEmail(email))
  )
    errors.contributors = 'Choisissez des collaborateurs valides.'
  if (Object.keys(errors).length) return validationResponse(errors)
  const current = await requestBackend(`/projects/${projectId}`, { token })
  if (!current.ok)
    return failureResponse(current, 'Le projet n’a pas pu être chargé.')
  const project = current.data?.project
  if (
    !project ||
    project.id !== projectId ||
    !Array.isArray(project.members) ||
    !isValidId(project.ownerId) ||
    typeof project.owner?.email !== 'string'
  )
    return jsonResponse(
      { success: false, message: 'Le service a renvoyé un projet invalide.' },
      HTTP_STATUS_CODES.BAD_GATEWAY,
    )
  try {
    mapProject(project)
    const contacts = mapSearchUsers([
      project.owner,
      ...project.members.map((member) => member.user),
    ])
    if (contacts.some((person) => !isValidContributorEmail(person.email)))
      throw new Error('Invalid project contacts.')
  } catch {
    return jsonResponse(
      {
        success: false,
        message: 'Le service a renvoyé des contributeurs invalides.',
      },
      HTTP_STATUS_CODES.BAD_GATEWAY,
    )
  }
  if (project.userRole !== 'ADMIN')
    return failureResponse({ status: HTTP_STATUS_CODES.FORBIDDEN })
  const desired = new Set(
    values.contributors.map((email) => email.trim().toLowerCase()),
  )
  desired.add(project.owner.email.toLowerCase())
  const existing = new Set([
    project.owner.email.toLowerCase(),
    ...project.members.map((member) => member.user.email.toLowerCase()),
  ])
  const operations = [
    {
      path: `/projects/${projectId}`,
      method: 'PUT',
      body: {
        name: values.name.trim(),
        description: values.description.trim(),
      },
    },
    ...[...desired]
      .filter((email) => !existing.has(email))
      .map((email) => ({
        path: `/projects/${projectId}/contributors`,
        method: 'POST',
        body: { email },
      })),
    ...project.members
      .filter(
        (member) =>
          member.user.id !== project.ownerId &&
          !desired.has(member.user.email.toLowerCase()),
      )
      .map((member) => ({
        path: `/projects/${projectId}/contributors/${member.user.id}`,
        method: 'DELETE',
      })),
  ]
  // The backend has no atomic membership update. Re-read current membership on each explicit retry.
  for (const operation of operations) {
    const result = await requestBackend(operation.path, {
      method: operation.method,
      body: operation.body,
      token,
    })
    if (!result.ok && result.status === HTTP_STATUS_CODES.BAD_REQUEST)
      return jsonResponse(
        {
          success: false,
          message:
            'Certaines modifications n’ont pas pu être appliquées. Vérifiez les contributeurs et actualisez le projet avant de réessayer.',
        },
        HTTP_STATUS_CODES.BAD_REQUEST,
      )
    if (!result.ok)
      return failureResponse(
        result,
        'Certaines modifications n’ont pas pu être confirmées. Actualisez le projet avant de réessayer.',
      )
  }
  const updated = await requestBackend(`/projects/${projectId}`, { token })
  if (!updated.ok)
    return failureResponse(
      updated,
      'Le projet a été modifié. Actualisez-le pour consulter les changements.',
    )
  try {
    return jsonResponse({
      success: true,
      project: mapProject(updated.data?.project),
    })
  } catch {
    return jsonResponse(
      {
        success: false,
        message:
          'Le projet a été modifié, mais sa réponse est invalide. Actualisez-le.',
      },
      HTTP_STATUS_CODES.BAD_GATEWAY,
    )
  }
}
