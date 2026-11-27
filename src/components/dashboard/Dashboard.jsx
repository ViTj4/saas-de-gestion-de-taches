'use client'

import { useId, useState } from 'react'
import { useUiStore } from '@/components/ApplicationStateProvider'
import useCurrentUser from '@/components/account/use-current-user'
import { useIsMutating } from '@tanstack/react-query'
import { CREATE_PROJECT_MUTATION_KEY } from '@/lib/queries/projects'
import Button from '@/components/Button'
import Chips from '@/components/Chips'
import Icon from '@/components/Icon'
import Input from '@/components/Input'
import KanbanBoard from '@/components/KanbanBoard'
import TasksList from '@/components/TasksList'
import { useToast } from '@/components/ToastProvider'
import { filterTasks, sortTasksByPriority } from '@/lib/task-selectors'

/** assignedTasks must come from an authorized source when the API is connected. */
export default function Dashboard({
  user: initialUser,
  assignedTasks = [],
  onCreateProject,
  onViewTask,
}) {
  const { data: currentUser } = useCurrentUser()
  const user = currentUser ?? initialUser
  const openProjectCreation = useUiStore((state) => state.openProjectCreation)
  const isCreatingProject =
    useIsMutating({ mutationKey: CREATE_PROJECT_MUTATION_KEY }) > 0
  const { notify } = useToast()
  const generatedId = useId()
  const tasksPanelId = `${generatedId}-tasks`
  const tasksTitleId = `${generatedId}-title`
  const view = useUiStore((state) => state.dashboardView)
  const setView = useUiStore((state) => state.setDashboardView)
  const [searchQuery, setSearchQuery] = useState('')
  const sortedTasks = sortTasksByPriority(assignedTasks)
  const filteredTasks = filterTasks(sortedTasks, searchQuery)
  const isListView = view === 'list'
  const displayName = typeof user?.name === 'string' ? user.name.trim() : ''

  async function handleCreateProject() {
    if (typeof onCreateProject !== 'function') {
      openProjectCreation()
      return
    }
    try {
      await onCreateProject()
    } catch {
      notify({
        type: 'error',
        message: 'La création de projet n’a pas pu être ouverte. Réessayez.',
      })
    }
  }

  async function handleViewTask(task) {
    if (typeof onViewTask !== 'function') {
      notify({
        type: 'info',
        message:
          'L’affichage du détail des tâches n’est pas encore disponible.',
      })
      return
    }
    try {
      await onViewTask(task)
    } catch {
      notify({
        type: 'error',
        message: 'Cette tâche n’a pas pu être ouverte. Réessayez.',
      })
    }
  }

  return (
    <main
      id='main-content'
      tabIndex={-1}
      className='mx-auto w-full min-w-0 max-w-7xl px-4 py-10 font-inter sm:px-6 sm:py-16'
    >
      <header className='flex min-w-0 flex-wrap items-center justify-between gap-6'>
        <div className='min-w-0'>
          <h1 className='text-2xl leading-8 font-medium text-foreground'>
            Tableau de bord
          </h1>
          <p className='mt-2 text-base leading-6 text-foreground [overflow-wrap:anywhere]'>
            {displayName
              ? `Bonjour ${displayName}, voici un aperçu de vos projets et tâches`
              : 'Voici un aperçu de vos projets et tâches'}
          </p>
        </div>
        <Button
          size='compact'
          onClick={handleCreateProject}
          disabled={isCreatingProject && typeof onCreateProject !== 'function'}
        >
          <span aria-hidden={true}>+ </span>Créer un projet
        </Button>
      </header>
      <div
        role='group'
        aria-label='Affichage des tâches'
        className='mt-10 mb-7 flex min-w-0 flex-wrap gap-3'
      >
        <Chips
          icon='tasks'
          isSelected={isListView}
          aria-controls={tasksPanelId}
          onClick={() => setView('list')}
        >
          Liste
        </Chips>
        <Chips
          icon='calendar'
          isSelected={!isListView}
          aria-controls={tasksPanelId}
          onClick={() => setView('kanban')}
        >
          Kanban
        </Chips>
      </div>
      <div role='status' aria-atomic={true} className='sr-only'>
        {isListView
          ? `Vue Liste : ${filteredTasks.length} tâche${filteredTasks.length !== 1 ? 's' : ''}`
          : `Vue Kanban : ${assignedTasks.length} tâche${assignedTasks.length !== 1 ? 's' : ''}`}
      </div>
      {isListView ? (
        <section
          id={tasksPanelId}
          aria-labelledby={tasksTitleId}
          className='min-w-0 rounded-xl border border-ui-border bg-white p-5 sm:p-8 lg:p-12'
        >
          <div className='mb-8 flex min-w-0 flex-wrap items-center justify-between gap-5'>
            <div className='min-w-0'>
              <h2
                id={tasksTitleId}
                className='text-base leading-6 font-medium text-foreground'
              >
                Mes tâches assignées
              </h2>
              <p className='mt-1 text-sm leading-5 text-muted'>
                Par ordre de priorité
              </p>
            </div>
            <div
              role='search'
              aria-label='Recherche de tâches'
              className='relative w-full min-w-0 sm:w-80'
            >
              <Input
                type='search'
                aria-label='Rechercher une tâche'
                aria-controls={tasksPanelId}
                placeholder='Rechercher une tâche'
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                inputClassName='pr-12'
              />
              <div className='pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-muted'>
                <Icon name='search' />
              </div>
            </div>
          </div>
          {filteredTasks.length > 0 ? (
            <TasksList
              tasks={filteredTasks}
              onViewTask={handleViewTask}
              aria-label='Mes tâches assignées'
            />
          ) : (
            <div className='rounded-xl border border-dashed border-input-border px-4 py-10 text-center'>
              <h3 className='text-base leading-6 text-foreground'>
                {assignedTasks.length === 0
                  ? 'Aucune tâche assignée'
                  : 'Aucune tâche trouvée'}
              </h3>
              <p className='mt-2 text-sm leading-6 text-muted [overflow-wrap:anywhere]'>
                {assignedTasks.length === 0
                  ? 'Les tâches qui vous seront attribuées apparaîtront ici.'
                  : 'Aucune tâche ne correspond à votre recherche.'}
              </p>
              {assignedTasks.length > 0 && searchQuery.trim() && (
                <Button
                  variant='link'
                  onClick={() => setSearchQuery('')}
                  className='mt-3'
                >
                  Effacer la recherche
                </Button>
              )}
            </div>
          )}
        </section>
      ) : (
        <section
          id={tasksPanelId}
          aria-labelledby={tasksTitleId}
          className='min-w-0'
        >
          <h2 id={tasksTitleId} className='sr-only'>
            Mes tâches assignées
          </h2>
          <KanbanBoard
            tasks={sortedTasks}
            onViewTask={handleViewTask}
            headingLevel={3}
          />
        </section>
      )}
    </main>
  )
}
