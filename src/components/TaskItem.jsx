'use client'

import { useId, useState } from 'react'
import Link from 'next/link'
import Button from '@/components/Button'
import Comments from '@/components/Comments'
import TaskComments from '@/components/projects/TaskComments'
import Icon from '@/components/Icon'
import Tag from '@/components/Tag'
import TaskActions from '@/components/TaskActions'
import UserIcon from '@/components/UserIcon'
import { formatDate } from '@/lib/format-date'
import { cn as combineClassNames } from '@/lib/utils'

function TaskViewAction({ task, onView }) {
  const viewClassName =
    'inline-flex min-h-11 w-24 min-w-0 max-w-full items-center justify-center rounded-[10px] border border-transparent bg-foreground px-4 py-2 text-center text-sm leading-5 text-white hover:bg-surface-inverse focus:border-brand focus:bg-white focus:text-link focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-link'
  if (task.href) {
    return (
      <Link
        href={task.href}
        className={viewClassName}
        aria-label={`Voir la tâche ${task.title}`}
      >
        Voir
      </Link>
    )
  }
  return (
    <Button
      size='compact'
      onClick={typeof onView === 'function' ? () => onView(task) : undefined}
      disabled={typeof onView !== 'function'}
      aria-label={`Voir la tâche ${task.title}`}
      className='w-24'
    >
      Voir
    </Button>
  )
}

