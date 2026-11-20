'use client'

import { useEffect } from 'react'
import Button from '@/components/Button'
import { useToast } from '@/components/ToastProvider'

export default function Error({ error, retry }) {
  const { notify, dismiss } = useToast()
  useEffect(() => {
    const id = notify({
      type: 'error',
      message: 'Une erreur est survenue lors du chargement de la page.',
    })
    return () => dismiss(id)
  }, [error, notify, dismiss])

  function handleRetry() {
    notify({ type: 'info', message: 'Nouvelle tentative de chargement…' })
    retry()
  }

  return (
    <main
      id='main-content'
      tabIndex={-1}
      className='flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center'
    >
      <h1 className='text-2xl font-semibold'>Une erreur est survenue</h1>
      <p>Veuillez réessayer de charger cette page.</p>
      <Button onClick={handleRetry}>Réessayer</Button>
    </main>
  )
}
