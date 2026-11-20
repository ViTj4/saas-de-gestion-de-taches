export const REGISTRATION_PASSWORD_PATTERN =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
export const REGISTRATION_PASSWORD_HELP =
  'Au moins 8 caractères : une majuscule, une minuscule, un chiffre et un caractère parmi @$!%*?&. Utilisez uniquement des lettres non accentuées, des chiffres et ces caractères spéciaux.'

/** Mirrors the backend registration policy without restricting existing login passwords. */
export function validateAuthCredentials(credentials, mode = 'login') {
  const errors = {}
  const email =
    typeof credentials?.email === 'string' ? credentials.email.trim() : ''
  const password =
    typeof credentials?.password === 'string' ? credentials.password : ''
  if (!email) errors.email = 'Renseignez votre adresse email.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email =
      'Renseignez une adresse email valide, par exemple nom@exemple.fr.'
  if (!password) errors.password = 'Renseignez votre mot de passe.'
  else if (mode === 'register' && !REGISTRATION_PASSWORD_PATTERN.test(password))
    errors.password = REGISTRATION_PASSWORD_HELP
  return errors
}
