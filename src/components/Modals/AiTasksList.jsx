'use client'

import { useId, useRef, useState } from 'react'
import Button from '@/components/Button'
import TasksList from '@/components/TasksList'
import { useToast } from '@/components/ToastProvider'
import AiPromptForm from '@/components/Modals/AiPromptForm'
import EntityForm from '@/components/Modals/EntityForm'
import Modal from '@/components/Modals/Modal'
import useModalAction from '@/components/Modals/use-modal-action'
import { normalizeAiTasks } from '@/lib/modal-validation'

function createDraftState(tasks, collaborators) {
  if (Array.isArray(tasks) && tasks.length === 0)
    return { tasks: [], error: '' }
  try {
    return { tasks: normalizeAiTasks(tasks, collaborators), error: '' }
  } catch {
    return {
      tasks: [],
      error: 'Les propositions reçues sont invalides. Relancez la génération.',
    }
  }
}

function AiTasksReview({
  initialTasks,
  collaborators,
  onGenerate,
  onSubmit,
  onClose,
}) {
  const [initialState] = useState(() =>
    createDraftState(initialTasks, collaborators),
  )
  const [tasks, setTasks] = useState(() =>
    initialState.tasks.map((task, index) => ({
      ...task,
      id: `initial-${index}`,
    })),
  )
  const [editingId, setEditingId] = useState(null)
  const [notice, setNotice] = useState('')
  const nextDraftId = useRef(0)
  const listRef = useRef(null)
  const generatedId = useId()
  const { notify } = useToast()
  const editingTask = tasks.find((task) => task.id === editingId)
  const saving = useModalAction({
    callback:
      typeof onSubmit === 'function'
        ? (drafts, context) =>
            onSubmit(normalizeAiTasks(drafts, collaborators), context)
        : undefined,
    onSuccess: onClose,
    successMessage: 'Les tâches ont été ajoutées.',
    errorMessage:
      'Les tâches n’ont pas pu être ajoutées. Vos propositions sont conservées.',
  })
  const generation = useModalAction({
    callback: onGenerate,
    onSuccess: (result) => {
      const drafts = normalizeAiTasks(result, collaborators).map((task) => {
        nextDraftId.current += 1
        return { ...task, id: `${generatedId}-${nextDraftId.current}` }
      })
      setTasks((previous) => [...previous, ...drafts])
      setNotice(
        `${drafts.length} proposition${drafts.length > 1 ? 's' : ''} ajoutée${drafts.length > 1 ? 's' : ''} à la liste.`,
      )
    },
    successMessage: 'De nouvelles propositions sont prêtes à être vérifiées.',
    errorMessage: 'Les propositions n’ont pas pu être générées. Réessayez.',
  })
  const isBusy = saving.isSubmitting || generation.isSubmitting

  function focusList() {
    requestAnimationFrame(() => listRef.current?.focus())
  }
  function deleteDraft(task) {
    setTasks((previous) => previous.filter((item) => item.id !== task.id))
    setNotice(`La proposition « ${task.title} » a été retirée.`)
    notify({
      type: 'info',
      message: 'La proposition a été retirée de la liste.',
    })
    focusList()
  }
  function updateDraft(values) {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === editingId ? { ...values, id: task.id } : task,
      ),
    )
    setNotice('La proposition a été modifiée.')
  }
  function finishEditing() {
    setEditingId(null)
    focusList()
  }
  async function addTasks() {
    if (tasks.length === 0 || isBusy) return
    await saving.submit(tasks)
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={editingTask ? 'Modifier une proposition' : 'Vos tâches…'}
      hasAiIcon={!editingTask}
      footer={
        !editingTask && (
          <AiPromptForm
            onSubmit={generation.submit}
            canGenerate={typeof onGenerate === 'function'}
            isSubmitting={generation.isSubmitting}
            disabled={saving.isSubmitting}
            error={generation.error}
            onChange={generation.clearError}
          />
        )
      }
    >
      {editingTask ? (
        <>
          <EntityForm
            key={editingTask.id}
            entityType='task'
            mode='update'
            entity={editingTask}
            collaborators={collaborators}
            isDueDateRequired={false}
            isDraft
            onSubmit={updateDraft}
            onSaved={finishEditing}
          />
          <Button variant='link' onClick={finishEditing} className='mt-4'>
            Annuler la modification
          </Button>
        </>
      ) : (
        <>
          <p className='sr-only'>
            Ces tâches sont des propositions. Elles seront ajoutées uniquement
            après validation.
          </p>
          <div
            ref={listRef}
            tabIndex={-1}
            role='group'
            aria-label='Propositions de tâches'
            className='rounded-sm focus-visible:outline-offset-4'
          >
            <TasksList
              tasks={tasks}
              variant='minimal'
              headingLevel={3}
              emptyMessage='Aucune proposition pour le moment. Décrivez les tâches à générer ci-dessous.'
              onEditTask={isBusy ? undefined : (task) => setEditingId(task.id)}
              onDeleteTask={isBusy ? undefined : deleteDraft}
            />
          </div>
          {initialState.error && tasks.length === 0 && (
            <p role='alert' className='mt-4 text-sm leading-6 text-error'>
              {initialState.error}
            </p>
          )}
          {saving.error && (
            <p role='alert' className='mt-4 text-sm leading-6 text-error'>
              {saving.error}
            </p>
          )}
          {typeof onSubmit !== 'function' && (
            <p className='mt-4 text-sm leading-6 text-muted'>
              L’ajout des tâches n’est pas encore disponible.
            </p>
          )}
          <div className='mt-6 flex justify-center'>
            <Button
              onClick={addTasks}
              className='w-full max-sm:px-3 sm:w-auto'
              disabled={
                tasks.length === 0 || isBusy || typeof onSubmit !== 'function'
              }
            >
              {saving.isSubmitting ? 'Ajout en cours…' : '+ Ajouter les tâches'}
            </Button>
          </div>
          <p role='status' aria-atomic={true} className='sr-only'>
            {saving.isSubmitting ? 'Ajout des tâches en cours…' : notice}
          </p>
        </>
      )}
    </Modal>
  )
}

/** Reopening starts a new review session; initialTasks are never mutated. */
export default function AiTasksList({
  isOpen = false,
  initialTasks = [],
  collaborators = [],
  ...props
}) {
  if (!isOpen) return null
  return (
    <AiTasksReview
      {...props}
      initialTasks={initialTasks}
      collaborators={collaborators}
    />
  )
}
