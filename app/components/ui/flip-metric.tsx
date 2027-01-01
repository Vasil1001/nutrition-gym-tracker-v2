'use client'

import { cn } from '@/lib/utils'

interface FlipMetricProps {
  primary: React.ReactNode
  secondary: React.ReactNode
  flipped: boolean
  align?: 'left' | 'center'
  className?: string
}

/**
 * Restrained vertical slide + opacity crossfade between two tabular readouts
 * (e.g., logged value <-> remaining delta or percentage). Reduced-motion safe.
 */
export function FlipMetric({
  primary,
  secondary,
  flipped,
  align = 'left',
  className
}: FlipMetricProps) {
  return (
    <span
      className={cn(
        'relative inline-grid h-[1.32em] overflow-hidden align-middle tabular-nums leading-[1.32]',
        align === 'center' && 'justify-items-center text-center',
        className
      )}>
      <span
        className={cn(
          'col-start-1 row-start-1 transition-all duration-200 ease-out motion-reduce:transition-none',
          flipped ? 'translate-y-[-1.32em] opacity-0' : 'translate-y-0 opacity-100'
        )}>
        {primary}
      </span>
      <span
        aria-hidden={!flipped}
        className={cn(
          'col-start-1 row-start-1 transition-all duration-200 ease-out motion-reduce:transition-none',
          flipped ? 'translate-y-0 opacity-100' : 'translate-y-[1.32em] opacity-0'
        )}>
        {secondary}
      </span>
    </span>
  )
}
