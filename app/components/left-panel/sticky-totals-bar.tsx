'use client'

import { useEffect, useRef, useState } from 'react'
import { useAuth } from '@/app/context/AuthContext'
import { useUserTargets } from '@/hooks/useUserTargets'
import { Button } from '@/components/ui/button'
import { MacroKey, MacroTooltip } from '@/app/components/macro-tooltip'
import { cn } from '@/lib/utils'

interface StickyTotalsBarProps {
  totals: {
    calories: number
    protein: number
    carbs: number
  }
  foodCounts: Record<string, number>
  onClear: () => void
  onSaveDay: () => void
  isSaving?: boolean
}

const MACRO_COLORS = {
  calories: '#FF9800',
  protein: '#2196F3',
  carbs: '#4CAF50'
} as const

function getInlineStatusMeta(key: MacroKey, current: number, target: number) {
  const remaining = Math.round(target - current)
  if (key === 'calories') {
    if (target > 0 && current > target) {
      return {
        text: `+${Math.round(current - target).toLocaleString()} over`,
        badgeClass: 'text-[#FF9800]',
        valueClass: 'text-[#FF9800]',
        barColor: MACRO_COLORS.calories
      }
    }
    if (target > 0 && remaining === 0) {
      return {
        text: 'Goal hit',
        badgeClass: 'text-emerald-500',
        valueClass: 'text-foreground',
        barColor: MACRO_COLORS.calories
      }
    }
    return {
      text: `${Math.max(0, remaining).toLocaleString()} left`,
      badgeClass: 'text-muted-foreground',
      valueClass: 'text-foreground',
      barColor: MACRO_COLORS.calories
    }
  }

  if (key === 'protein') {
    if (target > 0 && current >= target) {
      return {
        text: 'Goal hit',
        badgeClass: 'text-[#2196F3]',
        valueClass: 'text-[#2196F3]',
        barColor: MACRO_COLORS.protein
      }
    }
    return {
      text: `${Math.max(0, remaining)}g left`,
      badgeClass: 'text-muted-foreground',
      valueClass: 'text-foreground',
      barColor: MACRO_COLORS.protein
    }
  }

  if (target > 0 && current >= target) {
    return {
      text: 'Goal hit',
      badgeClass: 'text-[#4CAF50]',
      valueClass: 'text-[#4CAF50]',
      barColor: MACRO_COLORS.carbs
    }
  }
  return {
    text: `${Math.max(0, remaining)}g left`,
    badgeClass: 'text-muted-foreground',
    valueClass: 'text-foreground',
    barColor: MACRO_COLORS.carbs
  }
}

