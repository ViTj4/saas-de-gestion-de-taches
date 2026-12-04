import Link from 'next/link'
import Tag from '@/components/Tag'
import { getAssignedProjects } from '@/lib/task-selectors'
import { TASK_PRIORITIES } from '@/lib/task-priorities'
import { formatDate } from '@/lib/format-date'

export default function DashboardProjects({ projects, tasks }) {
  const rankedProjects = getAssignedProjects(projects, tasks)
  if (!rankedProjects.length)
    return (
      <p>
        Aucun projet avec une tâche assignée ne correspond à votre recherche.
      </p>
    )
  return (
    <ul
      aria-label='Projets avec mes tâches assignées'
      className='flex min-w-0 flex-col gap-4'
    >
      {rankedProjects.map((project) => (
        <li
          key={project.id}
          className='min-w-0 rounded-xl border border-ui-border bg-white p-5 sm:p-6'
        >
          <div className='flex flex-wrap items-start justify-between gap-3'>
            <h3 className='min-w-0 text-lg font-medium [overflow-wrap:anywhere]'>
              <Link
                href={`/projects/${project.id}`}
                className='rounded-sm text-link underline underline-offset-4'
              >
                {project.title}
              </Link>
            </h3>
            {project.nextTask && (
              <Tag
                color={
                  ['URGENT', 'HIGH'].includes(project.nextTask.priority)
                    ? 'red'
                    : 'yellow'
                }
              >
                Priorité{' '}
                {TASK_PRIORITIES.find(
                  (priority) => priority.value === project.nextTask.priority,
                )?.label.toLowerCase()}
              </Tag>
            )}
          </div>
          <p className='mt-2 text-sm leading-6 text-muted [overflow-wrap:anywhere]'>
            {project.description}
          </p>
          <p className='mt-4 text-sm'>
            {project.assignedTasks.length} tâche
            {project.assignedTasks.length > 1 ? 's' : ''} assignée
            {project.assignedTasks.length > 1 ? 's' : ''}
          </p>
          {project.nextTask ? (
            <p className='mt-2 text-sm leading-6 text-muted [overflow-wrap:anywhere]'>
              À traiter en priorité : {project.nextTask.title}
              {project.nextTask.dueDate && (
                <>
                  {' '}
                  — échéance le{' '}
                  <time dateTime={project.nextTask.dueDate}>
                    {formatDate(project.nextTask.dueDate)}
                  </time>
                </>
              )}
            </p>
          ) : (
            <p className='mt-2 text-sm text-muted'>
              Aucune tâche assignée en cours ou à faire.
            </p>
          )}
        </li>
      ))}
    </ul>
  )
}
