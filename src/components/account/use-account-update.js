'use client'

import { useRef, useState }                      from 'react'
import { useMutation, useQueryClient }           from '@tanstack/react-query'
import { useApplicationState }                   from '@/components/ApplicationStateProvider'
import { useToast }                              from '@/components/ToastProvider'
import { HTTP_STATUS_CODES }                     from '@/lib/http-status-codes'
import { CURRENT_USER_QUERY_KEY, updateAccount } from '@/lib/queries/account'

export default function useAccountUpdate(kind) {
  const lockRef                            = useRef(false)
  const [error, setError]                  = useState('')
  const [fieldErrors, setFieldErrors]      = useState({})
  const { notify }                         = useToast()
  const queryClient                        = useQueryClient()
  const { expireSession, isSessionEnding } = useApplicationState()
  const mutation                           = useMutation({
    mutationFn: (values) => updateAccount(kind, values),
    retry     : false,
    gcTime    : 0,
  })

  async function submit(values) {
    if (lockRef.current || isSessionEnding()) return null
    lockRef.current = true
    setError('')
    setFieldErrors({})
    try {
      const result = await mutation.mutateAsync(values)
      if (isSessionEnding()) return null
      if (kind === 'profile')
        queryClient.setQueryData(CURRENT_USER_QUERY_KEY, result.user)
      notify({
        type   : 'success',
        message:
          kind === 'password'
            ? 'Votre mot de passe a été modifié.'
            :  'Vos informations ont été mises à jour.',
      })
      return result
    } catch (failure) {
      if (isSessionEnding()) return null
      if (failure.status === HTTP_STATUS_CODES.UNAUTHORIZED) {
        await expireSession()
        return null
      }
      const  message          =
      typeof failure.status === 'number'
          ? failure.message
          :  'L’enregistrement a échoué. Réessayez.'
      setError(message)
      setFieldErrors(failure.fieldErrors ?? {})
      notify({ type: 'error', message })
      return null
    } finally {
        // Remove mutation variables, particularly passwords, as soon as the request settles.
      mutation.reset()
      lockRef.current = false
    }
  }
  function clearErrors() {
    setError('')
    setFieldErrors({})
  }
  return {
    submit,
    isSubmitting: mutation.isPending,
    error,
    fieldErrors,
    clearErrors,
  }
}
