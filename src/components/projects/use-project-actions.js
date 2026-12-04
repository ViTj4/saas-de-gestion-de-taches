'use client'

import { useCallback, useEffect } from 'react'
import {
  useIsMutating,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import { useApplicationState } from '@/components/ApplicationStateProvider'
import { useToast } from '@/components/ToastProvider'
import {
  DASHBOARD_QUERY_KEY,
  PROJECTS_QUERY_KEY,
  getProjectQueryKey,
} from '@/lib/queries/projects'
import {
  submitProjectAction,
  getProjectActionError,
} from '@/lib/queries/project-actions'
import { createRequestError } from '@/lib/api-client'
import { HTTP_STATUS_CODES } from '@/lib/http-status-codes'

const SUCCESS_MESSAGES = Object.freeze({
  create: 'La tâche a été créée.',
  edit: 'La tâche a été modifiée.',
  delete: 'La tâche a été supprimée.',
  project: 'Le projet a été modifié.',
  'delete-project': 'Le projet a été supprimé.',
  'comment-edit': 'Le commentaire a été modifié.',
  'comment-delete': 'Le commentaire a été supprimé.',
})

/** Mutations outlive a closed dialog and refresh both detail and progress cards. */
export default function useProjectActions(projectId) {
  const queryClient = useQueryClient()
  const { notify } = useToast()
  const { expireSession, isSessionEnding } = useApplicationState()
  const handleSessionError = useCallback(
    (error) => {
      if (error?.status !== HTTP_STATUS_CODES.UNAUTHORIZED) return false
      if (!isSessionEnding())
        expireSession().catch(() => window.location.reload())
      return true
    },
    [expireSession, isSessionEnding],
  )
  const mutationKey = [...PROJECTS_QUERY_KEY, projectId, 'write']
  const isPending = useIsMutating({ mutationKey }) > 0
  const mutation = useMutation({
    mutationKey,
    mutationFn: (variables) => submitProjectAction(projectId, variables),
    retry: false,
    gcTime: 0,
    onMutate: () => queryClient.cancelQueries({ queryKey: PROJECTS_QUERY_KEY }),
    onSuccess: (result, variables) => {
      if (!isSessionEnding() && SUCCESS_MESSAGES[variables.action])
        notify({ type: 'success', message: SUCCESS_MESSAGES[variables.action] })
    },
    onError: (error, variables) => {
      if (isSessionEnding()) return
      if (handleSessionError(error)) return
      // CommentForm announces its own result and keeps its draft on failure.
      if (variables.action !== 'comment')
        notify({
          type: 'error',
          message: getProjectActionError(error),
        })
    },
    onSettled: async (result, error, variables) => {
      if (isSessionEnding()) return
      try {
        if (variables.action === 'delete-project' && !error) {
          // Keep the confirmation mounted until navigation; do not refetch a deleted detail.
          await Promise.all([
            queryClient.invalidateQueries({
              queryKey: PROJECTS_QUERY_KEY,
              exact: true,
            }),
            queryClient.invalidateQueries({
              queryKey: DASHBOARD_QUERY_KEY,
            }),
            queryClient.invalidateQueries({
              queryKey: getProjectQueryKey(projectId),
              refetchType: 'none',
            }),
          ])
          return
        }
        await queryClient.invalidateQueries({ queryKey: PROJECTS_QUERY_KEY })
      } catch {
        notify({
          type: 'info',
          message:
            'Actualisez le projet pour consulter les dernières modifications.',
        })
      }
    },
  })
  const { isSuccess, isError, reset } = mutation
  useEffect(() => {
    if (isSuccess || isError) reset()
  }, [isSuccess, isError, reset])

  function submit(action, values, taskId, commentId) {
    if (isSessionEnding() || queryClient.isMutating({ mutationKey }) > 0)
      return Promise.reject(
        createRequestError(
          'Une opération est déjà en cours. Patientez avant de réessayer.',
          HTTP_STATUS_CODES.CONFLICT,
        ),
      )
    return mutation.mutateAsync({ action, values, taskId, commentId })
  }
  return {
    isPending,
    createTask: (values) => submit('create', values),
    updateTask: (taskId, values) => submit('edit', values, taskId),
    deleteTask: (taskId) => submit('delete', undefined, taskId),
    createComment: (taskId, content) => submit('comment', { content }, taskId),
    updateComment: (taskId, commentId, content) =>
      submit('comment-edit', { content }, taskId, commentId),
    deleteComment: (taskId, commentId) =>
      submit('comment-delete', undefined, taskId, commentId),
    updateProject: (values) => submit('project', values),
    deleteProject: () => submit('delete-project'),
  }
}
