'use client'

import Modal from '@/components/Modals/Modal'
import EntityForm from '@/components/Modals/EntityForm'

export default function CreateProject({
  isOpen = false,
  onClose,
  initialValues,
  collaborators = [],
  onSubmit,
  shouldNotify = true,
  collaboratorSearch,
  collaboratorEmptyMessage,
  onContributorsChange,
  getSubmissionError,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title='Créer un projet'>
      <EntityForm
        entityType='project'
        mode='create'
        entity={initialValues}
        collaborators={collaborators}
        onSubmit={onSubmit}
        getSubmissionError={getSubmissionError}
        shouldNotify={shouldNotify}
        collaboratorSearch={collaboratorSearch}
        collaboratorEmptyMessage={collaboratorEmptyMessage}
        onContributorsChange={onContributorsChange}
        onSaved={onClose}
      />
    </Modal>
  )
}
