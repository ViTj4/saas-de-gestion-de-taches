import Tag from '@/components/Tag'
import { TASK_STATUS_OPTIONS } from '@/lib/modal-validation'

export default function TaskStatusField({ value, onChange, name, error }) {
  return (
    <fieldset className='min-w-0'>
      <legend className='mb-2 text-sm leading-5'>Statut :</legend>
      <div className='flex min-w-0 flex-wrap gap-x-2 gap-y-1'>
        {TASK_STATUS_OPTIONS.map((status) => (
          <label
            key={status.id}
            className='inline-flex min-h-11 cursor-pointer items-center rounded-full'
          >
            <input
              type='radio'
              name={name}
              value={status.id}
              checked={value === status.id}
              onChange={() => onChange(status.id)}
              required
              className='peer sr-only'
            />
            <Tag
              color={status.color}
              className='peer-checked:ring-2 peer-checked:ring-foreground peer-checked:ring-offset-2 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-link'
            >
              {status.label}
            </Tag>
          </label>
        ))}
      </div>
      {error && (
        <p className='mt-2 text-sm leading-5 text-error' role='alert'>
          {error}
        </p>
      )}
    </fieldset>
  )
}
