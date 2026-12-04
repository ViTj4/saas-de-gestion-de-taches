'use client'

import { HTTP_STATUS_CODES } from '@/lib/http-status-codes'
import { useApplicationState } from '@/components/ApplicationStateProvider'

import { useCallback, useEffect, useState } from 'react'
import { useInfiniteQuery } from '@tanstack/react-query'
import Input from '@/components/Input'
import { useToast } from '@/components/ToastProvider'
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
  const handleSessionError = useCallback(
    (error) => {
      if (error?.status !== HTTP_STATUS_CODES.UNAUTHORIZED) return false
      if (!isSessionEnding())
        expireSession().catch(() => window.location.reload())
      return true
    },
    [expireSession, isSessionEnding],
  )
  const { notify } = useToast()
  useEffect(() => {
    const timer = setTimeout(
      () => setSearchTerm(search.trim()),
      SEARCH_DELAY_MS,
    )
    return () => clearTimeout(timer)
  }, [search])
  const query = useInfiniteQuery({
    queryKey: [...USER_SEARCH_QUERY_KEY, searchTerm],
    queryFn: ({ signal, pageParam }) =>
      searchProjectUsers(searchTerm, { signal, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, pages) =>
      lastPage.hasMore ? pages.length + 1 : undefined,
  })
  useEffect(() => {
    handleSessionError(query.error)
  }, [query.error, handleSessionError])
  const matchingPeople = query.data?.pages.flatMap((page) => page.users) ?? []
  const availablePeople = Array.from(
    new Map(
      [...initialPeople, ...selectedPeople, ...matchingPeople]
        .filter((person) => !shouldExcludeOwner || person.id !== ownerId)
        .map((person) => [person.id, person]),
    ).values(),
  )
  const visiblePeople = availablePeople.filter((person) =>
    `${person.name} ${person.email}`
      .toLocaleLowerCase('fr-FR')
      .includes(search.trim().toLocaleLowerCase('fr-FR')),
  )
  let message = `${visiblePeople.length} collaborateur(s) affiché(s).`
  if (query.isFetching || search.trim() !== searchTerm)
    message = 'Chargement des collaborateurs…'
  else if (query.isError)
    message = 'La recherche a échoué. Modifiez la recherche ou réessayez.'
  const canLoadMore = !query.isFetching && search.trim() === searchTerm
  return {
    // Keep selected options valid while a different search is displayed.
    collaborators: availablePeople.map((person) => ({
      ...person,
      disabled: !shouldExcludeOwner && person.id === ownerId,
      hidden: !visiblePeople.some((candidate) => candidate.id === person.id),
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
      !query.isFetching && !query.isError ? 'Aucun collaborateur trouvé.' : '',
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
        {query.hasNextPage && (
          <button
            type='button'
            aria-disabled={!canLoadMore}
            onClick={() => {
              if (!canLoadMore) return
              query.fetchNextPage().catch(() =>
                notify({
                  type: 'error',
                  message: 'Le chargement des collaborateurs a échoué.',
                }),
              )
            }}
            className='min-h-11 rounded-sm text-sm text-link underline aria-disabled:opacity-50'
          >
            {query.isFetchingNextPage
              ? 'Chargement…'
              : 'Afficher plus de collaborateurs'}
          </button>
        )}
      </>
    ),
  }
}
