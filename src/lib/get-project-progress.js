function getNonNegativeInteger(value) {
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0
}

/** Completion cannot exceed the total, including incomplete external data. */
export function getProjectProgress(completedTaskCount, totalTaskCount) {
  const total = getNonNegativeInteger(totalTaskCount)
  const completed = Math.min(getNonNegativeInteger(completedTaskCount), total)
  return {
    total,
    completed,
    percentage: total === 0 ? 0 : Math.round((completed / total) * 100),
  }
}
