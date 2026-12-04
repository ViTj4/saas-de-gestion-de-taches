'use client'

import Button from '@/components/Button'
import DashboardProjects from '@/components/dashboard/DashboardProjects'
import useDashboardQuery from '@/components/dashboard/use-dashboard-query'
import { fetchDashboardProjects } from '@/lib/queries/dashboard'
import { filterAssignedProjects } from '@/lib/task-selectors'

export default function DashboardAssignedProjects({ search }) {
  const query = useDashboardQuery('assigned-projects', fetchDashboardProjects)
  const tasks = query.data?.tasks ?? []
  const projects = filterAssignedProjects(
    query.data?.projects ?? [],
    tasks,
    search,
  )
  return (
    <div aria-busy={query.isPending}>
      {query.isPending && <p role='status'>Chargement de vos projets…</p>}
      {query.isError && (
        <div role='alert' className='mb-4 text-sm text-error'>
          <p>{query.error.message}</p>
          <Button variant='link' onClick={() => query.refetch()}>
            Réessayer les projets
          </Button>
        </div>
      )}
      {query.data && <DashboardProjects projects={projects} tasks={tasks} />}
    </div>
  )
}
