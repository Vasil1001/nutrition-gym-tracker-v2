import * as React from 'react'
import { cn } from '@/lib/utils'

export type SkeletonTone = 'default' | 'subtle' | 'surface' | 'inset'

const TONE_CLASSES: Record<SkeletonTone, string> = {
  default: 'bg-skeleton',
  subtle: 'bg-skeleton-subtle',
  surface: 'bg-surface',
  inset: 'bg-surface-inset'
}

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: SkeletonTone
}

export function Skeleton({ className, tone = 'default', ...props }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-pulse rounded', TONE_CLASSES[tone], className)}
      {...props}
    />
  )
}
