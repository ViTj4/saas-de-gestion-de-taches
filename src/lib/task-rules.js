import { TASK_PRIORITIES } from './task-priorities.js'
import { PROJECT_TASK_STATUSES } from './project-task-data.js'

export const TASK_FIELD_LIMITS = Object.freeze({
  MIN_TITLE_LENGTH: 2,
  MAX_TITLE_LENGTH: 200,
  MAX_DESCRIPTION_LENGTH: 1000,
})

export function isValidDateInput(value) {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value.startsWith('0000')
  )
    return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  )
}

/** Shared field rules; each boundary checks its own assignment and permission constraints. */
export function validateTaskFields(
  values,
  { isDueDateRequired = false, isStatusRequired = false } = {},
) {
  const errors = {}
  const title = typeof values?.title === 'string' ? values.title.trim() : ''
  const description =
    typeof values?.description === 'string' ? values.description.trim() : ''
  if (
    title.length < TASK_FIELD_LIMITS.MIN_TITLE_LENGTH ||
    title.length > TASK_FIELD_LIMITS.MAX_TITLE_LENGTH
  )
    errors.title = 'Le titre doit contenir entre 2 et 200 caractères.'
  if (!description) errors.description = 'Renseignez une description.'
  else if (description.length > TASK_FIELD_LIMITS.MAX_DESCRIPTION_LENGTH)
    errors.description = 'La description ne doit pas dépasser 1 000 caractères.'
  if (!TASK_PRIORITIES.some((priority) => priority.value === values?.priority))
    errors.priority = 'Choisissez une priorité valide.'
  if (
    (isStatusRequired || values?.status !== undefined) &&
    !PROJECT_TASK_STATUSES.some((status) => status.value === values?.status)
  )
    errors.status = 'Choisissez un statut valide.'
  if (isDueDateRequired && !values?.dueDate)
    errors.dueDate = 'Renseignez une échéance.'
  else if (
    (values?.dueDate !== undefined &&
      values?.dueDate !== null &&
      typeof values.dueDate !== 'string') ||
    (values?.dueDate && !isValidDateInput(values.dueDate))
  )
    errors.dueDate = 'Renseignez une date valide.'
  return errors
}
