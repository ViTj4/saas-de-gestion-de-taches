'use client'

import { useId, useState } from 'react'
import useCurrentUser from '@/components/account/use-current-user'
import Button from '@/components/Button'
import Input from '@/components/Input'
import PasswordForm from '@/components/account/PasswordForm'
import useAccountUpdate from '@/components/account/use-account-update'
import {
  validateAccountProfile,
  parseAccountName,
  formatAccountName,
} from '@/lib/account-validation'

export default function Account({ user: initialUser }) {
  const { data: cachedUser } = useCurrentUser()
  const user = cachedUser ?? initialUser
  const [saved, setSaved] = useState({ name: user.name, email: user.email })
  const [values, setValues] = useState(() => ({
    ...parseAccountName(user.name),
    email: user.email,
  }))
  const [touched, setTouched] = useState({})
  const [isPasswordOpen, setIsPasswordOpen] = useState(false)
  const id = useId()
  const action = useAccountUpdate('profile')
  const changes = Object.fromEntries(
    Object.entries({
      name: formatAccountName(values),
      email: values.email,
    }).filter(([key, value]) => value.trim() !== saved[key]),
  )
  const errors = { ...validateAccountProfile(changes), ...action.fieldErrors }
  if (changes.name !== undefined && !values.firstName.trim())
    errors.firstName = 'Renseignez votre prénom.'
  if (changes.name !== undefined && !values.lastName.trim())
    errors.lastName = 'Renseignez votre nom.'
  const canSave =
    Object.keys(changes).length > 0 && Object.keys(errors).length === 0
  function updateValue(name, value) {
    setValues((previous) => ({ ...previous, [name]: value }))
    action.clearErrors()
  }
  async function handleSubmit(event) {
    event.preventDefault()
    setTouched({
      firstName: true,
      lastName: true,
      email: true,
    })
    if (!canSave) return
    const result = await action.submit(changes)
    if (result) {
      const profile = { name: result.user.name, email: result.user.email }
      setSaved(profile)
      setValues((previous) => ({
        firstName: previous.firstName.trim(),
        lastName: previous.lastName.trim(),
        email: profile.email,
      }))
      setTouched({})
    }
  }
  return (
    <main
      id='main-content'
      tabIndex={-1}
      className='mx-auto w-full min-w-0 max-w-7xl px-[min(1rem,4vw)] py-10 font-inter sm:px-6 sm:py-14'
    >
      <section
        aria-labelledby={`${id}-title`}
        className='rounded-xl border border-ui-border bg-white p-[min(1.25rem,4vw)] sm:p-8 lg:p-12'
      >
        <h1 id={`${id}-title`} className='text-xl leading-7 font-medium'>
          Mon compte
        </h1>
        <p className='mt-2 text-sm leading-6 text-muted [overflow-wrap:anywhere]'>
          {saved.name || 'Complétez les informations de votre profil'}
        </p>
        <form
          noValidate
          onBlur={(event) => {
            const name = event.target.name
            if (name) setTouched((previous) => ({ ...previous, [name]: true }))
          }}
          onSubmit={handleSubmit}
          aria-busy={action.isSubmitting}
          className='mt-8'
        >
          <fieldset
            disabled={action.isSubmitting}
            className='flex min-w-0 flex-col gap-6'
          >
            <legend className='sr-only'>Informations personnelles</legend>
            <Input
              id={`${id}-lastName`}
              label='Nom'
              name='lastName'
              autoComplete='family-name'
              value={values.lastName}
              onChange={(event) => updateValue('lastName', event.target.value)}
              error={touched.lastName ? errors.lastName : undefined}
            />
            <Input
              id={`${id}-firstName`}
              label='Prénom'
              name='firstName'
              autoComplete='given-name'
              value={values.firstName}
              onChange={(event) => updateValue('firstName', event.target.value)}
              error={touched.firstName ? errors.firstName : undefined}
            />
            {errors.name && (
              <p className='text-sm leading-5 text-error' role='alert'>
                {errors.name}
              </p>
            )}
            <Input
              id={`${id}-email`}
              label='Email'
              name='email'
              type='email'
              autoComplete='email'
              autoCapitalize='none'
              spellCheck={false}
              required
              value={values.email}
              onChange={(event) => updateValue('email', event.target.value)}
              error={touched.email ? errors.email : action.fieldErrors.email}
            />
            <Input
              id={`${id}-password-preview`}
              label='Mot de passe'
              type='password'
              value=''
              readOnly
              autoComplete='off'
              placeholder='••••••••••'
              description='Pour le modifier, utilisez le formulaire ci-dessous.'
            />
          </fieldset>
          {action.error && (
            <p role='alert' className='mt-4 text-sm leading-6 text-error'>
              {action.error}
            </p>
          )}
          <Button
            type='submit'
            disabled={!canSave || action.isSubmitting}
            className='mt-8 w-full max-sm:px-3 sm:w-auto'
          >
            {action.isSubmitting
              ? 'Enregistrement…'
              : 'Modifier les informations'}
          </Button>
          <p role='status' className='sr-only'>
            {action.isSubmitting ? 'Enregistrement en cours…' : ''}
          </p>
        </form>
        <div className='mt-4'>
          <Button
            variant='link'
            aria-expanded={isPasswordOpen}
            aria-controls={`${id}-password`}
            onClick={() => setIsPasswordOpen((previous) => !previous)}
            className='mt-2'
          >
            {isPasswordOpen
              ? 'Fermer le formulaire de mot de passe'
              : 'Modifier le mot de passe'}
          </Button>
          <div id={`${id}-password`} hidden={!isPasswordOpen}>
            {isPasswordOpen && <PasswordForm />}
          </div>
        </div>
      </section>
    </main>
  )
}
