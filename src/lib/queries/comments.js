import { requestApi, createRequestError } from '@/lib/api-client'
import { getProjectQueryKey } from '@/lib/queries/projects'
import { isTaskComment } from '@/lib/project-task-data'

export function getTaskCommentsKey(projectId, taskId) {
  return [...getProjectQueryKey(projectId), 'tasks', taskId, 'comments']
}

function getPath(projectId, taskId) {
  return `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/comments`
}

export async function fetchTaskComments(projectId, taskId, { signal }) {
  const result = await requestApi(getPath(projectId, taskId), { signal })
  if (!Array.isArray(result.comments) || !result.comments.every(isTaskComment))
    throw createRequestError('Le service a renvoyé des commentaires invalides.')
  return result.comments
}

export async function fetchTaskComment(
  projectId,
  taskId,
  commentId,
  { signal },
) {
  const result = await requestApi(
    `${getPath(projectId, taskId)}/${encodeURIComponent(commentId)}`,
    { signal },
  )
  if (!isTaskComment(result.comment) || result.comment.id !== commentId)
    throw createRequestError('Le service a renvoyé un commentaire invalide.')
  return result.comment
}
