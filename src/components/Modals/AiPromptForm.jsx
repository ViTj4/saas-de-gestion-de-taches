'use client'

import { useId, useState } from 'react'
import AIButton from '@/components/AIButton'

export default function AiPromptForm({
  onSubmit,
  canGenerate,
  isSubmitting = false,
  disabled = false,
  error,
  onChange,
}) {
  const [prompt, setPrompt] = useState('')
  const fieldId = useId()
  const isUnavailable = !canGenerate || disabled || isSubmitting

  async function handleSubmit(event) {
    event.preventDefault()
    if (!prompt.trim() || isUnavailable) return
    const isSuccessful = await onSubmit(prompt.trim())
    if (isSuccessful) setPrompt('')
  }

  return (
    <form onSubmit={handleSubmit} aria-busy={isSubmitting}>
      <div className='flex min-w-0 items-center gap-3 rounded-[2rem] bg-background py-2 pr-2 pl-5'>
        <label htmlFor={fieldId} className='sr-only'>
          Décrivez les tâches que vous souhaitez ajouter
        </label>
        <textarea
          id={fieldId}
          name='prompt'
          rows={1}
          required
          value={prompt}
          onChange={(event) => {
            setPrompt(event.target.value)
            onChange?.()
          }}
          disabled={isUnavailable}
          aria-describedby={
            error
              ? `${fieldId}-error`
              : !canGenerate
                ? `${fieldId}-unavailable`
                : undefined
          }
          aria-invalid={error ? true : undefined}
          placeholder='Décrivez les tâches à ajouter…'
          className='max-h-32 min-h-16 sm:min-h-11 w-full min-w-0 resize-y rounded-lg bg-transparent py-2 text-sm leading-6 text-foreground placeholder:text-muted disabled:cursor-not-allowed'
        />
        <AIButton
          type='submit'
          size='compact'
          aria-label={
            isSubmitting
              ? 'Génération en cours'
              : 'Générer des propositions de tâches'
          }
          disabled={isUnavailable || !prompt.trim()}
        />
      </div>
      {error && (
        <p
          id={`${fieldId}-error`}
          role='alert'
          className='mt-3 text-sm leading-6 text-error'
        >
          {error}
        </p>
      )}
      {!canGenerate && (
        <p
          id={`${fieldId}-unavailable`}
          className='mt-3 text-sm leading-6 text-muted'
        >
          La génération IA n’est pas encore disponible.
        </p>
      )}
      <p
        role='status'
        aria-atomic={true}
        className={
          isSubmitting ? 'mt-3 text-sm leading-6 text-muted' : 'sr-only'
        }
      >
        {isSubmitting ? 'Génération des propositions en cours…' : ''}
      </p>
    </form>
  )
}
