'use client'

import { useId } from 'react'
import TasksList from '@/components/TasksList'
import { getKanbanColumns, TASK_STATUSES } from '@/lib/task-selectors'
import { cn as combineClassNames } from '@/lib/utils'

export default function KanbanBoard({
  tasks = [],
  statuses = TASK_STATUSES,
  onViewTask,
  headingLevel = 2,
  className,
}) {
  const generatedId = useId()
  const safeHeadingLevel = [2, 3, 4, 5].includes(headingLevel)
    ? headingLevel
    : 2
  const Heading = `h${safeHeadingLevel}`
  const columns = getKanbanColumns(tasks, statuses)
  return (
    <div
      className={combineClassNames(
        'grid min-w-0 grid-cols-1 items-start gap-5 font-inter xl:grid-cols-3',
        className,
      )}
    >
      {columns.map((column) => {
        const titleId = `${generatedId}-${column.id}`
        return (
          <section
            key={column.id}
            aria-labelledby={titleId}
            className='h-full min-w-0 rounded-xl border border-brand-soft bg-white p-4 sm:p-5'
          >
            <Heading
              id={titleId}
              className='mb-6 flex min-w-0 flex-wrap items-center gap-2 text-base leading-6 font-normal text-foreground'
            >
              <span className='min-w-0 [overflow-wrap:anywhere]'>
                {column.label}
              </span>
              <span className='inline-flex min-w-6 items-center justify-center rounded-full bg-ui-border px-2 py-0.5 text-xs leading-4 text-tag-gray-foreground'>
                {column.tasks.length}
                <span className='sr-only'>
                  {' '}
                  tâche{column.tasks.length !== 1 ? 's' : ''}
                </span>
              </span>
            </Heading>
            <TasksList
              tasks={column.tasks}
              onViewTask={onViewTask}
              headingLevel={safeHeadingLevel + 1}
              emptyMessage='Aucune tâche pour le moment.'
              aria-label={`Tâches — ${column.label}`}
            />
          </section>
        )
      })}
    </div>
  )
}
