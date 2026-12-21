import { cn } from '@/lib/utils'

interface BrandMarkProps {
  className?: string
  showLabel?: boolean
  label?: string
  iconClassName?: string
  labelClassName?: string
}

export function PixelBoltIcon({
  className,
  width = 14,
  height = 18
}: {
  className?: string
  width?: number
  height?: number
}) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 9 12"
      aria-hidden="true"
      style={{ shapeRendering: 'crispEdges' }}
      className={cn('shrink-0', className)}>
      <rect x="4" y="0" width="4" height="2" fill="#FFB000" />
      <rect x="3" y="2" width="3" height="2" fill="#FFB000" />
      <rect x="2" y="4" width="6" height="2" fill="#84E83B" />
      <rect x="4" y="6" width="3" height="2" fill="#FF7A00" />
      <rect x="3" y="8" width="2" height="2" fill="#FA4B21" />
      <rect x="2" y="10" width="2" height="2" fill="#FA4B21" />
    </svg>
  )
}

export function BrandMark({
  className,
  showLabel = true,
  label = 'Gram',
  iconClassName,
  labelClassName
}: BrandMarkProps) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <PixelBoltIcon className={iconClassName} />
      {showLabel && (
        <span
          className={cn(
            'text-sm font-semibold tracking-tight text-foreground sm:text-base',
            labelClassName
          )}>
          {label}
        </span>
      )}
    </span>
  )
}
