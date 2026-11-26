import {
  REGISTRATION_PASSWORD_HELP,
  REGISTRATION_PASSWORD_PATTERN,
} from '@/lib/auth-validation'

export function validateAccountProfile(values) {
  const errors = {}
  if (!values || typeof values !== 'object' || Array.isArray(values))
    return { form: 'La requête est invalide.' }
  if (
    values.name !== undefined &&
    (typeof values.name !== 'string' || values.name.trim().length < 2)
  )
    errors.name = 'Renseignez un nom complet d’au moins deux caractères.'
  if (
    values.email !== undefined &&
    (typeof values.email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
  )
    errors.email = 'Renseignez une adresse email valide.'
  if (values.name === undefined && values.email === undefined)
    errors.form = 'Aucune modification à enregistrer.'
  return errors
}

export function validateAccountPassword(values) {
  const errors = {}
  if (!values || typeof values !== 'object' || Array.isArray(values))
    return { form: 'La requête est invalide.' }
  if (typeof values.currentPassword !== 'string' || !values.currentPassword)
    errors.currentPassword = 'Renseignez votre mot de passe actuel.'
  if (
    typeof values.newPassword !== 'string' ||
    !REGISTRATION_PASSWORD_PATTERN.test(values.newPassword)
  )
    errors.newPassword = REGISTRATION_PASSWORD_HELP
  else if (values.newPassword === values.currentPassword)
    errors.newPassword = 'Choisissez un mot de passe différent de l’actuel.'
  return errors
}

/** Preserve all words on a round trip; compound given names need user review. */
export function parseAccountName(name) {
  const words =
    typeof name === 'string' ? name.trim().split(/\s+/).filter(Boolean) : []
  return { firstName: words[0] ?? '', lastName: words.slice(1).join(' ') }
}

export function formatAccountName({ firstName, lastName }) {
  return [firstName.trim(), lastName.trim()].filter(Boolean).join(' ')
}
