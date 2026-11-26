'use client'

import { useRef, useState } from 'react'
import { useToast } from '@/components/ToastProvider'
import { HTTP_STATUS_CODES } from '@/lib/http-status-codes'
import { ROUTES } from '@/lib/constants'

export default function useAccountUpdate(kind) {
  const lockRef = useRef(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const { notify, notifyOnNextPage } = useToast()

  async function submit(values) {
    if (lockRef.current) return null
    lockRef.current = true
    setIsSubmitting(true)
    setError('')
    setFieldErrors({})
    try {
      const response = await fetch(`/api/account/${kind}`, {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      const result = await response.json()
      if (response.status === HTTP_STATUS_CODES.UNAUTHORIZED) {
        notifyOnNextPage({
          type: 'info',
          message: 'Votre session a expiré. Reconnectez-vous.',
        })
        window.location.replace(ROUTES.signIn)
        return null
      }
      if (!response.ok || result.success !== true) {
        const message =
          typeof result.message === 'string'
            ? result.message
            : 'L’enregistrement a échoué. Réessayez.'
        setError(message)
        setFieldErrors(
          result.errors && typeof result.errors === 'object'
            ? result.errors
            : {},
        )
        notify({ type: 'error', message })
        return null
      }
      notify({
        type: 'success',
        message:
          kind === 'password'
            ? 'Votre mot de passe a été modifié.'
            : 'Vos informations ont été mises à jour.',
      })
      return result
    } catch {
      const message = 'L’enregistrement a échoué. Réessayez.'
      setError(message)
      notify({ type: 'error', message })
      return null
    } finally {
      lockRef.current = false
      setIsSubmitting(false)
    }
  }
  function clearErrors() {
    setError('')
    setFieldErrors({})
  }
  return { submit, isSubmitting, error, fieldErrors, clearErrors }
}
