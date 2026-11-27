'use client'

import Modal from '@/components/Modals/Modal'
import EntityForm from '@/components/Modals/EntityForm'

export default function CreateTask({
  isOpen = false,
  onClose,
  initialValues,
  collaborators = [],
  onSubmit,
  shouldNotify = true,
  getSubmissionError,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title='Créer une tâche'>
      <EntityForm
        entityType='task'
        mode='create'
        entity={initialValues}
        collaborators={collaborators}
        shouldNotify={shouldNotify}
        getSubmissionError={getSubmissionError}
        onSubmit={onSubmit}
        onSaved={onClose}
      />
    </Modal>
  )
}
