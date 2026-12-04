'use client'

import { useId, useRef, useState } from 'react'
import Button from '@/components/Button'
import { useToast } from '@/components/ToastProvider'
import UserIcon from '@/components/UserIcon'
import { MAX_COMMENT_LENGTH } from '@/lib/comment-validation'
import { cn as combineClassNames } from '@/lib/utils'

/** The parent persists the comment and updates the displayed collection. */
export default function CommentForm({
  currentUser,
  onSubmit,
  disabled = false,
  label = 'Ajouter un commentaire',
  placeholder = 'Ajouter un commentaire…',
  maxLength = MAX_COMMENT_LENGTH,
  initialValue = '',
  submitLabel = 'Envoyer',
  successMessage = 'Commentaire envoyé.',
  shouldNotify = true,
  onSubmitted,
  className,
}) {
  const { notify } = useToast()
  const fieldId = useId()
  const [draft, setDraft] = useState(initialValue)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const submissionLock = useRef(false)
  const fieldRef = useRef(null)
  const canSubmit = typeof onSubmit === 'function'
  const isUnavailable = disabled || !canSubmit
  const statusId = `${fieldId}-status`
  const errorId = `${fieldId}-error`

  async function handleSubmit(event) {
    event.preventDefault()
    const content = draft.trim()
    if (!content || isUnavailable || submissionLock.current) return
    submissionLock.current = true
    setIsSubmitting(true)
    setError('')
    setNotice('')
    try {
      await onSubmit(content)
      setDraft('')
      setNotice(successMessage)
      if (shouldNotify) notify({ type: 'success', message: successMessage })
      onSubmitted?.()
    } catch (failure) {
      // Preserve the draft and avoid exposing technical details from the API.
      const message =
        typeof failure?.status === 'number' &&
        typeof failure.message === 'string'
          ? failure.message
          : 'Le commentaire n’a pas pu être envoyé. Réessayez.'
      setError(message)
      if (shouldNotify) notify({ type: 'error', message })
    } finally {
      submissionLock.current = false
      setIsSubmitting(false)
      requestAnimationFrame(() => fieldRef.current?.focus())
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={combineClassNames('min-w-0 font-inter', className)}
      aria-label={label}
    >
      <div className='flex min-w-0 items-start gap-3 sm:gap-4'>
        <UserIcon
          name={currentUser?.name}
          initials={currentUser?.initials}
          size='extra-small'
          className='ring-2 ring-white'
        />
        <div className='min-w-0 flex-1'>
          <label htmlFor={fieldId} className='sr-only'>
            {label}
          </label>
          <textarea
            ref={fieldRef}
            id={fieldId}
            name='comment'
            required
            rows={3}
            maxLength={maxLength}
            placeholder={placeholder}
            value={draft}
            disabled={disabled || isSubmitting}
            readOnly={!canSubmit}
            aria-invalid={error ? true : undefined}
            aria-describedby={[statusId, error ? errorId : undefined]
              .filter(Boolean)
              .join(' ')}
            onChange={(event) => {
              setDraft(event.target.value)
              setError('')
              setNotice('')
            }}
            className='block min-h-24 w-full min-w-0 resize-y rounded-xl border border-input-border bg-background px-4 py-4 text-sm leading-6 text-foreground placeholder:text-foreground focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-70'
          />
          {error && (
            <p
              id={errorId}
              className='mt-2 text-sm leading-5 text-error [overflow-wrap:anywhere]'
            >
              {error}
            </p>
          )}
          <p
            id={statusId}
            role={isSubmitting ? 'status' : undefined}
            aria-atomic={true}
            className={combineClassNames(
              'text-sm leading-5 text-foreground [overflow-wrap:anywhere]',
              (isUnavailable || notice || isSubmitting) && 'mt-2',
            )}
          >
            {!canSubmit
              ? 'L’envoi de commentaires n’est pas encore disponible.'
              : notice}
            {isSubmitting && 'Envoi du commentaire…'}
          </p>
        </div>
      </div>
      <div className='mt-4 flex justify-end'>
        <Button
          type='submit'
          size='compact'
          disabled={isUnavailable || !draft.trim() || isSubmitting}
          className='w-36'
        >
          {isSubmitting ? 'Enregistrement…' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