export default function StickyTotalsBar({
  totals,
  foodCounts,
  onClear,
  onSaveDay,
  isSaving = false
}: StickyTotalsBarProps) {
  const { session } = useAuth()
  const { targets } = useUserTargets(session)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const [isStuck, setIsStuck] = useState(false)

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsStuck(!entry.isIntersecting)
      },
      { threshold: 0, rootMargin: '-10px 0px 0px 0px' }
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [])

  const hasSelection = Object.values(foodCounts).some((count) => count > 0)

  const caloriesRemaining = Math.round(targets.calories.target - totals.calories)
  const proteinRemaining = Math.round(targets.protein.target - totals.protein)
  const mobileStatus =
    proteinRemaining <= 0 && caloriesRemaining < -100
      ? {
          text: `Protein hit · +${Math.abs(caloriesRemaining).toLocaleString()} cal over`,
          tone: 'over' as const
        }
      : proteinRemaining <= 0 && caloriesRemaining <= 100
        ? { text: 'Targets hit', tone: 'hit' as const }
        : proteinRemaining <= 0
          ? {
              text: `Protein hit · ${caloriesRemaining.toLocaleString()} cal left`,
              tone: 'hit' as const
            }
          : caloriesRemaining <= 0
            ? {
                text: `${proteinRemaining}g protein left · ${
                  caloriesRemaining < 0
                    ? `+${Math.abs(caloriesRemaining).toLocaleString()} cal over`
                    : '0 cal left'
                }`,
                tone: 'over' as const
              }
            : {
                text: `${proteinRemaining}g protein · ${caloriesRemaining.toLocaleString()} cal left`,
                tone: 'muted' as const
              }

  const meters: {
    key: MacroKey
    label: string
    current: number
    compactValue: string
    target: number
    unit: 'cal' | 'g'
    color: string
  }[] = [
    {
      key: 'calories',
      label: 'Calories',
      current: Math.round(totals.calories),
      compactValue: `${Math.round(totals.calories)} kcal`,
      target: targets.calories.target,
      unit: 'cal',
      color: MACRO_COLORS.calories
    },
    {
      key: 'protein',
      label: 'Protein',
      current: Number(totals.protein.toFixed(1)),
      compactValue: `${Math.round(totals.protein)}g protein`,
      target: targets.protein.target,
      unit: 'g',
      color: MACRO_COLORS.protein
    },
    {
      key: 'carbs',
      label: 'Carbs',
      current: Math.round(totals.carbs),
      compactValue: `${Math.round(totals.carbs)}g carbs`,
      target: targets.carbs.target,
      unit: 'g',
      color: MACRO_COLORS.carbs
    }
  ]

  return (
    <>
      <div ref={sentinelRef} className="h-px w-full" aria-hidden="true" />
      <div
        className={cn(
          'sticky top-2.5 z-30 mb-6 transition-[margin,background-color,border-color,box-shadow,border-radius] duration-300 ease-out',
          isStuck
            ? 'mx-2 rounded-2xl border border-black/10 bg-white/75 shadow-[0_12px_36px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.55)] backdrop-blur-xl backdrop-saturate-150 dark:border-white/[0.16] dark:bg-[#2e3039]/65 dark:shadow-[0_16px_44px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.18)] sm:mx-4'
            : 'mx-0 rounded-xl border border-transparent bg-[#f4f4f5] shadow-none dark:bg-[#2e3039]'
        )}>
        {/* Compact mobile bar (< sm) */}
        <div className="px-3.5 py-2 sm:hidden">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5 text-[11px] font-semibold tabular-nums text-foreground">
              {meters.map((meter) => {
                const statusMeta = getInlineStatusMeta(meter.key, meter.current, meter.target)
                return (
                  <span
                    key={meter.key}
                    className={cn(
                      'inline-flex items-center gap-1 whitespace-nowrap',
                      statusMeta.valueClass
                    )}>
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: statusMeta.barColor }}
                    />
                    <span className="sr-only">{meter.label}: </span>
                    {meter.compactValue}
                  </span>
                )
              })}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {hasSelection && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={onClear}
                  disabled={isSaving}
                  className="h-7 rounded-md px-2 text-xs font-medium text-muted-foreground hover:bg-black/5 hover:text-foreground dark:hover:bg-[#19191f]">
                  Clear
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                onClick={onSaveDay}
                disabled={!hasSelection || isSaving}
                className="h-7 rounded-md px-2.5 text-xs font-semibold">
                {isSaving ? 'Saving...' : 'Save'}
              </Button>
            </div>
          </div>

          <div className="mt-1.5 grid grid-cols-3 gap-2">
            {meters.map((meter) => {
              const statusMeta = getInlineStatusMeta(meter.key, meter.current, meter.target)
              const pct = meter.target > 0 ? Math.min(100, (meter.current / meter.target) * 100) : 0
              return (
                <div
                  key={meter.key}
                  className="h-1 w-full overflow-hidden rounded-[2px] bg-black/10 dark:bg-[#19191f]">
                  <div
                    className="h-full rounded-[2px] transition-all duration-300"
                    style={{ width: `${pct.toFixed(1)}%`, backgroundColor: statusMeta.barColor }}
                  />
                </div>
              )
            })}
          </div>

          <p
            className={cn(
              'mt-1 text-[11px] font-medium tabular-nums',
              mobileStatus.tone === 'hit'
                ? 'text-emerald-600 dark:text-emerald-400'
                : mobileStatus.tone === 'over'
                  ? 'text-[#FF9800]'
                  : 'text-muted-foreground'
            )}>
            {mobileStatus.text}
          </p>
        </div>

        {/* Slim single-row split-screen & desktop bar (>= sm) */}
        <div className="hidden items-center justify-between gap-4 px-4 py-2.5 sm:flex">
          <div className="grid min-w-0 flex-1 grid-cols-3 gap-5 lg:gap-7">
            {meters.map((meter) => {
              const statusMeta = getInlineStatusMeta(meter.key, meter.current, meter.target)
              const pct = meter.target > 0 ? Math.min(100, (meter.current / meter.target) * 100) : 0
              return (
                <div key={meter.key} className="min-w-0 space-y-1.5">
                  <div className="flex flex-col gap-0.5 text-xs tabular-nums xl:flex-row xl:items-center xl:justify-between">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <MacroTooltip macro={meter.key} showIcon>
                        <span className="flex items-center gap-1.5 whitespace-nowrap font-semibold tracking-tight text-foreground">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: statusMeta.barColor }}
                          />
                          {meter.label}
                        </span>
                      </MacroTooltip>
                      <span
                        className={cn(
                          'truncate text-[11px] font-medium leading-none',
                          statusMeta.badgeClass
                        )}>
                        {statusMeta.text}
                      </span>
                    </div>
                    <span className="whitespace-nowrap font-semibold">
                      <span className={statusMeta.valueClass}>
                        {meter.current}
                        {meter.unit === 'g' ? 'g' : ''}
                      </span>{' '}
                      <span className="font-normal text-muted-foreground">
                        / {meter.target}
                        {meter.unit === 'g' ? 'g' : ' cal'}
                      </span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-[2px] bg-black/10 dark:bg-[#19191f]">
                    <div
                      className="h-full rounded-[2px] transition-all duration-300"
                      style={{ width: `${pct.toFixed(1)}%`, backgroundColor: statusMeta.barColor }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          <div className="flex shrink-0 items-center gap-2 border-l border-black/10 pl-3.5 dark:border-white/10">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClear}
              disabled={!hasSelection || isSaving}
              className="h-8 rounded-md border border-black/10 bg-white/80 px-3 text-[13px] font-medium text-foreground transition-colors hover:border-black/25 hover:bg-white dark:border-white/10 dark:bg-[#19191f] dark:hover:border-white/30 dark:hover:bg-[#111116]">
              Clear
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={onSaveDay}
              disabled={!hasSelection || isSaving}
              className="h-8 rounded-md px-3.5 text-[13px] font-semibold">
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}
