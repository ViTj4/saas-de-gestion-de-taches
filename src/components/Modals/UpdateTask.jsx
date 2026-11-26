'use client'

import Modal from '@/components/Modals/Modal'
import EntityForm from '@/components/Modals/EntityForm'

export default function UpdateTask({
  isOpen = false,
  onClose,
  task,
  collaborators = [],
  onSubmit,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title='Modifier une tâche'>
      <EntityForm
        key={task?.id ?? 'task'}
        entityType='task'
        mode='update'
        entity={task}
        collaborators={collaborators}
        onSubmit={onSubmit}
        onSaved={onClose}
      />
    </Modal>
  )
}
