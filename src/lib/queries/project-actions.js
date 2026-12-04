import { requestApi, createRequestError } from '@/lib/api-client'
import { isProjectTask, isTaskComment } from '@/lib/project-task-data'
import { isProjectSummary } from '@/lib/project-data'

export async function submitProjectAction(
  projectId,
  { action, taskId, commentId, values },
) {
  let path = `/api/projects/${encodeURIComponent(projectId)}`
  let method = 'PUT'
  if (action === 'delete-project') method = 'DELETE'
  if (
    action === 'create' ||
    action === 'edit' ||
    action === 'delete' ||
    action === 'comment' ||
    action === 'comment-edit' ||
    action === 'comment-delete'
  ) {
    path += '/tasks'
    if (action !== 'create') path += `/${encodeURIComponent(taskId)}`
    if (action.startsWith('comment')) path += '/comments'
    if (action === 'comment-edit' || action === 'comment-delete')
      path += `/${encodeURIComponent(commentId)}`
    if (action === 'create' || action === 'comment') method = 'POST'
    if (action === 'delete' || action === 'comment-delete') method = 'DELETE'
  } else if (action !== 'project' && action !== 'delete-project')
    throw new Error('Unknown project action.')
  const result = await requestApi(
    path,
    {
      method,
      ...(method === 'DELETE'
        ? {}
        : {
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(values),
          }),
    },
    [
      'title',
      'description',
      'dueDate',
      'priority',
      'status',
      'assigneeIds',
      'contributors',
      'content',
    ],
  )
  if ((action === 'create' || action === 'edit') && !isProjectTask(result.task))
    throw createRequestError(
      'La tâche a été enregistrée, mais sa réponse est invalide. Actualisez le projet.',
    )
  if (action === 'project' && !isProjectSummary(result.project))
    throw createRequestError(
      'Le projet a été modifié, mais sa réponse est invalide. Actualisez-le.',
    )
  if (
    (action === 'comment' || action === 'comment-edit') &&
    !isTaskComment(result.comment)
  )
    throw createRequestError(
      'L’enregistrement du commentaire n’a pas pu être confirmé. Actualisez la liste.',
    )
  return result
}

export function getProjectActionError(error) {
  return typeof error?.status === 'number' &&
    typeof error.message === 'string' &&
    error.message.trim()
    ? error.message
    : 'L’opération a échoué. Actualisez le projet avant de réessayer.'
}
