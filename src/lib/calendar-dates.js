const MILLISECONDS_PER_DAY = 86400000
export const CALENDAR_MODES = Object.freeze([
  Object.freeze({ value: 'day', label: 'Jour' }),
  Object.freeze({ value: 'week', label: 'Semaine' }),
  Object.freeze({ value: 'month', label: 'Mois' }),
])

function parseDateKey(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    throw new Error('Invalid calendar date.')
  const date = new Date(`${value}T00:00:00.000Z`)
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value)
    throw new Error('Invalid calendar date.')
  return date
}

export function getDateKey(date, timeZone = 'Europe/Paris') {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const getPart = (type) => parts.find((part) => part.type === type).value
  return `${getPart('year').padStart(4, '0')}-${getPart('month')}-${getPart('day')}`
}

export function addCalendarDays(value, amount) {
  return new Date(parseDateKey(value).getTime() + amount * MILLISECONDS_PER_DAY)
    .toISOString()
    .slice(0, 10)
}

export function navigateCalendar(value, mode, direction) {
  if (mode !== 'month')
    return addCalendarDays(value, direction * (mode === 'week' ? 7 : 1))
  const date = parseDateKey(value)
  const day = date.getUTCDate()
  date.setUTCDate(1)
  date.setUTCMonth(date.getUTCMonth() + direction)
  const lastDay = new Date(date.getTime())
  lastDay.setUTCMonth(lastDay.getUTCMonth() + 1)
  lastDay.setUTCDate(0)
  date.setUTCDate(Math.min(day, lastDay.getUTCDate()))
  return date.toISOString().slice(0, 10)
}

export function getCalendarDays(anchor, mode) {
  const date = parseDateKey(anchor)
  if (mode === 'day') return [anchor]
  let first = anchor
  let last = anchor
  if (mode === 'month') {
    date.setUTCDate(1)
    first = date.toISOString().slice(0, 10)
    date.setUTCMonth(date.getUTCMonth() + 1)
    date.setUTCDate(0)
    last = date.toISOString().slice(0, 10)
  }
  const mondayOffset = (parseDateKey(first).getUTCDay() + 6) % 7
  const sundayOffset = 6 - ((parseDateKey(last).getUTCDay() + 6) % 7)
  first = addCalendarDays(first, -mondayOffset)
  last =
    mode === 'week'
      ? addCalendarDays(first, 6)
      : addCalendarDays(last, sundayOffset)
  const count =
    Math.round(
      (parseDateKey(last).getTime() - parseDateKey(first).getTime()) /
        MILLISECONDS_PER_DAY,
    ) + 1
  return Array.from({ length: count }, (_, index) =>
    addCalendarDays(first, index),
  )
}

export function formatCalendarDate(value, options = {}) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
    ...options,
  }).format(parseDateKey(value))
}

/** This is an assignment period, not a planned start date. */
export function getTaskCalendarRange(task) {
  if (!task.dueDate) return null
  parseDateKey(task.dueDate)
  const assignmentDate = task.firstAssignedAt
    ? getDateKey(new Date(task.firstAssignedAt))
    : null
  const isReversed = Boolean(assignmentDate && assignmentDate > task.dueDate)
  return {
    task,
    start: assignmentDate && !isReversed ? assignmentDate : task.dueDate,
    end: task.dueDate,
    isReversed,
    hasAssignment: Boolean(assignmentDate),
  }
}

export function getVisibleCalendarRanges(tasks, days) {
  return tasks
    .map(getTaskCalendarRange)
    .filter(
      (range) =>
        range && range.start <= days[days.length - 1] && range.end >= days[0],
    )
}

/** Pack each week independently; overlapping periods get separate visible lanes. */
export function getCalendarSegments(ranges, days) {
  const segments = ranges
    .filter(
      (range) => range.start <= days[days.length - 1] && range.end >= days[0],
    )
    .map((range) => ({
      ...range,
      firstColumn:
        days.indexOf(range.start < days[0] ? days[0] : range.start) + 1,
      lastColumn:
        days.indexOf(
          range.end > days[days.length - 1] ? days[days.length - 1] : range.end,
        ) + 1,
    }))
    .sort(
      (first, second) =>
        first.firstColumn - second.firstColumn ||
        second.lastColumn - first.lastColumn,
    )
  const laneEnds = []
  return segments.map((segment) => {
    const availableLane = laneEnds.findIndex((end) => end < segment.firstColumn)
    const lane = availableLane === -1 ? laneEnds.length : availableLane
    laneEnds[lane] = segment.lastColumn
    return { ...segment, lane }
  })
}

export function isCalendarDate(value) {
  try {
    parseDateKey(value)
    return true
  } catch {
    return false
  }
}
