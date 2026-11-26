'use client'

import { useId, useState } from 'react'
import Button from '@/components/Button'
import Input from '@/components/Input'
import useAccountUpdate from '@/components/account/use-account-update'
import { validateAccountPassword } from '@/lib/account-validation'
import { REGISTRATION_PASSWORD_HELP } from '@/lib/auth-validation'

export default function PasswordForm() {
  const [values, setValues] = useState({
    currentPassword: '',
    newPassword: '',
    confirmation: '',
  })
  const [touched, setTouched] = useState({})
  const id = useId()
  const action = useAccountUpdate('password')
  const errors = { ...validateAccountPassword(values), ...action.fieldErrors }
  if (values.confirmation !== values.newPassword)
    errors.confirmation = 'Les mots de passe ne correspondent pas.'
  const isValid = Object.keys(errors).length === 0
  function updateValue(name, value) {
    setValues((previous) => ({ ...previous, [name]: value }))
    action.clearErrors()
  }
  async function handleSubmit(event) {
    event.preventDefault()
    setTouched({
      name: true,
      email: true,
      currentPassword: true,
      newPassword: true,
      confirmation: true,
    })
    if (!isValid) return
    const result = await action.submit({
      currentPassword: values.currentPassword,
      newPassword: values.newPassword,
    })
    if (result) {
      setValues({ currentPassword: '', newPassword: '', confirmation: '' })
      setTouched({})
    }
  }
  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      onBlur={(event) => {
        const name = event.target.name
        if (name) setTouched((previous) => ({ ...previous, [name]: true }))
      }}
      aria-busy={action.isSubmitting}
      className='mt-6'
    >
      <fieldset
        disabled={action.isSubmitting}
        className='flex min-w-0 flex-col gap-6'
      >
        <legend className='sr-only'>Modifier le mot de passe</legend>
        <Input
          id={`${id}-current`}
          name='currentPassword'
          label='Mot de passe actuel'
          type='password'
          autoComplete='current-password'
          required
          value={values.currentPassword}
          onChange={(event) =>
            updateValue('currentPassword', event.target.value)
          }
          error={
            touched.currentPassword
              ? errors.currentPassword
              : action.fieldErrors.currentPassword
          }
        />
        <Input
          id={`${id}-new`}
          name='newPassword'
          label='Nouveau mot de passe'
          type='password'
          autoComplete='new-password'
          required
          description={REGISTRATION_PASSWORD_HELP}
          value={values.newPassword}
          onChange={(event) => updateValue('newPassword', event.target.value)}
          error={touched.newPassword ? errors.newPassword : undefined}
        />
        <Input
          id={`${id}-confirmation`}
          name='confirmation'
          label='Confirmer le nouveau mot de passe'
          type='password'
          autoComplete='new-password'
          required
          value={values.confirmation}
          onChange={(event) => updateValue('confirmation', event.target.value)}
          error={touched.confirmation ? errors.confirmation : undefined}
        />
      </fieldset>
      {action.error && (
        <p role='alert' className='mt-4 text-sm leading-6 text-error'>
          {action.error}
        </p>
      )}
      <Button
        type='submit'
        disabled={!isValid || action.isSubmitting}
        className='mt-6 w-full max-sm:px-3 sm:w-auto'
      >
        {action.isSubmitting
          ? 'Enregistrement…'
          : 'Enregistrer le mot de passe'}
      </Button>
      <p role='status' className='sr-only'>
        {action.isSubmitting ? 'Enregistrement en cours…' : ''}
      </p>
    </form>
  )
}
