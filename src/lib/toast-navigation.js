'use client'

const NAVIGATION_TOAST_KEY = 'abricot:notification'
const TOAST_TYPES = ['success', 'info', 'error']

function getValidNotification(value) {
  if (
    !value ||
    !TOAST_TYPES.includes(value.type) ||
    typeof value.message !== 'string' ||
    !value.message.trim()
  )
    return null
  return { type: value.type, message: value.message.trim() }
}

/** Only a display message crosses navigation; never credentials or session data. */
export function storeNavigationToast(notification) {
  const value = getValidNotification(notification)
  if (!value) return false
  try {
    sessionStorage.setItem(NAVIGATION_TOAST_KEY, JSON.stringify(value))
    return true
  } catch {
    // A blocked optional storage must not prevent authentication or navigation.
    return false
  }
}

export function consumeNavigationToast() {
  try {
    const value = sessionStorage.getItem(NAVIGATION_TOAST_KEY)
    sessionStorage.removeItem(NAVIGATION_TOAST_KEY)
    return value ? getValidNotification(JSON.parse(value)) : null
  } catch {
    // Invalid or unavailable storage carries no usable notification.
    return null
  }
}
