'use client'

import { useEffect } from 'react'
import {
  useIsMutating,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import { useApplicationState } from '@/components/ApplicationStateProvider'
import { useToast } from '@/components/ToastProvider'
import { PROJECTS_QUERY_KEY } from '@/lib/queries/projects'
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
})

/** Mutations outlive a closed dialog and refresh both detail and progress cards. */
export default function useProjectActions(projectId) {
  const queryClient = useQueryClient()
  const { notify } = useToast()
  const { isSessionEnding, expireSession } = useApplicationState()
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
      if (error.status === HTTP_STATUS_CODES.UNAUTHORIZED) {
        expireSession().catch(() => window.location.reload())
        return
      }
      // CommentForm announces its own result and keeps its draft on failure.
      if (variables.action !== 'comment')
        notify({
          type: 'error',
          message: getProjectActionError(error),
        })
    },
    onSettled: async () => {
      if (isSessionEnding()) return
      try {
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

  function submit(action, values, taskId) {
    if (isSessionEnding() || queryClient.isMutating({ mutationKey }) > 0)
      return Promise.reject(
        createRequestError(
          'Une opération est déjà en cours. Patientez avant de réessayer.',
          HTTP_STATUS_CODES.CONFLICT,
        ),
      )
    return mutation.mutateAsync({ action, values, taskId })
  }
  return {
    isPending,
    createTask: (values) => submit('create', values),
    updateTask: (taskId, values) => submit('edit', values, taskId),
    deleteTask: (taskId) => submit('delete', undefined, taskId),
    createComment: (taskId, content) => submit('comment', { content }, taskId),
    updateProject: (values) => submit('project', values),
  }
}
