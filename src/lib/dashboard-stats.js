const TASK_STATUSES = Object.freeze([
  'TODO',
  'IN_PROGRESS',
  'DONE',
  'CANCELLED',
])

/** Missing status groups represent zero tasks in the backend aggregation. */
export function mapDashboardStats(stats) {
  const isCount = (value) => Number.isSafeInteger(value) && value >= 0
  if (
    !stats ||
    !isCount(stats.tasks?.total) ||
    !isCount(stats.tasks?.urgent) ||
    !isCount(stats.tasks?.overdue) ||
    !isCount(stats.projects?.total) ||
    !stats.tasks.byStatus ||
    typeof stats.tasks.byStatus !== 'object' ||
    Array.isArray(stats.tasks.byStatus)
  )
    throw new Error('Invalid dashboard statistics.')
  const byStatus = Object.fromEntries(
    TASK_STATUSES.map((status) => {
      const count = stats.tasks.byStatus[status] ?? 0
      if (!isCount(count)) throw new Error('Invalid task status count.')
      return [status, count]
    }),
  )
  return {
    tasks: {
      total: stats.tasks.total,
      urgent: stats.tasks.urgent,
      overdue: stats.tasks.overdue,
      byStatus,
    },
    projects: { total: stats.projects.total },
  }
}
