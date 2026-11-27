'use client'

import Modal from '@/components/Modals/Modal'
import EntityForm from '@/components/Modals/EntityForm'

export default function UpdateTask({
  isOpen = false,
  onClose,
  task,
  collaborators = [],
  onSubmit,
  shouldNotify = true,
  getSubmissionError,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title='Modifier une tâche'>
      <EntityForm
        key={task?.id ?? 'task'}
        entityType='task'
        mode='update'
        isDueDateRequired={false}
        entity={task}
        collaborators={collaborators}
        shouldNotify={shouldNotify}
        getSubmissionError={getSubmissionError}
        onSubmit={onSubmit}
        onSaved={onClose}
      />
    </Modal>
  )
}
