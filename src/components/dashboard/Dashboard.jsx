'use client'

import { useCallback, useEffect, useState } from 'react'
import { useQuery, useIsMutating } from '@tanstack/react-query'
import {
  useApplicationState,
  useUiStore,
} from '@/components/ApplicationStateProvider'
import useCurrentUser from '@/components/account/use-current-user'
import {
  CREATE_PROJECT_MUTATION_KEY,
  DASHBOARD_QUERY_KEY,
} from '@/lib/queries/projects'
import { fetchDashboard } from '@/lib/queries/dashboard'
import Button from '@/components/Button'
import Chips from '@/components/Chips'
import Input from '@/components/Input'
import KanbanBoard from '@/components/KanbanBoard'
import TasksList from '@/components/TasksList'
import DashboardProjects from '@/components/dashboard/DashboardProjects'
import DashboardAssignedProjects from '@/components/dashboard/DashboardAssignedProjects'
import DashboardStats from '@/components/dashboard/DashboardStats'
import useDashboardTaskStatus from '@/components/dashboard/use-dashboard-task-status'
import { getKanbanStatus } from '@/lib/kanban-interactions'
import { useToast } from '@/components/ToastProvider'
import {
  filterAssignedProjects,
  filterTasks,
  sortTasksByPriority,
} from '@/lib/task-selectors'
import {
  formatCalendarDate,
  getDateKey,
  navigateCalendar,
} from '@/lib/calendar-dates'
import { HTTP_STATUS_CODES } from '@/lib/http-status-codes'

const VIEWS = Object.freeze([
  { value: 'list', label: 'Liste', icon: 'tasks' },
  { value: 'kanban', label: 'Kanban', icon: 'calendar' },
  { value: 'projects', label: 'Projets', icon: 'folder' },
])

