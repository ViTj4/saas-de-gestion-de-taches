'use client'

import { useState } from 'react'
import AiTasksList from '@/components/Modals/AiTasksList'
import AiPromptForm from '@/components/Modals/AiPromptForm'
import Modal from '@/components/Modals/Modal'
import useModalAction from '@/components/Modals/use-modal-action'
import { normalizeAiTasks } from '@/lib/modal-validation'

function AiTaskWorkflow({ onClose, onGenerate, onSubmit, collaborators }) {
  const [tasks, setTasks] = useState(null)
  const generation = useModalAction({
    callback: onGenerate,
    onSuccess: (result) => setTasks(normalizeAiTasks(result, collaborators)),
    successMessage: 'Les propositions de tâches sont prêtes à être vérifiées.',
    errorMessage: 'Les propositions n’ont pas pu être générées. Réessayez.',
  })

  if (tasks)
    return (
      <AiTasksList
        isOpen
        onClose={onClose}
        initialTasks={tasks}
        collaborators={collaborators}
        onGenerate={onGenerate}
        onSubmit={onSubmit}
      />
    )
  return (
    <Modal
      isOpen
      onClose={onClose}
      title='Créer une tâche'
      hasAiIcon
      footer={
        <AiPromptForm
          onSubmit={generation.submit}
          canGenerate={typeof onGenerate === 'function'}
          isSubmitting={generation.isSubmitting}
          error={generation.error}
          onChange={generation.clearError}
        />
      }
    >
      <div className='min-h-[min(24rem,45dvh)]' />
    </Modal>
  )
}

/** onGenerate resolves to task drafts; onSubmit persists the reviewed batch. */
export default function CreateAiTask({
  isOpen = false,
  collaborators = [],
  ...props
}) {
  if (!isOpen) return null
  return <AiTaskWorkflow {...props} collaborators={collaborators} />
}
