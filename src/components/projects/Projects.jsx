'use client'

import { useEffect } from 'react'
import { useIsMutating, useQuery } from '@tanstack/react-query'
import Button from '@/components/Button'
import CardProject from '@/components/CardProject'
import {
  useApplicationState,
  useUiStore,
} from '@/components/ApplicationStateProvider'
import { useToast } from '@/components/ToastProvider'
import { HTTP_STATUS_CODES } from '@/lib/http-status-codes'
import {
  CREATE_PROJECT_MUTATION_KEY,
  PROJECTS_QUERY_KEY,
  fetchProjects,
} from '@/lib/queries/projects'

export default function Projects() {
  const query = useQuery({
    queryKey: PROJECTS_QUERY_KEY,
    queryFn: fetchProjects,
  })
  const isCreating =
    useIsMutating({ mutationKey: CREATE_PROJECT_MUTATION_KEY }) > 0
  const openProjectCreation = useUiStore((state) => state.openProjectCreation)
  const { expireSession, isSessionEnding } = useApplicationState()
  const { notify } = useToast()
  useEffect(() => {
    if (!query.error || isSessionEnding()) return
    if (query.error.status === HTTP_STATUS_CODES.UNAUTHORIZED) {
      expireSession().catch(() => window.location.reload())
      return
    }
    notify({
      type: 'error',
      message: 'La liste des projets n’a pas pu être actualisée.',
    })
  }, [
    query.error,
    query.errorUpdatedAt,
    expireSession,
    isSessionEnding,
    notify,
  ])
  const projects = query.data ?? []
  function retry() {
    query.refetch().catch(() =>
      notify({
        type: 'error',
        message: 'La liste des projets n’a pas pu être chargée.',
      }),
    )
  }
  return (
    <main
      id='main-content'
      tabIndex={-1}
      className='mx-auto w-full min-w-0 max-w-7xl px-[min(1rem,4vw)] py-10 font-inter sm:px-6 sm:py-16'
    >
      <header className='mb-10 flex min-w-0 flex-wrap items-center justify-between gap-6 sm:mb-14'>
        <div className='min-w-0'>
          <h1 className='text-2xl leading-8 font-medium'>Mes projets</h1>
          <p className='mt-2 text-base leading-6'>Gérez vos projets</p>
        </div>
        <Button
          size='compact'
          onClick={openProjectCreation}
          disabled={isCreating}
        >
          <span aria-hidden={true}>+ </span>
          {isCreating ? 'Création en cours…' : 'Créer un projet'}
        </Button>
      </header>
      {query.isError && (
        <div
          role='alert'
          className='mb-6 rounded-xl border border-input-border bg-white p-5'
        >
          <p className='text-sm leading-6 text-error'>
            La liste des projets n’a pas pu être chargée. Réessayez.
          </p>
          <Button variant='link' onClick={retry}>
            Réessayer
          </Button>
        </div>
      )}
      {query.isPending && (
        <p
          role='status'
          className='rounded-xl border border-ui-border bg-white p-8 text-sm leading-6'
        >
          Chargement des projets…
        </p>
      )}
      {query.isSuccess && projects.length === 0 && (
        <section
          aria-labelledby='projects-empty-title'
          className='rounded-xl border border-ui-border bg-white px-5 py-12 text-center'
        >
          <h2
            id='projects-empty-title'
            className='text-lg leading-7 font-medium'
          >
            Aucun projet pour le moment
          </h2>
          <p className='mt-2 text-sm leading-6 text-muted'>
            Créez votre premier projet pour commencer à organiser votre travail.
          </p>
        </section>
      )}
      {projects.some((project) => !project.isProgressAvailable) && (
        <div
          role='status'
          className='mb-6 rounded-xl border border-ui-border bg-white p-4 text-sm leading-6'
        >
          Certaines progressions sont indisponibles.{' '}
          <Button variant='link' onClick={retry}>
            Actualiser les progressions
          </Button>
        </div>
      )}
      {projects.length > 0 && (
        <ul
          aria-label='Mes projets'
          className='grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'
        >
          {projects.map((project) => (
            <li
              key={project.id}
              className='row-span-3 grid min-w-0 grid-rows-subgrid gap-y-0'
            >
              <CardProject
                {...project}
                href={`/projects/${project.id}`}
                variant='compact'
                className='h-full'
              />
            </li>
          ))}
        </ul>
      )}
      <p role='status' aria-atomic={true} className='sr-only'>
        {!query.isPending && !query.isError
          ? `${projects.length} projet${projects.length !== 1 ? 's' : ''}`
          : ''}
      </p>
    </main>
  )
}
