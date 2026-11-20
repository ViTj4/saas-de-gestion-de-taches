/** Explicit time zones keep server and browser output consistent. */
export function formatDate(
  value,
  { includeTime = false, locale = 'fr-FR', timeZone = 'Europe/Paris' } = {},
) {
  if (typeof value !== 'string' || !value.trim()) return null
  const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value)
  const isTimestamp =
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/.test(
      value,
    )
  if (!isDateOnly && !isTimestamp) return null
  const datePart = value.slice(0, 10)
  const calendarDate = new Date(`${datePart}T00:00:00Z`)
  if (
    Number.isNaN(calendarDate.getTime()) ||
    calendarDate.toISOString().slice(0, 10) !== datePart
  )
    return null
  const date = new Date(isDateOnly ? `${value}T00:00:00Z` : value)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {}),
    timeZone: isDateOnly ? 'UTC' : timeZone,
  }).format(date)
}
