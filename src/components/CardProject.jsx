'use client'

import { useId } from 'react'
import Link from 'next/link'
import Icon from '@/components/Icon'
import Tag from '@/components/Tag'
import UserIcon from '@/components/UserIcon'
import Tooltip from '@/components/Tooltip'
import { getProjectProgress } from '@/lib/get-project-progress'
import { cn as combineClassNames } from '@/lib/utils'

export default function CardProject({
  title,
  description,
  completedTaskCount = 0,
  totalTaskCount = 0,
  members = [],
  ownerId,
  href,
  variant = 'default',
  isProgressAvailable = true,
  headingLevel = 2,
  className,
  ...articleProps
}) {
  const isCompact = variant === 'compact'
  const generatedId = useId()
  const titleId = `${generatedId}-title`
  const progressId = `${generatedId}-progress`
  const progressDescriptionId = `${generatedId}-progress-description`
  const { total, completed, percentage } = getProjectProgress(
    completedTaskCount,
    totalTaskCount,
  )
  const Heading = `h${[2, 3, 4, 5, 6].includes(headingLevel) ? headingLevel : 2}`
  // Keep the owner first without changing the caller's array.
  const orderedMembers = [
    ...members.filter((person) => person.id === ownerId),
    ...members.filter((person) => person.id !== ownerId),
  ]

  return (
    <article
      {...articleProps}
      aria-labelledby={titleId}
      className={combineClassNames(
        'relative min-w-0 rounded-2xl border border-ui-border bg-white font-inter',
        isCompact
          ? 'row-span-3 grid grid-rows-subgrid gap-y-0'
          : 'flex flex-col',
        isCompact ? 'p-[min(1.25rem,5vw)] sm:p-6' : 'p-6 sm:p-8',
        className,
      )}
    >
      <div className='min-w-0'>
        <Heading
          id={titleId}
          className={combineClassNames(
            'font-medium text-foreground [overflow-wrap:anywhere]',
            isCompact ? 'text-lg leading-6' : 'text-2xl leading-8',
          )}
        >
          {href ? (
            <Link
              href={href}
              className='rounded-sm after:absolute after:inset-0 after:rounded-2xl hover:underline focus-visible:underline'
            >
              {title}
            </Link>
          ) : (
            title
          )}
        </Heading>
        {description && (
          <p
            className={combineClassNames(
              'mt-2 text-muted [overflow-wrap:anywhere]',
              isCompact ? 'text-sm leading-5' : 'text-base leading-6',
            )}
          >
            {description}
          </p>
        )}
      </div>
      <div className={isCompact ? 'mt-8' : 'mt-12'}>
        {isProgressAvailable ? (
          <>
            <div className='flex flex-wrap items-baseline justify-between gap-2 text-sm leading-6'>
              <label htmlFor={progressId} className='text-muted'>
                Progression<span className='sr-only'> — {title}</span>
              </label>
              <span aria-hidden={true}>{percentage}%</span>
            </div>
            <progress
              id={progressId}
              max={100}
              value={percentage}
              aria-describedby={progressDescriptionId}
              className='mt-4 block h-2 w-full appearance-none overflow-hidden rounded-full border border-input-border bg-ui-border text-brand-strong [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-brand-strong [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-ui-border [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-brand-strong'
            >
              {percentage}%
            </progress>
            <p
              id={progressDescriptionId}
              className='mt-2 text-sm leading-5 text-muted'
            >
              {completed}/{total} tâche{total !== 1 ? 's' : ''} terminée
              {total !== 1 ? 's' : ''}
            </p>
          </>
        ) : (
          <p className='text-sm leading-6 text-muted'>
            Progression indisponible
          </p>
        )}
      </div>
      <div className={isCompact ? 'mt-auto pt-8' : 'mt-12'}>
        <p className='flex items-center gap-2 text-sm leading-6 text-muted'>
          <Icon name='team' />
          Équipe ({members.length})
        </p>
        {orderedMembers.length > 0 ? (
          <ul
            aria-label='Membres du projet'
            className='mt-4 flex min-w-0 flex-wrap items-center gap-2'
          >
            {orderedMembers.map((person) => (
              <li
                key={person.id}
                className='flex min-w-0 max-w-full flex-wrap items-center gap-2'
              >
                <Tooltip content={person.name}>
                  {(triggerProps) => (
                    <UserIcon
                      {...triggerProps}
                      isInteractive={false}
                      className='relative z-10'
                      name={person.name}
                      initials={person.initials}
                      variant={person.id === ownerId ? 'secondary' : 'neutral'}
                      size='extra-small'
                    />
                  )}
                </Tooltip>
                {person.id === ownerId && (
                  <Tag color='orange'>
                    Propriétaire
                    <span className='sr-only'> : {person.name}</span>
                  </Tag>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className='mt-3 text-sm leading-6 text-muted'>
            Aucun membre pour le moment.
          </p>
        )}
      </div>
    </article>
  )
}
