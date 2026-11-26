'use client'

import { useEffect, useRef, useState } from 'react'
import { useToast } from '@/components/ToastProvider'

/** Closing the modal aborts cooperative work and ignores late callback results. */
export default function useModalAction({
  callback,
  onSuccess,
  successMessage,
  errorMessage,
}) {
  const { notify } = useToast()
  const requestRef = useRef(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(
    () => () => {
      requestRef.current?.abort()
    },
    [],
  )

  async function submit(value) {
    if (requestRef.current || typeof callback !== 'function') return false
    const controller = new AbortController()
    requestRef.current = controller
    setIsSubmitting(true)
    setError('')
    try {
      const result = await callback(value, { signal: controller.signal })
      if (controller.signal.aborted) return false
      onSuccess?.(result)
      if (successMessage) notify({ type: 'success', message: successMessage })
      return true
    } catch {
      if (controller.signal.aborted) return false
      setError(errorMessage)
      notify({ type: 'error', message: errorMessage })
      return false
    } finally {
      if (!controller.signal.aborted) setIsSubmitting(false)
      if (requestRef.current === controller) requestRef.current = null
    }
  }

  return { submit, isSubmitting, error, clearError: () => setError('') }
}
