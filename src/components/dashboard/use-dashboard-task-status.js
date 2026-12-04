'use client'

import { HTTP_STATUS_CODES } from '@/lib/http-status-codes'

import { useCallback, useRef } from 'react'
import {
  useIsMutating,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import { useApplicationState } from '@/components/ApplicationStateProvider'
import { useToast } from '@/components/ToastProvider'
import { DASHBOARD_QUERY_KEY, PROJECTS_QUERY_KEY } from '@/lib/queries/projects'
import { updateDashboardTaskStatus } from '@/lib/queries/dashboard'
import { getKanbanStatus } from '@/lib/kanban-interactions'

export default function useDashboardTaskStatus() {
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
  const isPending = useIsMutating({ mutationKey: PROJECTS_QUERY_KEY }) > 0
  const requestLock = useRef(false)
  const mutation = useMutation({
    mutationKey: [...PROJECTS_QUERY_KEY, 'kanban-status'],
    mutationFn: updateDashboardTaskStatus,
    retry: false,
    gcTime: 0,
    onMutate: () => queryClient.cancelQueries({ queryKey: PROJECTS_QUERY_KEY }),
    onSuccess: (updatedTask, { task }) => {
      if (isSessionEnding()) return
      queryClient.setQueryData(DASHBOARD_QUERY_KEY, (previous) =>
        previous
          ? {
              ...previous,
              tasks: previous.tasks.map((candidate) =>
                candidate.id === task.id
                  ? { ...candidate, ...updatedTask }
                  : candidate,
              ),
            }
          : previous,
      )
      notify({
        type: 'success',
        message: `« ${task.title} » : ${updatedTask.status.label}.`,
      })
    },
    onError: (error) => {
      if (isSessionEnding()) return
      if (handleSessionError(error)) return
      notify({
        type: 'error',
        message: error.message || 'Le statut n’a pas pu être modifié.',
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
            'Actualisez le tableau de bord pour vérifier le statut enregistré.',
        })
      }
    },
  })

  async function changeStatus(task, value) {
    const status = getKanbanStatus(value)
    if (
      requestLock.current ||
      isSessionEnding() ||
      queryClient.isMutating({ mutationKey: PROJECTS_QUERY_KEY }) > 0 ||
      !task.canUpdateStatus ||
      !status ||
      task.status.value === status.value
    )
      return false
    requestLock.current = true
    try {
      await mutation.mutateAsync({ task, status: status.value })
      return true
    } catch {
      return false
    } finally {
      // Mutation callbacks announce failures and refresh the actual server state.
      requestLock.current = false
      mutation.reset()
    }
  }

  const pendingChange =
    mutation.isPending && !mutation.isError ? mutation.variables : null
  return { changeStatus, isPending, pendingChange }
}
