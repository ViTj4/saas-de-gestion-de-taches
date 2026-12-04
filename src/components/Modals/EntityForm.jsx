'use client'

import { useId, useState } from 'react'
import Button from '@/components/Button'
import Input from '@/components/Input'
import MultiSelect from '@/components/MultiSelect'
import PrioritySelect from '@/components/PrioritySelect'
import { PROJECT_TASK_STATUSES } from '@/lib/project-task-data'
import useModalAction from '@/components/Modals/use-modal-action'
import {
  createProjectValues,
  createTaskValues,
  getCollaboratorOptions,
  validateEntityValues,
} from '@/lib/modal-validation'

/** Creation and editing share fields, validation and the submission contract. */
export default function EntityForm({
  entityType = 'task',
  entity = {},
  mode = 'create',
  collaborators = [],
  onSubmit,
  onSaved,
  isDueDateRequired = true,
  isDraft = false,
  shouldNotify = true,
  collaboratorSearch,
  collaboratorEmptyMessage,
  onContributorsChange,
  getSubmissionError,
}) {
  const isTask = entityType === 'task'
  const isUpdate = mode === 'update'
  const createValues = isTask ? createTaskValues : createProjectValues
  const [initialValues] = useState(() => createValues(entity))
  const [values, setValues] = useState(initialValues)
  const [touched, setTouched] = useState({})
  const formId = useId()
  const selectionName = isTask ? 'assigneeIds' : 'contributorIds'
  const errors = validateEntityValues(values, {
    entityType,
    collaborators,
    isDueDateRequired,
  })
  const isValid = Object.keys(errors).length === 0
  const hasChanges =
    JSON.stringify(createValues(values)) !== JSON.stringify(initialValues)
  const canSubmit = typeof onSubmit === 'function'
  const subject = isTask ? 'La tâche' : 'Le projet'
  const successAction = isUpdate ? 'modifié' : 'créé'
  const successMessage = isDraft
    ? 'La proposition a été modifiée.'
    : `${subject} a été ${successAction}${isTask ? 'e' : ''}.`
  const { submit, isSubmitting, error, clearError } = useModalAction({
    callback: onSubmit,
    getErrorMessage: getSubmissionError,
    shouldNotify,
    onSuccess: onSaved,
    successMessage,
    errorMessage: isDraft
      ? 'La proposition n’a pas pu être modifiée. Réessayez.'
      : `${subject} n’a pas pu être ${isUpdate ? 'enregistré' : 'ajouté'}${isTask ? 'e' : ''}. Réessayez.`,
  })

  function updateValue(name, value) {
    setValues((previous) => ({ ...previous, [name]: value }))
    clearError()
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    setTouched(
      Object.fromEntries(Object.keys(values).map((name) => [name, true])),
    )
    if (!isValid) {
      requestAnimationFrame(() =>
        form.querySelector('[aria-invalid=true]')?.focus(),
      )
      return
    }
    if (isUpdate && !hasChanges) return
    await submit(createValues(values))
  }

  let submitLabel = isTask ? '+ Ajouter une tâche' : 'Ajouter un projet'
  if (isUpdate) submitLabel = 'Enregistrer'
  if (isSubmitting) submitLabel = 'Enregistrement…'

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-busy={isSubmitting}
      onBlur={(event) => {
        const name = event.target.name
        if (name) setTouched((previous) => ({ ...previous, [name]: true }))
      }}
    >
      <p className='sr-only'>
        Les champs marqués d’un astérisque sont obligatoires.
      </p>
      <fieldset disabled={isSubmitting} className='min-w-0'>
        <legend className='sr-only'>
          {isTask ? 'Informations de la tâche' : 'Informations du projet'}
        </legend>
        <div className='flex min-w-0 flex-col gap-6'>
          <Input
            id={`${formId}-title`}
            name='title'
            label='Titre'
            required
            value={values.title}
            onChange={(event) => updateValue('title', event.target.value)}
            error={touched.title ? errors.title : undefined}
          />
          <Input
            id={`${formId}-description`}
            name='description'
            label='Description'
            required
            value={values.description}
            onChange={(event) => updateValue('description', event.target.value)}
            error={touched.description ? errors.description : undefined}
          />
          {isTask && (
            <Input
              id={`${formId}-dueDate`}
              name='dueDate'
              type='date'
              label='Échéance'
              required={isDueDateRequired}
              value={values.dueDate}
              onChange={(event) => updateValue('dueDate', event.target.value)}
              error={touched.dueDate ? errors.dueDate : undefined}
            />
          )}
          <MultiSelect
            name={selectionName}
            label={isTask ? 'Assigné à :' : 'Contributeurs'}
            options={getCollaboratorOptions(collaborators)}
            value={values[selectionName]}
            disabled={isSubmitting}
            searchContent={collaboratorSearch}
            emptyMessage={collaboratorEmptyMessage}
            onChange={(ids) => {
              updateValue(selectionName, [...ids].sort())
              if (!isTask) onContributorsChange?.(ids)
            }}
            error={errors[selectionName]}
          />
          {isTask && (
            <PrioritySelect
              name='priority'
              value={values.priority}
              onChange={(priority) => updateValue('priority', priority)}
              error={errors.priority}
              disabled={isSubmitting}
            />
          )}
          {isTask && isUpdate && !isDraft && (
            <Input
              type='select'
              name='status'
              label='Statut'
              value={values.status}
              onChange={(event) => updateValue('status', event.target.value)}
              options={PROJECT_TASK_STATUSES.map((status) => ({
                value: status.value,
                label: status.label,
              }))}
              error={errors.status}
            />
          )}
          {isTask && !isUpdate && (
            <p className='text-sm text-muted'>Statut initial : À faire.</p>
          )}
        </div>
      </fieldset>
      {error && (
        <p role='alert' className='mt-4 text-sm leading-6 text-error'>
          {error}
        </p>
      )}
      {!canSubmit && (
        <p className='mt-4 text-sm leading-6 text-muted'>
          L’enregistrement n’est pas encore disponible.
        </p>
      )}
      <div className='mt-10 flex min-w-0 flex-wrap gap-3 sm:mt-12'>
        <Button
          type='submit'
          className='w-full max-sm:px-3 sm:w-auto'
          disabled={
            !canSubmit || !isValid || isSubmitting || (isUpdate && !hasChanges)
          }
        >
          {submitLabel}
        </Button>
      </div>
      <p role='status' aria-atomic={true} className='sr-only'>
        {isSubmitting ? 'Enregistrement en cours…' : ''}
      </p>
    </form>
  )
}
