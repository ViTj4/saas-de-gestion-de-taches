'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useApplicationState } from '@/components/ApplicationStateProvider'
import Button from '@/components/Button'
import CommentForm from '@/components/CommentForm'
import Comments from '@/components/Comments'
import Modal from '@/components/Modals/Modal'
import useProjectActions from '@/components/projects/use-project-actions'
import {
  fetchTaskComment,
  fetchTaskComments,
  getTaskCommentsKey,
} from '@/lib/queries/comments'
import { HTTP_STATUS_CODES } from '@/lib/http-status-codes'

export default function TaskComments({
  projectId,
  taskId,
  comments,
  currentUser,
  onSubmit,
  canModerate,
  isOpen,
}) {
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
  const queryClient = useQueryClient()
  const actions = useProjectActions(projectId)
  const [dialog, setDialog] = useState(null)
  const [deleteError, setDeleteError] = useState('')
  const requestId = useRef(0)
  const regionRef = useRef(null)
  const query = useQuery({
    queryKey: getTaskCommentsKey(projectId, taskId),
    queryFn: (context) => fetchTaskComments(projectId, taskId, context),
    enabled: isOpen,
    initialData: comments,
    initialDataUpdatedAt: 0,
  })
  useEffect(
    () => () => {
      requestId.current += 1
    },
    [],
  )
  useEffect(() => {
    handleSessionError(query.error)
  }, [query.error, handleSessionError])

  function closeDialog() {
    requestId.current += 1
    setDialog(null)
    setDeleteError('')
    requestAnimationFrame(() =>
      regionRef.current?.focus({ preventScroll: true }),
    )
  }
  async function openDialog(mode, comment) {
    const currentRequest = requestId.current + 1
    requestId.current = currentRequest
    setDialog({ mode, id: comment.id, isLoading: true })
    setDeleteError('')
    try {
      // Read the latest text before an edit or a destructive confirmation.
      const latest = await queryClient.fetchQuery({
        queryKey: [...getTaskCommentsKey(projectId, taskId), comment.id],
        queryFn: (context) =>
          fetchTaskComment(projectId, taskId, comment.id, context),
        staleTime: 0,
      })
      if (requestId.current === currentRequest && !isSessionEnding())
        setDialog({ mode, id: comment.id, comment: latest })
    } catch (error) {
      if (requestId.current !== currentRequest || isSessionEnding()) return
      if (handleSessionError(error)) return
      setDialog({ mode, id: comment.id, error: error.message })
    }
  }
  async function deleteComment() {
    setDeleteError('')
    try {
      await actions.deleteComment(taskId, dialog.id)
      closeDialog()
    } catch (error) {
      setDeleteError(error.message)
    }
  }
  const isAccessDenied = [
    HTTP_STATUS_CODES.UNAUTHORIZED,
    HTTP_STATUS_CODES.FORBIDDEN,
    HTTP_STATUS_CODES.NOT_FOUND,
  ].includes(query.error?.status)
  return (
    <div ref={regionRef} tabIndex={-1} className='pt-3'>
      {query.isError && (
        <div role='alert' className='mb-4 text-sm text-error'>
          <p>{query.error.message}</p>
          <Button variant='link' onClick={() => query.refetch()}>
            Réessayer
          </Button>
        </div>
      )}
      {!isAccessDenied && (
        <Comments
          comments={query.data ?? []}
          currentUser={currentUser}
          onSubmit={onSubmit}
          canModerate={canModerate}
          disabled={actions.isPending}
          onEdit={(comment) => openDialog('edit', comment)}
          onDelete={(comment) => openDialog('delete', comment)}
        />
      )}
      <Modal
        isOpen={Boolean(dialog)}
        onClose={closeDialog}
        title={
          dialog?.mode === 'edit'
            ? 'Modifier le commentaire'
            : 'Supprimer le commentaire'
        }
      >
        {dialog?.isLoading && <p role='status'>Chargement du commentaire…</p>}
        {dialog?.error && (
          <div role='alert'>
            <p>{dialog.error}</p>
            <Button
              variant='link'
              onClick={() => openDialog(dialog.mode, { id: dialog.id })}
            >
              Réessayer
            </Button>
          </div>
        )}
        {dialog?.comment && dialog.mode === 'edit' && (
          <CommentForm
            key={dialog.id}
            currentUser={currentUser}
            initialValue={dialog.comment.content}
            label='Modifier le commentaire'
            submitLabel='Enregistrer'
            successMessage='Commentaire modifié.'
            shouldNotify={false}
            disabled={actions.isPending}
            onSubmit={(content) =>
              actions.updateComment(taskId, dialog.id, content)
            }
            onSubmitted={closeDialog}
          />
        )}
        {dialog?.comment && dialog.mode === 'delete' && (
          <>
            <p>Supprimer définitivement ce commentaire ?</p>
            <p className='mt-4 whitespace-pre-wrap text-sm [overflow-wrap:anywhere]'>
              {dialog.comment.content}
            </p>
            {deleteError && (
              <p role='alert' className='mt-4 text-error'>
                {deleteError}
              </p>
            )}
            <div className='mt-6 flex flex-wrap gap-3'>
              <Button onClick={deleteComment} disabled={actions.isPending}>
                {actions.isPending ? 'Suppression…' : 'Supprimer'}
              </Button>
              <Button variant='link' onClick={closeDialog}>
                Annuler
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  )
}
