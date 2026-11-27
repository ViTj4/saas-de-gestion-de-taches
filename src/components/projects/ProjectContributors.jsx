import Tag from '@/components/Tag'
import UserIcon from '@/components/UserIcon'

export default function ProjectContributors({ members, ownerId }) {
  return (
    <section
      aria-label='Contributeurs du projet'
      className='my-8 flex min-w-0 flex-wrap items-center justify-between gap-4 rounded-xl bg-surface-subtle px-5 py-4'
    >
      <h2 className='text-sm leading-6 font-medium'>
        Contributeurs{' '}
        <span className='font-normal text-tag-gray-foreground'>
          {members.length} personne{members.length !== 1 ? 's' : ''}
        </span>
      </h2>
      <ul
        aria-label='Membres du projet'
        className='flex min-w-0 flex-wrap gap-3'
      >
        {members.map((person) => (
          <li
            key={person.id}
            className='flex min-w-0 max-w-full flex-wrap items-center gap-2'
          >
            <UserIcon
              name={person.name}
              variant={person.id === ownerId ? 'secondary' : 'neutral'}
              size='extra-small'
            />
            <Tag color={person.id === ownerId ? 'orange' : 'gray'}>
              {person.id === ownerId ? 'Propriétaire' : person.name}
              {person.id === ownerId && (
                <span className='sr-only'> : {person.name}</span>
              )}
            </Tag>
          </li>
        ))}
      </ul>
    </section>
  )
}
