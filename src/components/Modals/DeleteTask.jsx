'use client'

import Modal from '@/components/Modals/Modal'
import useModalAction from '@/components/Modals/use-modal-action'
import Button from '@/components/Button'

export default function DeleteTask({
  task,
  onClose,
  onSubmit,
  getSubmissionError,
}) {
  const action = useModalAction({
    callback: onSubmit,
    onSuccess: onClose,
    shouldNotify: false,
    getErrorMessage: getSubmissionError,
    errorMessage: 'La tâche n’a pas pu être supprimée. Actualisez le projet.',
  })
  return (
    <Modal isOpen onClose={onClose} title='Supprimer une tâche'>
      <p className='text-sm leading-6 [overflow-wrap:anywhere]'>
        Supprimer « {task.title} » et ses commentaires ? Cette action est
        définitive.
      </p>
      {action.error && (
        <p role='alert' className='mt-4 text-sm leading-6 text-error'>
          {action.error}
        </p>
      )}
      <div className='mt-8 flex flex-wrap gap-3'>
        <Button onClick={onClose}>Annuler</Button>
        <Button
          disabled={action.isSubmitting}
          onClick={() => action.submit(task.id)}
        >
          {action.isSubmitting ? 'Suppression…' : 'Supprimer la tâche'}
        </Button>
      </div>
      <p role='status' className='sr-only'>
        {action.isSubmitting ? 'Suppression en cours…' : ''}
      </p>
    </Modal>
  )
}
