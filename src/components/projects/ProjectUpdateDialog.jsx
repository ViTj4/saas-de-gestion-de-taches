'use client'

import UpdateProject from '@/components/Modals/UpdateProject'
import useProjectContributors from '@/components/projects/use-project-contributors'
import { getProjectActionError } from '@/lib/queries/project-actions'

export default function ProjectUpdateDialog({ project, onClose, onSubmit }) {
  const contributors = useProjectContributors({
    initialPeople: project.members,
    ownerId: project.ownerId,
  })
  return (
    <UpdateProject
      isOpen
      project={project}
      onClose={onClose}
      collaborators={contributors.collaborators}
      collaboratorSearch={contributors.searchContent}
      collaboratorEmptyMessage={contributors.emptyMessage}
      onContributorsChange={contributors.updateSelection}
      shouldNotify={false}
      getSubmissionError={getProjectActionError}
      onSubmit={(values) =>
        onSubmit({
          name: values.title,
          description: values.description,
          contributors: contributors.getEmails(values.contributorIds),
        })
      }
    />
  )
}
