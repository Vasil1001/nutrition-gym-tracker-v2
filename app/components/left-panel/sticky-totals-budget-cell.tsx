'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { PixelTargetIcon } from '@/app/components/pixel-icons'
import type { WeeklyCalorieBalanceResult } from '@/lib/nutrition-analytics'
import { cn } from '@/lib/utils'

interface BudgetKpiCellProps {
  overCalories: boolean
  calDiff: number
  isCompact: boolean
  hasSelection: boolean
  isSaving: boolean
  onClear: () => void
  onSaveDay: () => void
  weeklyBalance: WeeklyCalorieBalanceResult | null
}

export function BudgetKpiCell({
  overCalories,
  calDiff,
  isCompact,
  hasSelection,
  isSaving,
  onClear,
  onSaveDay,
  weeklyBalance
}: BudgetKpiCellProps) {
  const [budgetLens, setBudgetLens] = useState<'today' | 'week'>('today')

  return (
    <div className={cn('flex flex-col justify-between pl-4 sm:pl-5', isCompact ? 'py-2.5' : 'py-4')}>
      <div className="flex items-center justify-between gap-2 font-mono text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <PixelTargetIcon width={11} height={11} />
          <span>04 / BUDGET</span>
        </span>
        {weeklyBalance ? (
          <div
            role="group"
            aria-label="Budget timeframe"
            className="inline-flex items-center rounded border border-black/10 p-0.5 dark:border-white/[0.12]">
            {(['today', 'week'] as const).map((lens) => (
              <button
                key={lens}
                type="button"
                aria-pressed={budgetLens === lens}
                onClick={() => setBudgetLens(lens)}
                className={cn(
                  'rounded-sm px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase leading-none transition-colors',
                  budgetLens === lens
                    ? 'bg-black/10 text-foreground dark:bg-white/15 dark:text-zinc-50'
                    : 'text-muted-foreground hover:text-foreground'
                )}>
                {lens === 'today' ? 'TODAY' : '7D'}
              </button>
            ))}
          </div>
        ) : (
          <span>TODAY</span>
        )}
      </div>
      <div className={cn('flex flex-wrap items-end justify-between gap-2', isCompact ? 'mt-1' : 'mt-2')}>
        {budgetLens === 'week' && weeklyBalance ? (
          <div className="min-w-0 flex-1" title={weeklyBalance.guidance}>
            <div
              className={cn(
                'whitespace-nowrap font-bold leading-none tracking-tight',
                isCompact ? 'text-xl' : 'text-2xl',
                weeklyBalance.status === 'on_track'
                  ? 'text-emerald-600 dark:text-brand-lime'
                  : weeklyBalance.status === 'under'
                    ? 'text-amber-600 dark:text-[#FFB000]'
                    : 'text-orange-500 dark:text-[#FA4B21]'
              )}>
              {weeklyBalance.balance >= 0 ? '+' : ''}
              {weeklyBalance.balance.toLocaleString()} PACE
            </div>
            <div className="mt-1.5 truncate font-mono text-[11px] uppercase text-muted-foreground">
              {weeklyBalance.verdictLabel} · {weeklyBalance.loggedDays}/7D
            </div>
          </div>
        ) : (
          <div className="min-w-0 flex-1">
            <div
              className={cn(
                'whitespace-nowrap font-bold leading-none tracking-tight',
                isCompact ? 'text-xl' : 'text-2xl',
                overCalories
                  ? 'text-orange-500 dark:text-[#FA4B21]'
                  : 'text-emerald-600 dark:text-brand-lime'
              )}>
              {overCalories
                ? `+${calDiff.toLocaleString()} OVER`
                : `${calDiff.toLocaleString()} LEFT`}
            </div>
            <div className="mt-1.5 font-mono text-[11px] text-muted-foreground">
              {overCalories ? 'ABOVE DAILY TARGET' : 'KCAL REMAINING TODAY'}
            </div>
          </div>
        )}
        <div className="flex shrink-0 items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClear}
            disabled={!hasSelection || isSaving}
            className="h-8 px-2.5 font-mono text-[11px] font-medium">
            Clear
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={onSaveDay}
            disabled={!hasSelection || isSaving}
            className="h-8 px-3 font-mono text-[11px] font-semibold">
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </div>
    </div>
  )
}
