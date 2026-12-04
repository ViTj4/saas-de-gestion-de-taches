import 'server-only'

import { requestBackend } from '@/lib/server/backend-client'
import {
  failureResponse,
  getSessionToken,
  jsonResponse,
  readProjectActionRequest,
  unauthorizedResponse,
} from '@/lib/server/project-http'
import { isValidId } from '@/lib/project-data'
import { mapTaskComment } from '@/lib/project-task-data'
import { HTTP_STATUS_CODES } from '@/lib/http-status-codes'
import { validateCommentContent } from '@/lib/comment-validation'

function getCommentPath({ projectId, taskId, commentId }) {
  return `/projects/${projectId}/tasks/${taskId}/comments${commentId ? `/${commentId}` : ''}`
}

export async function handleReadComments(parameters) {
  const token = await getSessionToken()
  if (!token) return unauthorizedResponse()
  const { projectId, taskId, commentId } = parameters
  if (
    !isValidId(projectId) ||
    !isValidId(taskId) ||
    (commentId !== undefined && !isValidId(commentId))
  )
    return failureResponse({ status: HTTP_STATUS_CODES.NOT_FOUND })
  const result = await requestBackend(getCommentPath(parameters), { token })
  if (!result.ok)
    return failureResponse(
      result,
      'Les commentaires n’ont pas pu être chargés.',
    )
  try {
    if (commentId) {
      const comment = mapTaskComment(result.data?.comment)
      if (comment.id !== commentId) throw new Error('Invalid comment ID.')
      return jsonResponse({ success: true, comment })
    }
    if (!Array.isArray(result.data?.comments))
      throw new Error('Invalid comments.')
    return jsonResponse({
      success: true,
      comments: result.data.comments.map(mapTaskComment),
    })
  } catch {
    return jsonResponse(
      {
        success: false,
        message: 'Le service a renvoyé des commentaires invalides.',
      },
      HTTP_STATUS_CODES.BAD_GATEWAY,
    )
  }
}

export async function handleWriteComment(request, parameters, method) {
  const context = await readProjectActionRequest(request, {
    ...parameters,
    hasBody: method !== 'DELETE',
  })
  if (context.response) return context.response
  if (!isValidId(parameters.commentId))
    return failureResponse({ status: HTTP_STATUS_CODES.NOT_FOUND })
  const content = context.values?.content
  const contentError = method === 'PUT' ? validateCommentContent(content) : ''
  if (contentError)
    return jsonResponse(
      {
        success: false,
        message: contentError,
        errors: { content: 'Vérifiez le contenu du commentaire.' },
      },
      HTTP_STATUS_CODES.BAD_REQUEST,
    )
  const result = await requestBackend(getCommentPath(parameters), {
    method,
    token: context.token,
    ...(method === 'PUT' ? { body: { content: content.trim() } } : {}),
  })
  if (!result.ok)
    return failureResponse(
      result,
      'Le commentaire n’a pas pu être enregistré. Actualisez la liste avant de réessayer.',
    )
  if (method === 'DELETE')
    return jsonResponse({ success: true, commentId: parameters.commentId })
  try {
    const comment = mapTaskComment(result.data?.comment)
    if (comment.id !== parameters.commentId)
      throw new Error('Invalid comment ID.')
    return jsonResponse({ success: true, comment })
  } catch {
    return jsonResponse(
      {
        success: false,
        message:
          'L’enregistrement du commentaire n’a pas pu être confirmé. Actualisez la liste.',
      },
      HTTP_STATUS_CODES.BAD_GATEWAY,
    )
  }
}
