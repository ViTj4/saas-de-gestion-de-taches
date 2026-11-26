'use client'

import Modal from '@/components/Modals/Modal'
import EntityForm from '@/components/Modals/EntityForm'

export default function CreateTask({
  isOpen = false,
  onClose,
  initialValues,
  collaborators = [],
  onSubmit,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title='Créer une tâche'>
      <EntityForm
        entityType='task'
        mode='create'
        entity={initialValues}
        collaborators={collaborators}
        onSubmit={onSubmit}
        onSaved={onClose}
      />
    </Modal>
  )
}
