'use client'

import { useId, useRef, useState } from 'react'
import Button from '@/components/Button'
import { ROUTES } from '@/lib/constants'

export default function LogoutButton() {
  const errorId = useId()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const submissionLock = useRef(false)

  async function handleLogout() {
    if (submissionLock.current) return
    submissionLock.current = true
    setIsSubmitting(true)
    setError('')
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      })
      if (!response.ok) throw new Error('Logout failed')
      // A full navigation also discards authenticated entries in the client router cache.
      window.location.replace(ROUTES.signIn)
    } catch {
      const message = 'La déconnexion a échoué. Réessayez.'
      setError(message)

      submissionLock.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <div className='min-w-0'>
      <Button variant='link' onClick={handleLogout} disabled={isSubmitting}>
        {isSubmitting ? 'Déconnexion…' : 'Se déconnecter'}
      </Button>
      {error && (
        <p
          id={errorId}
          role='alert'
          className='text-sm leading-5 text-error [overflow-wrap:anywhere]'
        >
          {error}
        </p>
      )}
    </div>
  )
}
