'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const VIEWPORT_MARGIN = 16
const TOOLTIP_GAP = 8
const CLOSE_DELAY_MS = 100

/** Render props keep the trigger semantic and avoid cloning its event handlers. */
export default function Tooltip({ content, children }) {
  const id = useId()
  const triggerRef = useRef(null)
  const tooltipRef = useRef(null)
  const closeTimer = useRef(null)
  const hasFocus = useRef(false)
  const [isOpen, setIsOpen] = useState(false)
  const [position, setPosition] = useState(null)
  const hasContent = typeof content === 'string' && Boolean(content.trim())

  function open() {
    clearTimeout(closeTimer.current)
    setIsOpen(true)
  }
  function scheduleClose() {
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => {
      if (!hasFocus.current) setIsOpen(false)
    }, CLOSE_DELAY_MS)
  }

  useEffect(() => () => clearTimeout(closeTimer.current), [])
  useEffect(() => {
    if (!isOpen || !hasContent) return undefined
    function dismiss(event) {
      if (event.type === 'keydown' && event.key !== 'Escape') return
      if (
        event.type === 'pointerdown' &&
        (triggerRef.current?.contains(event.target) ||
          tooltipRef.current?.contains(event.target))
      )
        return
      if (event.type === 'keydown') event.stopPropagation()
      setIsOpen(false)
    }
    document.addEventListener('keydown', dismiss)
    document.addEventListener('pointerdown', dismiss)
    return () => {
      document.removeEventListener('keydown', dismiss)
      document.removeEventListener('pointerdown', dismiss)
    }
  }, [isOpen, hasContent])

  useLayoutEffect(() => {
    if (!isOpen || !hasContent) return undefined
    function updatePosition() {
      const trigger = triggerRef.current.getBoundingClientRect()
      const tooltip = tooltipRef.current.getBoundingClientRect()
      const left = Math.max(
        VIEWPORT_MARGIN,
        Math.min(
          trigger.left + (trigger.width - tooltip.width) / 2,
          document.documentElement.clientWidth -
            tooltip.width -
            VIEWPORT_MARGIN,
        ),
      )
      const below = trigger.bottom + TOOLTIP_GAP
      const canFitBelow =
        below + tooltip.height <= window.innerHeight - VIEWPORT_MARGIN
      setPosition({
        left,
        top: canFitBelow
          ? below
          : Math.max(
              VIEWPORT_MARGIN,
              trigger.top - tooltip.height - TOOLTIP_GAP,
            ),
      })
    }
    updatePosition()
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    return () => {
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [isOpen, hasContent, content])

  return (
    <>
      {children({
        ref: triggerRef,
        tabIndex: hasContent ? 0 : undefined,
        'aria-describedby': isOpen && hasContent ? id : undefined,
        onMouseEnter: open,
        onMouseLeave: scheduleClose,
        onFocus: () => {
          hasFocus.current = true
          open()
        },
        onBlur: () => {
          hasFocus.current = false
          scheduleClose()
        },
        onClick: open,
      })}
      {isOpen &&
        hasContent &&
        createPortal(
          <span
            id={id}
            ref={tooltipRef}
            role='tooltip'
            onMouseEnter={() => clearTimeout(closeTimer.current)}
            onMouseLeave={scheduleClose}
            className='fixed z-[100] max-w-[calc(100vw_-_2rem)] rounded-md bg-foreground px-3 py-2 font-inter text-sm leading-5 text-white shadow-md [overflow-wrap:anywhere]'
            style={{ ...position, visibility: position ? 'visible' : 'hidden' }}
          >
            {content}
          </span>,
          document.body,
        )}
    </>
  )
}