export default function TaskItem({
  task,
  variant = 'compact',
  currentUser,
  projectId,
  canModerateComments = false,
  onView,
  onEdit,
  onDelete,
  onCommentSubmit,
  defaultCommentsOpen = false,
  headingLevel = 3,
  className,
  ...articleProps
}) {
  const generatedId = useId()
  const titleId = `${generatedId}-title`
  const commentsId = `${generatedId}-comments`
  const [areCommentsOpen, setAreCommentsOpen] = useState(defaultCommentsOpen)
  const [hasOpenedComments, setHasOpenedComments] =
    useState(defaultCommentsOpen)
  const isDetailed = variant === 'detailed'
  const isMinimal = variant === 'minimal'
  const comments = task.comments ?? []
  const assignees = task.assignees ?? []
  const dateLabel = formatDate(task.dueDate)
  const Heading = `h${[2, 3, 4, 5, 6].includes(headingLevel) ? headingLevel : 3}`

  return (
    <article
      {...articleProps}
      tabIndex={articleProps.id ? -1 : articleProps.tabIndex}
      aria-labelledby={titleId}
      className={combineClassNames(
        'min-w-0 scroll-mt-24 rounded-xl border border-ui-border bg-white p-5 font-inter sm:p-6',
        className,
      )}
    >
      <div className='flex min-w-0 flex-wrap items-start justify-between gap-3'>
        <div className='min-w-0 flex-1 basis-40'>
          <div className='flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-2'>
            <Heading
              id={titleId}
              className='min-w-0 text-base leading-6 font-medium text-foreground [overflow-wrap:anywhere]'
            >
              {task.title}
            </Heading>
            {isDetailed && task.status && (
              <Tag color={task.status.color}>{task.status.label}</Tag>
            )}
          </div>
          {task.description && (
            <p className='mt-1 text-sm leading-6 text-muted [overflow-wrap:anywhere]'>
              {task.description}
            </p>
          )}
        </div>
        {!isDetailed && !isMinimal && task.status && (
          <Tag color={task.status.color} className='ml-auto'>
            {task.status.label}
          </Tag>
        )}
        {isDetailed &&
          (typeof onEdit === 'function' || typeof onDelete === 'function') && (
            <TaskActions
              className='ml-auto'
              title={task.title}
              onEdit={
                typeof onEdit === 'function' ? () => onEdit(task) : undefined
              }
              onDelete={
                typeof onDelete === 'function'
                  ? () => onDelete(task)
                  : undefined
              }
            />
          )}
      </div>
      {isMinimal ? (
        <TaskActions
          title={task.title}
          display='inline'
          onEdit={typeof onEdit === 'function' ? () => onEdit(task) : undefined}
          onDelete={
            typeof onDelete === 'function' ? () => onDelete(task) : undefined
          }
          className='mt-3'
        />
      ) : (
        <>
          <div
            className={combineClassNames(
              'mt-4 flex min-w-0 flex-wrap gap-x-4 gap-y-3 text-xs leading-5 text-muted',
              isDetailed
                ? 'flex-col items-start'
                : 'items-center justify-between',
            )}
          >
            <div className='flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2'>
              {!isDetailed && task.projectName && (
                <span className='inline-flex min-w-0 items-center gap-2'>
                  <Icon name='folder' />
                  <span className='min-w-0 [overflow-wrap:anywhere]'>
                    {task.projectName}
                  </span>
                </span>
              )}
              {task.dueDate && (
                <span className='inline-flex flex-wrap items-center gap-2'>
                  {isDetailed && 'Échéance :'}
                  <Icon name='calendar' />
                  {dateLabel ? (
                    <time dateTime={task.dueDate}>{dateLabel}</time>
                  ) : (
                    <span>Date indisponible</span>
                  )}
                </span>
              )}
              {!isDetailed && (
                <span className='inline-flex items-center gap-2'>
                  <Icon name='comment' />
                  <span>
                    {comments.length}
                    <span className='sr-only'>
                      {' '}
                      commentaire{comments.length !== 1 ? 's' : ''}
                    </span>
                  </span>
                </span>
              )}
            </div>
            {isDetailed ? (
              <div className='flex min-w-0 flex-wrap items-center gap-2'>
                <span>Assigné à :</span>
                {assignees.length > 0 ? (
                  <ul
                    aria-label='Personnes assignées'
                    className='flex min-w-0 flex-wrap gap-3'
                  >
                    {assignees.map((person) => (
                      <li
                        key={person.id}
                        className='inline-flex min-w-0 max-w-full items-center gap-2'
                      >
                        <UserIcon
                          name={person.name}
                          initials={person.initials}
                          size='extra-small'
                          variant='neutral'
                        />
                        <span className='min-w-0 rounded-full bg-tag-gray-background px-3 py-1 text-tag-gray-foreground [overflow-wrap:anywhere]'>
                          {person.name}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span>Non assignée</span>
                )}
              </div>
            ) : (
              <TaskViewAction task={task} onView={onView} />
            )}
          </div>
          {isDetailed && (
            <div className='mt-5 border-t border-ui-border pt-2'>
              <button
                type='button'
                aria-expanded={areCommentsOpen}
                aria-controls={commentsId}
                onClick={() => {
                  setHasOpenedComments(true)
                  setAreCommentsOpen((previous) => !previous)
                }}
                className='flex min-h-11 w-full min-w-0 items-center justify-between gap-3 rounded-sm py-2 text-left text-sm leading-5 text-foreground'
              >
                <span className='min-w-0 [overflow-wrap:anywhere]'>
                  Commentaires ({comments.length})
                  <span className='sr-only'> — {task.title}</span>
                </span>
                <Icon
                  name='chevron'
                  className={areCommentsOpen ? 'rotate-180' : undefined}
                />
              </button>
              <div id={commentsId} hidden={!areCommentsOpen}>
                {projectId ? (
                  hasOpenedComments && (
                    <TaskComments
                      projectId={projectId}
                      taskId={task.id}
                      comments={comments}
                      currentUser={currentUser}
                      isOpen={areCommentsOpen}
                      canModerate={canModerateComments}
                      onSubmit={
                        typeof onCommentSubmit === 'function'
                          ? (content) => onCommentSubmit(task.id, content)
                          : undefined
                      }
                    />
                  )
                ) : (
                  <Comments
                    comments={comments}
                    currentUser={currentUser}
                    onSubmit={
                      typeof onCommentSubmit === 'function'
                        ? (content) => onCommentSubmit(task.id, content)
                        : undefined
                    }
                    className='pt-3'
                  />
                )}
              </div>
            </div>
          )}
        </>
      )}
    </article>
  )
}
