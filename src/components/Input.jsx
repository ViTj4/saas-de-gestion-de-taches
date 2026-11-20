'use client'

import { useId } from 'react'
import { cn as combineClassNames } from '@/lib/utils'

/** Native controls preserve platform date pickers and keyboard selection. */
export default function Input({
  id,
  label,
  type = 'text',
  options = [],
  multiple = false,
  placeholder,
  error,
  description,
  required = false,
  disabled = false,
  className,
  inputClassName,
  'aria-describedby': describedBy,
  ...inputProps
}) {
  const generatedId = useId()
  const controlId = id ?? `input-${generatedId}`
  const descriptionId = description ? `${controlId}-description` : undefined
  const errorId = error ? `${controlId}-error` : undefined
  const relatedIds = [describedBy, descriptionId, errorId]
    .filter(Boolean)
    .join(' ')
  const isSelect = type === 'select'
  const isMultipleSelect = isSelect && multiple
  const isDate = type === 'date'
  const defaultSelectValue =
    inputProps.defaultValue ?? (placeholder && !multiple ? '' : undefined)

  if (!label && !inputProps['aria-label'] && !inputProps['aria-labelledby']) {
    throw new Error('Input requires a label, aria-label or aria-labelledby.')
  }

  const controlClassName = combineClassNames(
    'min-h-[3.375rem] w-full min-w-0 rounded-sm border bg-white px-4 py-3 font-inter text-base leading-6 font-normal text-foreground placeholder:text-muted focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:bg-ui-border disabled:text-muted',
    error ? 'border-error' : 'border-input-border',
    isSelect &&
      !multiple &&
      `appearance-none pr-12 [&:has(option[value='']:checked)]:text-muted`,
    isDate &&
      '[&::-webkit-calendar-picker-indicator]:m-0 [&::-webkit-calendar-picker-indicator]:size-5 [&::-webkit-calendar-picker-indicator]:opacity-0',
    inputClassName,
  )
  const accessibleProps = {
    id: controlId,
    required,
    disabled,
    'aria-invalid': error ? true : inputProps['aria-invalid'],
    'aria-describedby': relatedIds || undefined,
    className: controlClassName,
  }

  return (
    <div
      className={combineClassNames(
        'flex min-w-0 flex-col gap-2 font-inter',
        className,
      )}
    >
      {label && (
        <label htmlFor={controlId} className='text-sm leading-5 font-normal'>
          {label}
          {required && (
            <>
              <span aria-hidden={true}> *</span>
              <span className='sr-only'> (obligatoire)</span>
            </>
          )}
        </label>
      )}
      <div className='relative min-w-0'>
        {isSelect ? (
          <select
            {...inputProps}
            {...accessibleProps}
            defaultValue={
              inputProps.value === undefined ? defaultSelectValue : undefined
            }
            multiple={multiple}
          >
            {placeholder && !multiple && (
              <option value='' disabled={required}>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </option>
            ))}
          </select>
        ) : (
          <input
            {...inputProps}
            {...accessibleProps}
            type={type}
            multiple={multiple}
            placeholder={placeholder}
          />
        )}
        {isDate && (
          // Other browsers keep their native indicator; supported browsers use the SVG.
          <span
            aria-hidden={true}
            className='pointer-events-none absolute top-1/2 right-4 hidden size-5 -translate-y-1/2 bg-muted supports-[selector(input::-webkit-calendar-picker-indicator)]:block [-webkit-mask:url(/svg/calendarIcon.svg)_center/contain_no-repeat] [mask:url(/svg/calendarIcon.svg)_center/contain_no-repeat]'
          />
        )}
        {isSelect && !isMultipleSelect && (
          <svg
            aria-hidden={true}
            viewBox='0 0 24 24'
            fill='none'
            className='pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-foreground'
          >
            <path
              d='m6 9 6 6 6-6'
              stroke='currentColor'
              strokeWidth={1.5}
              strokeLinecap='round'
              strokeLinejoin='round'
            />
          </svg>
        )}
      </div>
      {description && (
        <p id={descriptionId} className='text-sm leading-5 text-foreground'>
          {description}
        </p>
      )}
      {error && (
        <p id={errorId} className='text-sm leading-5 text-error'>
          {error}
        </p>
      )}
    </div>
  )
}
