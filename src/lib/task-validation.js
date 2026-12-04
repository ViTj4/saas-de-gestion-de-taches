import { PROJECT_TASK_STATUSES } from '@/lib/project-task-data'
import { isValidId } from '@/lib/project-data'
import { isValidDateInput } from '@/lib/modal-validation'

export function validateTaskDetails(values) {
  const errors = {}
  const title = typeof values?.title === 'string' ? values.title.trim() : ''
  const description =
    typeof values?.description === 'string' ? values.description.trim() : ''
  if (title.length < 2 || title.length > 200)
    errors.title = 'Le titre doit contenir entre 2 et 200 caractères.'
  if (!description || description.length > 1000)
    errors.description =
      'Renseignez une description de 1 000 caractères maximum.'
  if (!['LOW', 'MEDIUM', 'HIGH', 'URGENT'].includes(values?.priority))
    errors.priority = 'Choisissez une priorité valide.'
  if (
    values?.status !== undefined &&
    !PROJECT_TASK_STATUSES.some((status) => status.value === values.status)
  )
    errors.status = 'Choisissez un statut valide.'
  if (
    (values?.dueDate !== undefined &&
      values?.dueDate !== null &&
      typeof values.dueDate !== 'string') ||
    (values?.dueDate && !isValidDateInput(values.dueDate))
  )
    errors.dueDate = 'Choisissez une échéance valide.'
  if (
    !Array.isArray(values?.assigneeIds) ||
    values.assigneeIds.some((id) => !isValidId(id))
  )
    errors.assigneeIds = 'Choisissez des collaborateurs valides.'
  return errors
}
