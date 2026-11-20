import Image from 'next/image'
import { APP_NAME } from '@/lib/constants'
import { cn as combineClassNames } from '@/lib/utils'

const LOGO_WIDTH = 253
const LOGO_HEIGHT = 33
const LOGO_SOURCES = Object.freeze({
  brand: '/logos/abricotLogo.svg',
  black: '/logos/abricotLogoBlack.svg',
  white: '/logos/abricotLogoWhite.svg',
})

export default function BrandLogo({
  variant = 'brand',
  width = LOGO_WIDTH,
  alt = APP_NAME,
  className,
}) {
  const source = Object.prototype.hasOwnProperty.call(LOGO_SOURCES, variant)
    ? LOGO_SOURCES[variant]
    : LOGO_SOURCES.brand
  const imageWidth = Number.isFinite(width) && width > 0 ? width : LOGO_WIDTH

  return (
    <Image
      src={source}
      alt={alt}
      width={imageWidth}
      height={Math.round((imageWidth * LOGO_HEIGHT) / LOGO_WIDTH)}
      loading='eager'
      className={combineClassNames('h-auto max-w-full', className)}
    />
  )
}