export default function Dashboard({
  user: initialUser,
  assignedTasks,
  assignedProjects,
  onCreateProject,
  onViewTask,
  initialMonth,
}) {
  const { data: currentUser } = useCurrentUser()
  const statusAction = useDashboardTaskStatus()
  const { expireSession, isSessionEnding } = useApplicationState()
  const handleSessionError = useCallback(
    (error) => {
      if (error?.status !== HTTP_STATUS_CODES.UNAUTHORIZED) return false
      if (!isSessionEnding())
        expireSession().catch(() => window.location.reload())
      return true
    },
    [expireSession, isSessionEnding],
  )
  const view = useUiStore((state) => state.dashboardView)
  const query = useQuery({
    queryKey: DASHBOARD_QUERY_KEY,
    queryFn: fetchDashboard,
    enabled: assignedTasks === undefined && view !== 'projects',
  })
  const openProjectCreation = useUiStore((state) => state.openProjectCreation)
  const isCreatingProject =
    useIsMutating({ mutationKey: CREATE_PROJECT_MUTATION_KEY }) > 0
  const { notify } = useToast()
  const setView = useUiStore((state) => state.setDashboardView)
  const [search, setSearch] = useState('')
  const [month, setMonth] = useState(
    () => initialMonth ?? getDateKey(new Date()).slice(0, 7),
  )
  useEffect(() => {
    if (!query.error || isSessionEnding()) return
    if (handleSessionError(query.error)) return
    notify({ type: 'error', message: query.error.message })
  }, [
    query.error,
    query.errorUpdatedAt,
    handleSessionError,
    isSessionEnding,
    notify,
  ])
  const isAccessDenied = [
    HTTP_STATUS_CODES.UNAUTHORIZED,
    HTTP_STATUS_CODES.FORBIDDEN,
  ].includes(query.error?.status)
  const data = isAccessDenied ? undefined : query.data
  const tasks = isAccessDenied ? [] : (assignedTasks ?? data?.tasks ?? [])
  const filteredTasks = sortTasksByPriority(filterTasks(tasks, search))
  const matchingProjects =
    assignedProjects === undefined || isAccessDenied
      ? []
      : filterAssignedProjects(assignedProjects, tasks, search)
  const monthlyTasks = filteredTasks.filter(
    (task) =>
      task.dueDate.startsWith(month) && task.status.value !== 'CANCELLED',
  )
  const kanbanTasks = monthlyTasks.map((task) =>
    statusAction.pendingChange?.task.id === task.id
      ? { ...task, status: getKanbanStatus(statusAction.pendingChange.status) }
      : task,
  )
  const isLoading =
    view !== 'projects' && assignedTasks === undefined && query.isPending
  const hasData =
    view === 'projects' || assignedTasks !== undefined || Boolean(data)
  const user = currentUser ?? initialUser

  async function createProject() {
    if (typeof onCreateProject !== 'function') {
      openProjectCreation()
      return
    }
    try {
      await onCreateProject()
    } catch {
      notify({
        type: 'error',
        message: 'La création du projet n’a pas pu être ouverte.',
      })
    }
  }
  function retry() {
    query.refetch().catch(() =>
      notify({
        type: 'error',
        message: 'Le tableau de bord n’a pas pu être actualisé.',
      }),
    )
  }
  return (
    <main
      id='main-content'
      tabIndex={-1}
      className='mx-auto w-full min-w-0 max-w-7xl px-4 py-10 font-inter sm:px-6 sm:py-16'
    >
      <header className='flex flex-wrap items-center justify-between gap-6'>
        <div className='min-w-0'>
          <h1 className='text-2xl leading-8 font-medium'>Tableau de bord</h1>
          <p className='mt-2 text-base leading-6 [overflow-wrap:anywhere]'>
            {user?.name?.trim()
              ? `Bonjour ${user.name}, voici un aperçu de vos projets et tâches`
              : 'Voici un aperçu de vos projets et tâches'}
          </p>
        </div>
        <Button
          size='compact'
          onClick={createProject}
          disabled={isCreatingProject}
        >
          + Créer un projet
        </Button>
      </header>
      <DashboardStats />
      <div
        role='group'
        aria-label='Affichage du tableau de bord'
        className='mt-10 mb-7 flex flex-wrap gap-3'
      >
        {VIEWS.map((option) => (
          <Chips
            key={option.value}
            icon={option.icon}
            isSelected={view === option.value}
            aria-controls='dashboard-panel'
            onClick={() => setView(option.value)}
          >
            {option.label}
          </Chips>
        ))}
      </div>
      {query.isError && view !== 'projects' && (
        <div
          role='alert'
          className='mb-6 rounded-xl border border-ui-border bg-white p-5'
        >
          <p className='text-sm text-error'>{query.error.message}</p>
          <Button variant='link' onClick={retry}>
            Réessayer
          </Button>
        </div>
      )}
      <section
        id='dashboard-panel'
        aria-labelledby='dashboard-title'
        aria-busy={isLoading}
        className='min-w-0 rounded-xl border border-ui-border bg-white p-5 sm:p-8 lg:p-10'
      >
        <div className='mb-8 flex flex-wrap items-center justify-between gap-5'>
          <div>
            <h2 id='dashboard-title' className='text-base font-medium'>
              {view === 'projects'
                ? 'Mes projets avec des tâches assignées'
                : 'Mes tâches assignées'}
            </h2>
            <p className='mt-1 text-sm leading-6 text-muted'>
              {view === 'kanban'
                ? 'Tâches avec une échéance dans le mois sélectionné, hors tâches annulées.'
                : 'Par priorité, puis par échéance la plus proche.'}
            </p>
          </div>
          <Input
            type='search'
            aria-label={
              view === 'projects'
                ? 'Rechercher un projet ou une tâche'
                : 'Rechercher une tâche'
            }
            placeholder={
              view === 'projects'
                ? 'Rechercher un projet ou une tâche'
                : 'Rechercher une tâche'
            }
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className='w-full sm:w-80'
          />
        </div>
        {isLoading && <p role='status'>Chargement de vos tâches et projets…</p>}
        {!isLoading && (view === 'projects' || !isAccessDenied) && hasData && (
          <>
            {view === 'list' && (
              <TasksList
                tasks={filteredTasks}
                onViewTask={onViewTask}
                emptyMessage={
                  search.trim()
                    ? 'Aucune tâche ne correspond à votre recherche.'
                    : 'Aucune tâche ne vous est assignée pour le moment.'
                }
              />
            )}
            {view === 'projects' &&
              (assignedProjects === undefined ? (
                <DashboardAssignedProjects search={search} />
              ) : (
                <DashboardProjects projects={matchingProjects} tasks={tasks} />
              ))}
            {view === 'kanban' && month && (
              <>
                <div
                  role='group'
                  aria-label='Mois du Kanban'
                  className='mb-6 flex flex-wrap items-center gap-3'
                >
                  <button
                    type='button'
                    aria-label='Mois précédent'
                    onClick={() =>
                      setMonth(
                        navigateCalendar(`${month}-01`, 'month', -1).slice(
                          0,
                          7,
                        ),
                      )
                    }
                    className='size-11 rounded-lg border border-ui-border hover:bg-brand-soft'
                  >
                    ‹
                  </button>
                  <p
                    role='status'
                    className='min-w-36 text-center font-medium capitalize'
                  >
                    {formatCalendarDate(`${month}-01`, { day: undefined })}
                  </p>
                  <button
                    type='button'
                    aria-label='Mois suivant'
                    onClick={() =>
                      setMonth(
                        navigateCalendar(`${month}-01`, 'month', 1).slice(0, 7),
                      )
                    }
                    className='size-11 rounded-lg border border-ui-border hover:bg-brand-soft'
                  >
                    ›
                  </button>
                  <Button
                    variant='link'
                    onClick={() => setMonth(getDateKey(new Date()).slice(0, 7))}
                  >
                    Ce mois-ci
                  </Button>
                </div>
                <KanbanBoard
                  tasks={kanbanTasks}
                  onViewTask={onViewTask}
                  headingLevel={3}
                  onStatusChange={statusAction.changeStatus}
                  disabled={statusAction.isPending}
                />
                <p className='mt-4 text-sm text-muted'>
                  Les tâches sans échéance restent disponibles dans la vue
                  Liste.
                </p>
              </>
            )}
            {search && (
              <Button
                variant='link'
                onClick={() => setSearch('')}
                className='mt-4'
              >
                Effacer la recherche
              </Button>
            )}
          </>
        )}
      </section>
    </main>
  )
}
