'use client'

import { Info } from 'lucide-react'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'
import { cn } from '@/lib/utils'

export type MacroKey = 'calories' | 'protein' | 'carbs'

export const MACRO_META: Record<
  MacroKey,
  { label: string; color: string; description: string }
> = {
  calories: {
    label: 'Calories',
    color: '#FF9800',
    description:
      'Total daily energy intake — slight surplus to build muscle, moderate deficit to lose fat, balanced to maintain.'
  },
  protein: {
    label: 'Protein',
    color: '#2196F3',
    description:
      'Builds and repairs muscle tissue and keeps you fuller longer (~1.6–2.0g/kg for active training).'
  },
  carbs: {
    label: 'Carbs',
    color: '#4CAF50',
    description:
      'Primary energy source for workouts and brain function — prioritize higher carbs around training, lower carbs for lighter rest days or cutting.'
  }
}

interface MacroTooltipProps {
  macro: MacroKey
  children: React.ReactNode
  showIcon?: boolean
  className?: string
}

export function MacroTooltip({
  macro,
  children,
  showIcon = false,
  className
}: MacroTooltipProps) {
  const info = MACRO_META[macro]

  return (
    <HoverCard openDelay={160} closeDelay={100}>
      <HoverCardTrigger asChild>
        <span
          tabIndex={0}
          className={cn(
            'inline-flex cursor-help items-center gap-1 rounded-sm focus:outline-none focus-visible:ring-1 focus-visible:ring-ring',
            className
          )}>
          {children}
          {showIcon && (
            <Info
              aria-hidden="true"
              className="h-3 w-3 text-muted-foreground/70 transition-colors hover:text-foreground"
            />
          )}
        </span>
      </HoverCardTrigger>
      <HoverCardContent
        side="top"
        align="center"
        className="w-64 rounded-xl border border-black/10 bg-popover/95 p-3 text-left shadow-lg backdrop-blur-md dark:border-white/10">
        <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-foreground">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: info.color }} />
          {info.label}
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">{info.description}</p>
      </HoverCardContent>
    </HoverCard>
  )
}
