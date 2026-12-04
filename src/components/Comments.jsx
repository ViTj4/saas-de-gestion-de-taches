'use client'

import CommentForm from '@/components/CommentForm'
import Button from '@/components/Button'
import UserIcon from '@/components/UserIcon'
import { formatDate } from '@/lib/format-date'
import { cn as combineClassNames } from '@/lib/utils'

export default function Comments({
  comments = [],
  currentUser,
  onSubmit,
  onEdit,
  onDelete,
  canModerate = false,
  showComposer = Boolean(currentUser),
  disabled = false,
  locale = 'fr-FR',
  timeZone = 'Europe/Paris',
  emptyMessage = 'Aucun commentaire pour le moment.',
  className,
  ...sectionProps
}) {
  return (
    <section
      aria-label='Commentaires'
      {...sectionProps}
      className={combineClassNames('min-w-0 font-inter', className)}
    >
      {comments.length > 0 ? (
        <ul
          className='flex min-w-0 flex-col gap-5'
          aria-label='Commentaires publiés'
        >
          {comments.map((comment) => {
            const dateLabel = formatDate(comment.createdAt, {
              includeTime: true,
              locale,
              timeZone,
            })
            return (
              <li key={comment.id} className='min-w-0'>
                <article className='flex min-w-0 items-start gap-3 sm:gap-4'>
                  <UserIcon
                    name={comment.author?.name}
                    initials={comment.author?.initials}
                    variant='neutral'
                    size='extra-small'
                    className='ring-2 ring-white'
                  />
                  <div className='min-w-0 flex-1 rounded-xl bg-surface-subtle p-4 sm:p-5'>
                    <header className='flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1'>
                      <p className='min-w-0 text-base leading-6 text-foreground [overflow-wrap:anywhere]'>
                        {comment.author?.name || 'Utilisateur'}
                      </p>
                      {dateLabel ? (
                        <time
                          dateTime={comment.createdAt}
                          className='min-w-0 text-xs leading-5 text-tag-gray-foreground [overflow-wrap:anywhere]'
                        >
                          {dateLabel}
                        </time>
                      ) : (
                        <span className='min-w-0 text-xs leading-5 text-tag-gray-foreground [overflow-wrap:anywhere]'>
                          Date indisponible
                        </span>
                      )}
                    </header>
                    <p className='mt-3 text-sm leading-6 whitespace-pre-wrap text-foreground [overflow-wrap:anywhere]'>
                      {comment.content}
                    </p>
                    <div className='mt-2 flex flex-wrap gap-3'>
                      {currentUser?.id === comment.author?.id && onEdit && (
                        <Button
                          variant='link'
                          disabled={disabled}
                          onClick={() => onEdit(comment)}
                          aria-label={`Modifier le commentaire de ${comment.author.name}`}
                        >
                          Modifier
                        </Button>
                      )}
                      {(canModerate ||
                        currentUser?.id === comment.author?.id) &&
                        onDelete && (
                          <Button
                            variant='link'
                            disabled={disabled}
                            onClick={() => onDelete(comment)}
                            aria-label={`Supprimer le commentaire de ${comment.author.name}`}
                          >
                            Supprimer
                          </Button>
                        )}
                    </div>
                  </div>
                </article>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className='text-sm leading-6 text-foreground'>{emptyMessage}</p>
      )}
      {showComposer && (
        <CommentForm
          currentUser={currentUser}
          onSubmit={onSubmit}
          disabled={disabled}
          className={comments.length > 0 ? 'mt-5' : 'mt-4'}
        />
      )}
    </section>
  )
}
