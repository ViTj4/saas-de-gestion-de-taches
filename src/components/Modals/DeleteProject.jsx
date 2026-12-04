'use client'

import Modal from '@/components/Modals/Modal'
import useModalAction from '@/components/Modals/use-modal-action'
import Button from '@/components/Button'

export default function DeleteProject({
  project,
  onClose,
  onSubmit,
  onDeleted,
  getSubmissionError,
}) {
  const action = useModalAction({
    callback: onSubmit,
    onSuccess: onDeleted,
    shouldNotify: false,
    getErrorMessage: getSubmissionError,
    errorMessage:
      'Le projet n’a pas pu être supprimé. Actualisez la liste avant de réessayer.',
  })
  return (
    <Modal
      isOpen
      onClose={action.isSubmitting ? () => {} : onClose}
      title='Supprimer le projet'
    >
      <p className='text-sm leading-6 [overflow-wrap:anywhere]'>
        Supprimer « {project.title} » ? Toutes ses tâches et leurs commentaires
        seront supprimés. Cette action est définitive.
      </p>
      {action.error && (
        <p role='alert' className='mt-4 text-sm text-error'>
          {action.error}
        </p>
      )}
      <div className='mt-8 flex flex-wrap gap-3'>
        <Button onClick={onClose} disabled={action.isSubmitting}>
          Annuler
        </Button>
        <Button disabled={action.isSubmitting} onClick={() => action.submit()}>
          {action.isSubmitting ? 'Suppression…' : 'Supprimer définitivement'}
        </Button>
      </div>
      <p role='status' className='sr-only'>
        {action.isSubmitting ? 'Suppression du projet en cours…' : ''}
      </p>
    </Modal>
  )
}
