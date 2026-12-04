'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useApplicationState } from '@/components/ApplicationStateProvider'
import useCurrentUser from '@/components/account/use-current-user'
import Button from '@/components/Button'
import Chips from '@/components/Chips'
import IconButtons from '@/components/IconButtons'
import Input from '@/components/Input'
import TasksList from '@/components/TasksList'
import TaskCalendar from '@/components/calendar/TaskCalendar'
import { useToast } from '@/components/ToastProvider'
import ProjectContributors from '@/components/projects/ProjectContributors'
import ProjectTaskDialogs from '@/components/projects/ProjectTaskDialogs'
import useProjectActions from '@/components/projects/use-project-actions'
import { fetchProject, getProjectQueryKey } from '@/lib/queries/projects'
import { PROJECT_TASK_STATUSES } from '@/lib/project-task-data'
import { filterProjectTasks, sortTasksByPriority } from '@/lib/task-selectors'
import { TASK_PRIORITIES } from '@/lib/task-priorities'
import { HTTP_STATUS_CODES } from '@/lib/http-status-codes'

export default function ProjectDetails({
  projectId,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
  onCommentSubmit,
  onUpdateProject,
  onGenerateTasks,
  onCreateAiTasks,
}) {
  const queryClient = useQueryClient()
  const actions = useProjectActions(projectId)
  const router = useRouter()
  const query = useQuery({
    queryKey: getProjectQueryKey(projectId),
    queryFn: ({ signal }) => fetchProject(projectId, { signal }),
  })
  const { data: user } = useCurrentUser()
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
  const { notify, dismiss } = useToast()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [assigneeId, setAssigneeId] = useState('')
  const [dueBefore, setDueBefore] = useState('')
  const [priority, setPriority] = useState('')
  const focusedHash = useRef('')
  const [view, setView] = useState('list')
  const [dialog, setDialog] = useState(null)
  useEffect(() => {
    if (!query.error || isSessionEnding()) return undefined
    if (handleSessionError(query.error)) return undefined
    const id = notify({
      type: 'error',
      message: query.error.message || 'Le projet n’a pas pu être chargé.',
    })
    return () => dismiss(id)
  }, [
    query.error,
    query.errorUpdatedAt,
    handleSessionError,
    isSessionEnding,
    notify,
    dismiss,
  ])

  const isAccessDenied = [
    HTTP_STATUS_CODES.UNAUTHORIZED,
    HTTP_STATUS_CODES.FORBIDDEN,
    HTTP_STATUS_CODES.NOT_FOUND,
  ].includes(query.error?.status)
  const project = isAccessDenied ? undefined : query.data
  const tasks = project?.tasks ?? []
  const filteredTasks = sortTasksByPriority(
    filterProjectTasks(tasks, {
      search,
      status,
      assigneeId,
      dueBefore,
      priority,
    }),
  )
  const hasFilters = Boolean(
    search.trim() || status || assigneeId || dueBefore || priority,
  )
  const canDeleteProject = project?.canModify === true
  useEffect(() => {
    function focusLinkedTask() {
      const hash = window.location.hash
      if (!/^#task-[a-f\d]{24}$/i.test(hash) || focusedHash.current === hash)
        return
      const element = document.getElementById(hash.slice(1))
      if (!element) return
      element.focus({ preventScroll: true })
      element.scrollIntoView({ block: 'center', behavior: 'auto' })
      focusedHash.current = hash
    }
    focusLinkedTask()
    window.addEventListener('hashchange', focusLinkedTask)
    return () => window.removeEventListener('hashchange', focusLinkedTask)
  }, [project])
  function closeDialog() {
    const shouldFocusTaskList =
      dialog?.type === 'delete' &&
      !queryClient
        .getQueryData(getProjectQueryKey(projectId))
        ?.tasks.some((task) => task.id === dialog.task.id)
    setDialog(null)
    if (shouldFocusTaskList)
      requestAnimationFrame(() =>
        document.getElementById('project-tasks-title')?.focus(),
      )
  }
  function retry() {
    query
      .refetch()
      .catch(() =>
        notify({ type: 'error', message: 'Le chargement a échoué.' }),
      )
  }
  return (
    <main
      id='main-content'
      tabIndex={-1}
      className='mx-auto w-full min-w-0 max-w-7xl px-[min(1rem,4vw)] py-10 font-inter sm:px-6 sm:py-14'
    >
      {!project && (
        <>
          <h1 className='mb-4 text-2xl leading-8 font-medium'>
            {query.isPending ? 'Chargement du projet…' : 'Projet indisponible'}
          </h1>
          {query.isPending && (
            <p role='status'>Chargement des tâches et des contributeurs…</p>
          )}
          <Link
            href='/projects'
            className='inline-flex min-h-11 items-center rounded-sm text-link underline'
          >
            Retour aux projets
          </Link>
        </>
      )}
      {query.isError && (
        <div
          role='alert'
          className='mb-6 rounded-xl border border-ui-border bg-white p-5'
        >
          <p className='text-sm leading-6 text-error'>{query.error.message}</p>
          {![HTTP_STATUS_CODES.FORBIDDEN, HTTP_STATUS_CODES.NOT_FOUND].includes(
            query.error.status,
          ) && (
            <Button variant='link' onClick={retry}>
              Réessayer
            </Button>
          )}
        </div>
      )}
      {project && (
        <>
          <header className='flex min-w-0 flex-wrap items-start gap-4'>
            <IconButtons
              icon='back'
              size='compact'
              aria-label='Retour aux projets'
              onClick={() => {
                router.push('/projects')
              }}
            />
            <div className='min-w-0 flex-1 basis-56'>
              <div className='flex flex-wrap items-baseline gap-x-4 gap-y-2'>
                <h1 className='min-w-0 text-2xl leading-8 font-medium [overflow-wrap:anywhere]'>
                  {project.title}
                </h1>
                {project.canModify && (
                  <Button
                    variant='link'
                    disabled={actions.isPending}
                    onClick={() => setDialog({ type: 'project' })}
                  >
                    Modifier<span className='sr-only'> le projet</span>
                  </Button>
                )}
                {canDeleteProject && (
                  <Button
                    variant='link'
                    disabled={actions.isPending}
                    onClick={() => setDialog({ type: 'delete-project' })}
                  >
                    Supprimer<span className='sr-only'> le projet</span>
                  </Button>
                )}
              </div>
              {project.description && (
                <p className='mt-2 text-sm leading-6 text-muted [overflow-wrap:anywhere]'>
                  {project.description}
                </p>
              )}
            </div>
            <div className='flex max-w-full flex-wrap gap-3'>
              <Button
                size='compact'
                disabled={actions.isPending}
                onClick={() => setDialog({ type: 'create' })}
              >
                Créer une tâche
              </Button>
              <button
                type='button'
                onClick={() => setDialog({ type: 'ai' })}
                className='inline-flex min-h-11 items-center justify-center gap-3 rounded-lg bg-brand-strong px-5 py-2 text-sm leading-6 text-white hover:bg-link'
              >
                <span
                  aria-hidden={true}
                  className='size-4 bg-current [mask:url(/svg/starIcon.svg)_center/contain_no-repeat]'
                />
                IA
                <span className='sr-only'>
                  {' '}
                  — Créer des tâches avec l’assistant
                </span>
              </button>
            </div>
          </header>
          <ProjectContributors
            members={project.members}
            ownerId={project.ownerId}
          />
          <section
            aria-labelledby='project-tasks-title'
            className='min-w-0 rounded-xl border border-ui-border bg-white p-[min(1rem,4vw)] sm:p-8 lg:p-10'
          >
            <div className='mb-8 flex min-w-0 flex-col gap-5 xl:flex-row xl:items-center xl:justify-between'>
              <div>
                <h2
                  id='project-tasks-title'
                  tabIndex={-1}
                  className='text-base leading-6 font-medium'
                >
                  Tâches
                </h2>
                <p className='mt-1 text-sm leading-6 text-muted'>
                  {view === 'calendar'
                    ? 'Vue calendrier'
                    : 'Par ordre de priorité'}
                </p>
              </div>
              <div className='flex w-full min-w-0 flex-wrap items-center gap-3 xl:flex-1 xl:justify-end'>
                <div
                  role='group'
                  aria-label='Affichage des tâches'
                  className='flex max-w-full flex-wrap gap-2'
                >
                  <Chips
                    icon='tasks'
                    isSelected={view === 'list'}
                    onClick={() => setView('list')}
                  >
                    Liste
                  </Chips>
                  <Chips
                    icon='calendar'
                    isSelected={view === 'calendar'}
                    onClick={() => setView('calendar')}
                  >
                    Calendrier
                  </Chips>
                </div>
                <Input
                  type='select'
                  aria-label='Filtrer les tâches par statut'
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                  options={[
                    { value: '', label: 'Tous les statuts' },
                    ...PROJECT_TASK_STATUSES.map((item) => ({
                      value: item.value,
                      label: item.label,
                    })),
                  ]}
                  className='w-full min-[480px]:w-52'
                />
                <Input
                  type='search'
                  aria-label='Rechercher une tâche'
                  placeholder='Rechercher une tâche'
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className='w-full min-[480px]:w-60'
                />
              </div>
            </div>
            <div className='mb-6 grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
              <Input
                type='select'
                label='Personne assignée'
                value={assigneeId}
                onChange={(event) => setAssigneeId(event.target.value)}
                options={[
                  { value: '', label: 'Toutes les personnes' },
                  ...project.members.map((person) => ({
                    value: person.id,
                    label: person.name,
                  })),
                ]}
              />
              <Input
                type='select'
                label='Priorité'
                value={priority}
                onChange={(event) => setPriority(event.target.value)}
                options={[
                  { value: '', label: 'Toutes les priorités' },
                  ...TASK_PRIORITIES,
                ]}
              />
              <Input
                type='date'
                label='Échéance au plus tard le'
                value={dueBefore}
                onChange={(event) => setDueBefore(event.target.value)}
              />
            </div>
            <div hidden={view !== 'list'}>
              <TasksList
                tasks={filteredTasks}
                variant='detailed'
                hasTaskAnchors
                currentUser={user}
                projectId={project.id}
                canModerateComments={project.canModify}
                onEditTask={
                  project.canModify
                    ? (task) => setDialog({ type: 'edit', task })
                    : undefined
                }
                onDeleteTask={(task) => setDialog({ type: 'delete', task })}
                onCommentSubmit={onCommentSubmit ?? actions.createComment}
                emptyMessage={
                  hasFilters
                    ? 'Aucune tâche ne correspond à vos filtres.'
                    : 'Aucune tâche pour le moment. Créez votre première tâche pour organiser ce projet.'
                }
              />
            </div>
            <div hidden={view !== 'calendar'}>
              <TaskCalendar
                tasks={filteredTasks}
                onSelectTask={(task) =>
                  setDialog({ type: project.canModify ? 'edit' : 'view', task })
                }
              />
            </div>
            {hasFilters && (
              <Button
                variant='link'
                onClick={() => {
                  setSearch('')
                  setStatus('')
                  setAssigneeId('')
                  setDueBefore('')
                  setPriority('')
                }}
              >
                Réinitialiser les filtres
              </Button>
            )}
            <p
              role='status'
              aria-atomic={true}
              className='sr-only'
              hidden={view !== 'list'}
            >
              {filteredTasks.length} tâche
              {filteredTasks.length !== 1 ? 's' : ''} affichée
              {filteredTasks.length !== 1 ? 's' : ''}
            </p>
          </section>
          <ProjectTaskDialogs
            dialog={dialog}
            onClose={closeDialog}
            project={project}
            onCreateTask={onCreateTask ?? actions.createTask}
            onUpdateTask={onUpdateTask ?? actions.updateTask}
            onUpdateProject={onUpdateProject ?? actions.updateProject}
            onDeleteTask={onDeleteTask ?? actions.deleteTask}
            onGenerateTasks={onGenerateTasks}
            onCreateAiTasks={onCreateAiTasks}
            currentUser={user}
            onCommentSubmit={onCommentSubmit ?? actions.createComment}
            canDeleteProject={canDeleteProject}
            onDeleteProject={actions.deleteProject}
            onProjectDeleted={() => {
              setDialog(null)
              router.replace('/projects')
            }}
          />
        </>
      )}
    </main>
  )
}
