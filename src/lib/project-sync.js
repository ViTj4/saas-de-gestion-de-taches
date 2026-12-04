const BASE_RECONNECT_DELAY_MS = 1000
const MAX_RECONNECT_DELAY_MS = 60000

export function getProjectReconnectDelay(attempt, random = Math.random) {
  const delay = Math.min(
    MAX_RECONNECT_DELAY_MS,
    BASE_RECONNECT_DELAY_MS * 2 ** Math.min(attempt, 6),
  )
  return Math.round(delay * (0.8 + random() * 0.2))
}

export function parseProjectChange(value) {
  try {
    const data = JSON.parse(value)
    if (
      typeof data?.projectId !== 'string' ||
      !/^[a-f\d]{24}$/i.test(data.projectId)
    )
      return null
    const actorId =
      typeof data.actorId === 'string' && /^[a-f\d]{24}$/i.test(data.actorId)
        ? data.actorId
        : null
    return { projectId: data.projectId, actorId }
  } catch {
    return null
  }
}
