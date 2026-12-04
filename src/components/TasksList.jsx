'use client'

import TaskItem from '@/components/TaskItem'
import { cn as combineClassNames } from '@/lib/utils'

export default function TasksList({
  tasks = [],
  variant = 'compact',
  currentUser,
  projectId,
  canModerateComments = false,
  onViewTask,
  onEditTask,
  onDeleteTask,
  onCommentSubmit,
  defaultCommentsOpen = false,
  hasTaskAnchors = false,
  headingLevel = 3,
  emptyMessage = 'Aucune tâche pour le moment.',
  className,
  ...listProps
}) {
  if (tasks.length === 0)
    return (
      <p
        className={combineClassNames(
          'font-inter text-sm leading-6 text-foreground',
          className,
        )}
      >
        {emptyMessage}
      </p>
    )
  return (
    <ul
      aria-label='Liste des tâches'
      {...listProps}
      className={combineClassNames('flex min-w-0 flex-col gap-4', className)}
    >
      {tasks.map((task) => (
        <li key={task.id} className='min-w-0'>
          <TaskItem
            task={task}
            id={hasTaskAnchors ? `task-${task.id}` : undefined}
            variant={variant}
            currentUser={currentUser}
            projectId={projectId}
            canModerateComments={canModerateComments}
            onView={onViewTask}
            onEdit={onEditTask}
            onDelete={onDeleteTask}
            onCommentSubmit={onCommentSubmit}
            defaultCommentsOpen={defaultCommentsOpen}
            headingLevel={headingLevel}
          />
        </li>
      ))}
    </ul>
  )
}
