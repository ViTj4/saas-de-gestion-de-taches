'use client'

import { useRef, useState } from 'react'
import Button from '@/components/Button'
import FormField from '@/components/FormField'
import { useToast } from '@/components/ToastProvider'
import {
  REGISTRATION_PASSWORD_HELP,
  validateAuthCredentials,
} from '@/lib/auth-validation'
import { ROUTES } from '@/lib/constants'

export default function AuthForm({ mode }) {
  const isSignUp = mode === 'register'
  const { notify, notifyOnNextPage } = useToast()
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState('')
  const [submissionError, setSubmissionError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submissionLock = useRef(false)
  const formId = isSignUp ? 'register' : 'login'
  const submissionErrorId = `${formId}-submission-error`

  async function handleSubmit(event) {
    event.preventDefault()
    if (submissionLock.current) return
    const form = event.currentTarget
    const fields = [
      form.elements.namedItem('email'),
      form.elements.namedItem('password'),
    ]
    const credentials = { email: fields[0].value, password: fields[1].value }
    const nextErrors = validateAuthCredentials(
      credentials,
      isSignUp ? 'register' : 'login',
    )
    if (fields[0].validity.typeMismatch)
      nextErrors.email =
        'Renseignez une adresse email valide, par exemple nom@exemple.fr.'
    setErrors(nextErrors)
    setNotice('')
    setSubmissionError('')

    const firstInvalidField = fields.find((field) => nextErrors[field.name])
    if (firstInvalidField) {
      notify({ type: 'error', message: 'Vérifiez les champs du formulaire.' })
      // Wait for React to attach the error descriptions before moving focus.
      requestAnimationFrame(() => firstInvalidField.focus())
      return
    }

    submissionLock.current = true
    setIsSubmitting(true)
    try {
      const response = await fetch(
        `/api/auth/${isSignUp ? 'register' : 'login'}`,
        {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(credentials),
        },
      )
      const result = await response.json()
      if (!response.ok || result.success !== true) {
        const fieldErrors = {}
        for (const name of ['email', 'password']) {
          if (typeof result.errors?.[name] === 'string')
            fieldErrors[name] = result.errors[name]
        }
        setErrors(fieldErrors)
        const message =
          typeof result.message === 'string'
            ? result.message
            : 'La demande a échoué. Réessayez.'
        setSubmissionError(message)
        notify({ type: 'error', message })
        submissionLock.current = false
        setIsSubmitting(false)
        const invalidField = fields.find((field) => fieldErrors[field.name])
        if (invalidField) requestAnimationFrame(() => invalidField.focus())
        return
      }
      form.reset()
      notifyOnNextPage({
        type: 'success',
        message: isSignUp ? 'Votre compte a été créé.' : 'Connexion réussie.',
      })
      // Reload after cookie creation so no anonymous router cache is reused.
      window.location.replace(ROUTES.dashboard)
    } catch {
      const message =
        'Le service d’authentification est momentanément indisponible. Réessayez.'
      setSubmissionError(message)
      notify({ type: 'error', message })
      submissionLock.current = false
      setIsSubmitting(false)
    }
  }

  function handleChange(event) {
    const field = event.target
    if (notice) setNotice('')
    if (submissionError) setSubmissionError('')
    const form = event.currentTarget
    const currentErrors = validateAuthCredentials(
      {
        email: form.elements.namedItem('email').value,
        password: form.elements.namedItem('password').value,
      },
      isSignUp ? 'register' : 'login',
    )
    if (
      errors[field.name] &&
      field.validity.valid &&
      !currentErrors[field.name]
    ) {
      setErrors((previous) => ({ ...previous, [field.name]: '' }))
    }
  }

  function handleForgotPassword() {
    const message =
      'La réinitialisation du mot de passe n’est pas encore disponible.'
    setNotice(message)
    notify({ type: 'info', message })
  }

  return (
    <form
      noValidate
      method='post'
      onSubmit={handleSubmit}
      onChange={handleChange}
      aria-labelledby='auth-title'
      aria-busy={isSubmitting}
      aria-describedby={submissionError ? submissionErrorId : undefined}
    >
      <p className='sr-only'>Tous les champs sont obligatoires.</p>

      <fieldset disabled={isSubmitting}>
        <div className='flex flex-col gap-7'>
          <FormField
            id={`${formId}-email`}
            name='email'
            type='email'
            label='Email'
            autoComplete='email'
            autoCapitalize='none'
            spellCheck={false}
            required
            error={errors.email}
          />
          <FormField
            id={`${formId}-password`}
            name='password'
            type='password'
            label='Mot de passe'
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
            required
            error={errors.password}
            description={isSignUp ? REGISTRATION_PASSWORD_HELP : undefined}
          />
        </div>

        <div className='mt-7 flex justify-center'>
          <Button
            type='submit'
            disabled={isSubmitting}
            className='w-full max-w-[15.5rem]'
          >
            {isSubmitting && 'En cours…'}
            {!isSubmitting && (isSignUp ? 'S’inscrire' : 'Se connecter')}
          </Button>
        </div>

        {!isSignUp && (
          <div className='mt-2 flex justify-center'>
            <Button variant='link' onClick={handleForgotPassword}>
              Mot de passe oublié ?
            </Button>
          </div>
        )}
      </fieldset>
      {submissionError && (
        <p
          id={submissionErrorId}
          className='mt-4 text-sm leading-6 text-error [overflow-wrap:anywhere]'
        >
          {submissionError}
        </p>
      )}
      <p
        role={isSubmitting ? 'status' : undefined}
        aria-atomic='true'
        className={notice ? 'mt-4 text-center text-sm leading-6' : undefined}
      >
        {isSubmitting ? 'Traitement de votre demande…' : notice}
      </p>
    </form>
  )
}
