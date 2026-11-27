'use client'

import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Input from '@/components/Input'
import { useApplicationState } from '@/components/ApplicationStateProvider'
import { useToast } from '@/components/ToastProvider'
import { HTTP_STATUS_CODES } from '@/lib/http-status-codes'
import {
  USER_SEARCH_QUERY_KEY,
  searchProjectUsers,
} from '@/lib/queries/projects'

const SEARCH_DELAY_MS = 300

/** Retain selected contact data across searches; form values only contain user IDs. */
export default function useProjectContributors({
  initialPeople = [],
  ownerId,
  shouldExcludeOwner = false,
}) {
  const [search, setSearch] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedPeople, setSelectedPeople] = useState(initialPeople)
  const { expireSession, isSessionEnding } = useApplicationState()
  const { notify } = useToast()
  useEffect(() => {
    const timer = setTimeout(
      () => setSearchTerm(search.trim()),
      SEARCH_DELAY_MS,
    )
    return () => clearTimeout(timer)
  }, [search])
  const query = useQuery({
    queryKey: [...USER_SEARCH_QUERY_KEY, searchTerm],
    queryFn: ({ signal }) => searchProjectUsers(searchTerm, { signal }),
    enabled: searchTerm.length >= 2,
  })
  useEffect(() => {
    if (
      query.error?.status === HTTP_STATUS_CODES.UNAUTHORIZED &&
      !isSessionEnding()
    )
      expireSession().catch(() => window.location.reload())
  }, [query.error, expireSession, isSessionEnding])
  const availablePeople = Array.from(
    new Map(
      [...initialPeople, ...selectedPeople, ...(query.data ?? [])]
        .filter((person) => !shouldExcludeOwner || person.id !== ownerId)
        .map((person) => [person.id, person]),
    ).values(),
  )
  let message =
    'Saisissez au moins deux caractères pour rechercher des collaborateurs.'
  if (query.isFetching) message = 'Recherche en cours…'
  else if (query.isError)
    message = 'La recherche a échoué. Modifiez la recherche ou réessayez.'
  else if (searchTerm.length >= 2)
    message = `${query.data?.filter((person) => !shouldExcludeOwner || person.id !== ownerId).length ?? 0} résultat(s).`
  return {
    collaborators: availablePeople.map((person) => ({
      ...person,
      disabled: !shouldExcludeOwner && person.id === ownerId,
      label: person.name ? `${person.name} — ${person.email}` : person.email,
    })),
    updateSelection: (ids) =>
      setSelectedPeople(
        availablePeople.filter((person) => ids.includes(person.id)),
      ),
    getEmails: (ids) =>
      ids.map((id) => {
        const person = availablePeople.find((candidate) => candidate.id === id)
        if (!person?.email)
          throw new Error(
            'Un collaborateur sélectionné est indisponible. Actualisez le projet.',
          )
        return person.email
      }),
    emptyMessage:
      searchTerm.length >= 2 && !query.isFetching && !query.isError
        ? 'Aucun collaborateur trouvé.'
        : '',
    searchContent: (
      <>
        <Input
          type='search'
          label='Rechercher un collaborateur'
          autoComplete='off'
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder='Nom ou email'
        />
        <p
          role='status'
          aria-atomic={true}
          className='mt-2 text-sm leading-6 text-muted'
        >
          {message}
        </p>
        {query.isError && (
          <button
            type='button'
            onClick={() =>
              query
                .refetch()
                .catch(() =>
                  notify({ type: 'error', message: 'La recherche a échoué.' }),
                )
            }
            className='min-h-11 rounded-sm text-sm text-link underline'
          >
            Réessayer la recherche
          </button>
        )}
      </>
    ),
  }
}
