export function createRequestError(message, status, fieldErrors = {}) {
  return Object.assign(new Error(message), { status, fieldErrors })
}

export async function requestApi(path, options, errorFieldNames = []) {
  const response = await fetch(path, { credentials: 'same-origin', ...options })
  let result
  try {
    result = await response.json()
  } catch {
    throw createRequestError(
      'Le service a renvoyé une réponse invalide.',
      response.status,
    )
  }
  if (!response.ok || result?.success !== true) {
    const fields = {}
    for (const name of errorFieldNames) {
      if (typeof result?.errors?.[name] === 'string')
        fields[name] = result.errors[name]
    }
    throw createRequestError(
      typeof result?.message === 'string'
        ? result.message
        : 'L’enregistrement a échoué. Réessayez.',
      response.status,
      fields,
    )
  }
  return result
}
