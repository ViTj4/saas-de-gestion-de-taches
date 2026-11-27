'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import CreateProject from '@/components/Modals/CreateProject'
import useProjectContributors from '@/components/projects/use-project-contributors'
import {
  useApplicationState,
  useUiStore,
} from '@/components/ApplicationStateProvider'
import useCurrentUser from '@/components/account/use-current-user'
import { useToast } from '@/components/ToastProvider'
import { HTTP_STATUS_CODES } from '@/lib/http-status-codes'
import {
  CREATE_PROJECT_MUTATION_KEY,
  PROJECTS_QUERY_KEY,
  createProject,
} from '@/lib/queries/projects'

function ProjectCreationSession({ onClose }) {
  const { data: user } = useCurrentUser()
  const { notify } = useToast()
  const { expireSession, isSessionEnding } = useApplicationState()
  const queryClient = useQueryClient()
  const contributors = useProjectContributors({
    ownerId: user?.id,
    shouldExcludeOwner: true,
  })

  function refreshProjects() {
    queryClient
      .invalidateQueries({ queryKey: PROJECTS_QUERY_KEY })
      .catch(() => {
        if (!isSessionEnding())
          notify({
            type: 'info',
            message:
              'Actualisez la liste des projets pour afficher les derniers changements.',
          })
      })
  }
  const mutation = useMutation({
    mutationKey: CREATE_PROJECT_MUTATION_KEY,
    mutationFn: createProject,
    retry: false,
    gcTime: 0,
    onMutate: () => queryClient.cancelQueries({ queryKey: PROJECTS_QUERY_KEY }),
    onSuccess: (project) => {
      if (isSessionEnding()) return
      queryClient.setQueryData(PROJECTS_QUERY_KEY, (previous) =>
        Array.isArray(previous)
          ? [project, ...previous.filter((item) => item.id !== project.id)]
          : undefined,
      )
      refreshProjects()
      notify({ type: 'success', message: 'Le projet a été créé.' })
    },
    onError: (error) => {
      if (isSessionEnding()) return
      if (error.status === HTTP_STATUS_CODES.UNAUTHORIZED) {
        expireSession().catch(() => window.location.reload())
        return
      }
      refreshProjects()
      notify({
        type: 'error',
        message: error.message || 'La création du projet a échoué.',
      })
    },
  })

  async function submit(values) {
    if (
      isSessionEnding() ||
      queryClient.isMutating({ mutationKey: CREATE_PROJECT_MUTATION_KEY }) > 0
    )
      throw new Error('A project creation is already pending.')
    const emails = contributors.getEmails(values.contributorIds)
    // A submitted creation continues if the dialog closes; it must still refresh the list.
    return mutation.mutateAsync({
      name: values.title,
      description: values.description,
      contributors: emails,
    })
  }
  return (
    <CreateProject
      isOpen
      onClose={onClose}
      collaborators={contributors.collaborators}
      onContributorsChange={contributors.updateSelection}
      collaboratorSearch={contributors.searchContent}
      collaboratorEmptyMessage={contributors.emptyMessage}
      shouldNotify={false}
      getSubmissionError={(error) =>
        typeof error.status === 'number'
          ? error.message
          : 'La création du projet a échoué. Réessayez.'
      }
      onSubmit={submit}
    />
  )
}

export default function ProjectCreationDialog() {
  const isOpen = useUiStore((state) => state.isProjectCreationOpen)
  const closeProjectCreation = useUiStore((state) => state.closeProjectCreation)
  if (!isOpen) return null
  return <ProjectCreationSession onClose={closeProjectCreation} />
}
