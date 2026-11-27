'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { createPortal } from 'react-dom'
import Toast from '@/components/Toast'
import {
  consumeNavigationToast,
  storeNavigationToast,
} from '@/lib/toast-navigation'

const ToastContext = createContext(null)
const DEFAULT_DURATION_MS = 6000
const TOAST_TITLES = Object.freeze({
  success: 'Succès',
  info: 'Information',
  error: 'Erreur',
})

function subscribeToPageActivity(onChange) {
  document.addEventListener('visibilitychange', onChange)
  window.addEventListener('focus', onChange)
  window.addEventListener('blur', onChange)
  return () => {
    document.removeEventListener('visibilitychange', onChange)
    window.removeEventListener('focus', onChange)
    window.removeEventListener('blur', onChange)
  }
}
function getPageActivity() {
  return document.visibilityState === 'visible' && document.hasFocus()
}
function getServerActivity() {
  return false
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used inside ToastProvider.')
  return context
}

export function useToastDialogRegistration() {
  return useContext(ToastContext)?.registerDialog
}

export default function ToastProvider({ children }) {
  const [dialogs, setDialogs] = useState([])
  const registerDialog = useCallback((dialog) => {
    setDialogs((previous) => [
      ...previous.filter((item) => item !== dialog),
      dialog,
    ])
    return () =>
      setDialogs((previous) => previous.filter((item) => item !== dialog))
  }, [])
  const [notifications, setNotifications] = useState([])
  const [announcement, setAnnouncement] = useState(null)
  const nextId = useRef(0)
  const isPageActive = useSyncExternalStore(
    subscribeToPageActivity,
    getPageActivity,
    getServerActivity,
  )
  const dismiss = useCallback(
    (id) =>
      setNotifications((previous) =>
        previous.filter((notification) => notification.id !== id),
      ),
    [],
  )

  const notify = useCallback(
    ({ type = 'info', title, message, duration } = {}) => {
      if (typeof message !== 'string' || !message.trim())
        throw new Error('A toast requires a non-empty message.')
      const notificationType = Object.prototype.hasOwnProperty.call(
        TOAST_TITLES,
        type,
      )
        ? type
        : 'info'
      nextId.current += 1
      const notification = {
        id: `notification-${nextId.current}`,
        type: notificationType,
        title:
          typeof title === 'string' && title.trim()
            ? title.trim()
            : TOAST_TITLES[notificationType],
        message: message.trim(),
        duration: notificationType === 'error' ? 0 : DEFAULT_DURATION_MS,
        focusTarget: document.activeElement,
      }
      if (
        notificationType !== 'error' &&
        Number.isFinite(duration) &&
        duration >= 0
      )
        notification.duration = duration
      // A repeated action renews one notification rather than stacking duplicates.
      setNotifications((previous) => [
        ...previous.filter(
          (item) =>
            item.type !== notification.type ||
            item.message !== notification.message,
        ),
        notification,
      ])
      setAnnouncement(notification)
      return notification.id
    },
    [],
  )

  const notifyOnNextPage = useCallback(
    (notification) => {
      if (!storeNavigationToast(notification)) notify(notification)
    },
    [notify],
  )

  useEffect(() => {
    // Defer until hydration and cancel the first Strict Mode setup before consuming.
    const timer = setTimeout(() => {
      const notification = consumeNavigationToast()
      if (notification) notify(notification)
    }, 0)
    return () => clearTimeout(timer)
  }, [notify])

  const context = useMemo(
    () => ({ notify, dismiss, notifyOnNextPage, registerDialog }),
    [notify, dismiss, notifyOnNextPage, registerDialog],
  )
  const notificationTarget = dialogs[dialogs.length - 1]
  const notificationContent = (
    <>
      <div role='status' aria-atomic={true} className='sr-only'>
        {announcement && announcement.type !== 'error' && (
          <span key={announcement.id}>
            {announcement.title} : {announcement.message}
          </span>
        )}
      </div>
      <div role='alert' aria-atomic={true} className='sr-only'>
        {announcement?.type === 'error' && (
          <span key={announcement.id}>
            {announcement.title} : {announcement.message}
          </span>
        )}
      </div>
      {notifications.length > 0 && (
        <aside
          aria-label='Notifications'
          className='toast-viewport pointer-events-none fixed z-[100]'
        >
          <ol className='flex min-w-0 flex-col gap-3'>
            {notifications.map((notification) => (
              <Toast
                key={notification.id}
                notification={notification}
                onDismiss={dismiss}
                isPageActive={isPageActive}
              />
            ))}
          </ol>
        </aside>
      )}
    </>
  )
  return (
    <ToastContext.Provider value={context}>
      {children}
      {notificationTarget
        ? createPortal(notificationContent, notificationTarget)
        : notificationContent}
    </ToastContext.Provider>
  )
}
