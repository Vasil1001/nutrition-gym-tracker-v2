'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { WeeklyCalorieBalanceResult } from '@/lib/nutrition-analytics'
import { cn } from '@/lib/utils'

interface WeeklyPaceStripProps {
  weekly: WeeklyCalorieBalanceResult | null
  defaultExpanded?: boolean
}

export function WeeklyPaceStrip({ weekly, defaultExpanded = false }: WeeklyPaceStripProps) {
  const [showGuidance, setShowGuidance] = useState(defaultExpanded)

  if (!weekly) return null

  const badgeTone =
    weekly.status === 'on_track'
      ? 'bg-emerald-500/15 text-emerald-600 dark:text-[#84E83B]'
      : weekly.status === 'under'
        ? 'bg-amber-500/15 text-amber-600 dark:text-[#FFB000]'
        : 'bg-orange-500/15 text-orange-600 dark:text-[#FA4B21]'

  const barTone =
    weekly.status === 'on_track'
      ? 'bg-emerald-500 dark:bg-[#84E83B]'
      : weekly.status === 'under'
        ? 'bg-amber-500 dark:bg-[#FFB000]'
        : 'bg-orange-500 dark:bg-[#FA4B21]'

  const valueTone =
    weekly.status === 'on_track'
      ? 'text-emerald-600 dark:text-[#84E83B]'
      : weekly.status === 'under'
        ? 'text-amber-600 dark:text-[#FFB000]'
        : 'text-orange-600 dark:text-[#FA4B21]'

  return (
    <div className="shrink-0 rounded-lg bg-white px-2.5 py-2 dark:bg-[#19191f]">
      <button
        type="button"
        onClick={() => setShowGuidance((prev) => !prev)}
        aria-expanded={showGuidance}
        className="w-full text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              7D Pace
            </span>
            <span
              className={cn(
                'whitespace-nowrap rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase leading-none',
                badgeTone
              )}>
              {weekly.verdictLabel}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 font-mono text-xs tabular-nums">
            <span className={cn('font-semibold', valueTone)}>
              {weekly.balance >= 0 ? '+' : ''}
              {weekly.balance.toLocaleString()} cal
            </span>
            <span className="text-muted-foreground">· {weekly.loggedDays}/7d</span>
            <ChevronDown
              className={cn(
                'h-3 w-3 text-muted-foreground transition-transform duration-150',
                showGuidance && 'rotate-180 text-foreground'
              )}
            />
          </div>
        </div>
        <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
          <div
            className={cn('h-full rounded-full transition-all duration-300', barTone)}
            style={{ width: `${Math.min(100, weekly.pctOfBudget)}%` }}
          />
        </div>
      </button>

      <div
        aria-hidden={!showGuidance}
        className={cn(
          'grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none',
          showGuidance ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        )}>
        <div className="overflow-hidden">
          <p className="pt-1.5 text-xs leading-relaxed text-muted-foreground">{weekly.guidance}</p>
        </div>
      </div>
    </div>
  )
}
