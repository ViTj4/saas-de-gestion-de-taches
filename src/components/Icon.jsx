import { cn as combineClassNames } from '@/lib/utils'

const ASSET_CLASS_NAMES = Object.freeze({
  search:
    '[-webkit-mask:url(/svg/search.svg)_center/contain_no-repeat] [mask:url(/svg/search.svg)_center/contain_no-repeat]',
  folder:
    '[-webkit-mask:url(/svg/folderIcon.svg)_center/contain_no-repeat] [mask:url(/svg/folderIcon.svg)_center/contain_no-repeat]',
  calendar:
    '[-webkit-mask:url(/svg/calendarIcon.svg)_center/contain_no-repeat] [mask:url(/svg/calendarIcon.svg)_center/contain_no-repeat]',
})
const ICON_PATHS = Object.freeze({
  comment: [
    'M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 3V6a2 2 0 0 1 1-2Z',
    'M8 8h9M8 12h6',
  ],
  team: [
    'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2',
    'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
    'M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  ],
  edit: ['m16 3 5 5-13 13H3v-5L16 3Z', 'm13 6 5 5'],
  delete: ['M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7'],
  chevron: ['m6 9 6 6 6-6'],
})

/** Decorative icons inherit their color; the adjacent text names the content. */
export default function Icon({ name, className }) {
  const assetClassName = Object.prototype.hasOwnProperty.call(
    ASSET_CLASS_NAMES,
    name,
  )
    ? ASSET_CLASS_NAMES[name]
    : undefined
  if (assetClassName) {
    return (
      <span
        aria-hidden={true}
        className={combineClassNames(
          'inline-block size-4 shrink-0 bg-current',
          assetClassName,
          className,
        )}
      />
    )
  }
  const paths = Object.prototype.hasOwnProperty.call(ICON_PATHS, name)
    ? ICON_PATHS[name]
    : undefined
  if (!paths) return null
  return (
    <svg
      aria-hidden={true}
      focusable='false'
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth={1.5}
      strokeLinecap='round'
      strokeLinejoin='round'
      className={combineClassNames('size-4 shrink-0', className)}
    >
      {paths.map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  )
}
