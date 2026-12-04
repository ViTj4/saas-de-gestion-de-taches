'use client'

import CreateTask from '@/components/Modals/CreateTask'
import UpdateTask from '@/components/Modals/UpdateTask'
import ProjectUpdateDialog from '@/components/projects/ProjectUpdateDialog'
import DeleteTask from '@/components/Modals/DeleteTask'
import { getProjectActionError } from '@/lib/queries/project-actions'
import CreateAiTask from '@/components/Modals/CreateAiTask'
import DeleteProject from '@/components/Modals/DeleteProject'
import Modal from '@/components/Modals/Modal'
import TasksList from '@/components/TasksList'

/** Dialogs receive persistence callbacks from the project controller. */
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
  onDeleteProject,
  onProjectDeleted,
  canDeleteProject = false,
  currentUser,
  onCommentSubmit,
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
    return project.canModify ? (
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
    ) : null
  if (dialog.type === 'project')
    return project.canModify ? (
      <ProjectUpdateDialog
        project={project}
        onClose={onClose}
        onSubmit={onUpdateProject}
      />
    ) : null
  if (dialog.type === 'delete-project')
    return canDeleteProject ? (
      <DeleteProject
        project={project}
        onClose={onClose}
        onSubmit={onDeleteProject}
        onDeleted={onProjectDeleted}
        getSubmissionError={getProjectActionError}
      />
    ) : null
  if (dialog.type === 'view') {
    const task = project.tasks.find(
      (candidate) => candidate.id === dialog.task.id,
    )
    return (
      <Modal isOpen onClose={onClose} title='Détail de la tâche'>
        {task ? (
          <TasksList
            tasks={[task]}
            variant='detailed'
            currentUser={currentUser}
            projectId={project.id}
            canModerateComments={project.canModify}
            onCommentSubmit={onCommentSubmit}
            defaultCommentsOpen
          />
        ) : (
          <p>Cette tâche n’est plus disponible.</p>
        )}
      </Modal>
    )
  }
  if (dialog.type === 'delete')
    return (
      <DeleteTask
        task={dialog.task}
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
