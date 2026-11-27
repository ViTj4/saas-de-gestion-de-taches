export function validateProjectDetails(values) {
  const errors = {}
  const title = typeof values?.title === 'string' ? values.title.trim() : ''
  const description =
    typeof values?.description === 'string' ? values.description.trim() : ''
  if (title.length < 2 || title.length > 100)
    errors.title = 'Le titre doit contenir entre 2 et 100 caractères.'
  if (!description || description.length > 500)
    errors.description = 'Renseignez une description de 500 caractères maximum.'
  return errors
}

export function isValidContributorEmail(value) {
  return (
    typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
  )
}
