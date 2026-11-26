'use client'

import Modal from '@/components/Modals/Modal'
import EntityForm from '@/components/Modals/EntityForm'

export default function UpdateProject({
  isOpen = false,
  onClose,
  project,
  collaborators = [],
  onSubmit,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title='Modifier un projet'>
      <EntityForm
        key={project?.id ?? 'project'}
        entityType='project'
        mode='update'
        entity={project}
        collaborators={collaborators}
        onSubmit={onSubmit}
        onSaved={onClose}
      />
    </Modal>
  )
}
