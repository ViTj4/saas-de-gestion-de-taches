import { isValidId } from './project-data.js'
import { validateTaskFields } from './task-rules.js'

export function validateTaskDetails(values) {
  const errors = validateTaskFields(values)
  if (
    !Array.isArray(values?.assigneeIds) ||
    values.assigneeIds.some((id) => !isValidId(id))
  )
    errors.assigneeIds = 'Choisissez des collaborateurs valides.'
  return errors
}
