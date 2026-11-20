'use client'

import { useId } from 'react'
import Link from 'next/link'
import Icon from '@/components/Icon'
import Tag from '@/components/Tag'
import UserIcon from '@/components/UserIcon'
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
  headingLevel = 2,
  className,
  ...articleProps
}) {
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
        'flex min-w-0 flex-col rounded-2xl border border-ui-border bg-white p-6 font-inter sm:p-8',
        className,
      )}
    >
      <Heading
        id={titleId}
        className='text-2xl leading-8 font-medium text-foreground [overflow-wrap:anywhere]'
      >
        {href ? (
          <Link
            href={href}
            className='rounded-sm hover:underline focus-visible:underline'
          >
            {title}
          </Link>
        ) : (
          title
        )}
      </Heading>
      {description && (
        <p className='mt-2 text-base leading-6 text-muted [overflow-wrap:anywhere]'>
          {description}
        </p>
      )}
      <div className='mt-12'>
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
      </div>
      <div className='mt-12'>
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
                <UserIcon
                  name={person.name}
                  initials={person.initials}
                  variant={person.id === ownerId ? 'secondary' : 'neutral'}
                  size='extra-small'
                />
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
