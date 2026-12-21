import { cn } from '@/lib/utils'
import { PixelBoltIcon, PixelFlameIcon } from './pixel-icons'

export { PixelBoltIcon, PixelFlameIcon }

interface BrandMarkProps {
  className?: string
  showLabel?: boolean
  label?: string
  iconClassName?: string
  labelClassName?: string
}

export function BrandMark({
  className,
  showLabel = true,
  label = 'Gram',
  iconClassName,
  labelClassName
}: BrandMarkProps) {
  return (
    <span className={cn('group/brand inline-flex items-center gap-2', className)}>
      <span className="relative inline-flex items-center justify-center">
        <PixelBoltIcon
          className={cn(
            'transition-all duration-200 group-hover/brand:-translate-y-0.5 group-hover/brand:scale-110 group-hover/brand:drop-shadow-[0_0_8px_rgba(132,232,59,0.55)]',
            iconClassName
          )}
        />
        <svg
          width={8}
          height={8}
          viewBox="0 0 5 5"
          aria-hidden="true"
          style={{ shapeRendering: 'crispEdges' }}
          className="pointer-events-none absolute -right-1.5 -top-1 scale-50 opacity-0 transition-all duration-200 group-hover/brand:scale-100 group-hover/brand:opacity-100">
          <rect x="2" y="0" width="1" height="5" fill="#84E83B" />
          <rect x="0" y="2" width="5" height="1" fill="#FFB000" />
          <rect x="2" y="2" width="1" height="1" fill="#FFFFFF" />
        </svg>
      </span>
      {showLabel && (
        <span
          className={cn(
            'text-sm font-semibold tracking-tight text-foreground transition-colors duration-200 group-hover/brand:text-emerald-600 dark:group-hover/brand:text-[#84E83B] sm:text-base',
            labelClassName
          )}>
          {label}
        </span>
      )}
    </span>
  )
}
