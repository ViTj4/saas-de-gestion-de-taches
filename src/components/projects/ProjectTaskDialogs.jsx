'use client'

import CreateTask from '@/components/Modals/CreateTask'
import UpdateTask from '@/components/Modals/UpdateTask'
import ProjectUpdateDialog from '@/components/projects/ProjectUpdateDialog'
import DeleteTask from '@/components/Modals/DeleteTask'
import { getProjectActionError } from '@/lib/queries/project-actions'
import CreateAiTask from '@/components/Modals/CreateAiTask'

/** Callbacks keep the detail screen independent of future write integrations. */
export default function ProjectTaskDialogs({
  dialog,
  onClose,
  project,
  onCreateTask,
  onUpdateTask,
  onUpdateProject,
  onDeleteTask,
  onGenerateTasks,
  onCreateAiTasks,
}) {
  if (!dialog) return null
  const shared = {
    isOpen: true,
    onClose,
    collaborators: project.members,
    shouldNotify: false,
    getSubmissionError: getProjectActionError,
  }
  if (dialog.type === 'create')
    return <CreateTask {...shared} onSubmit={onCreateTask} />
  if (dialog.type === 'edit')
    return (
      <UpdateTask
        {...shared}
        task={dialog.task}
        collaborators={[
          ...project.members,
          ...dialog.task.assignees
            .filter(
              (person) =>
                !project.members.some((member) => member.id === person.id),
            )
            .map((person) => ({
              ...person,
              isAvailable: false,
              label: `${person.name} — ne fait plus partie du projet`,
            })),
        ]}
        onSubmit={
          typeof onUpdateTask === 'function'
            ? (values, options) => onUpdateTask(dialog.task.id, values, options)
            : undefined
        }
      />
    )
  if (dialog.type === 'project')
    return (
      <ProjectUpdateDialog
        project={project}
        onClose={onClose}
        onSubmit={onUpdateProject}
      />
    )
  if (dialog.type === 'delete')
    return (
      <DeleteTask
        task={dialog.task}
        collaborators={[
          ...project.members,
          ...dialog.task.assignees
            .filter(
              (person) =>
                !project.members.some((member) => member.id === person.id),
            )
            .map((person) => ({
              ...person,
              isAvailable: false,
              label: `${person.name} — ne fait plus partie du projet`,
            })),
        ]}
        onClose={onClose}
        onSubmit={onDeleteTask}
        getSubmissionError={getProjectActionError}
      />
    )
  if (dialog.type === 'ai')
    return (
      <CreateAiTask
        {...shared}
        onGenerate={onGenerateTasks}
        onSubmit={onCreateAiTasks}
      />
    )
  return null
}
