'use client'

import { useEffect, useRef, useState } from 'react'
import { useAuth } from '@/app/context/AuthContext'
import { useUserTargets } from '@/hooks/useUserTargets'
import { useWeeklyCalorieBalance } from '@/hooks/useWeeklyCalorieBalance'
import { MacroKey } from '@/app/components/macro-tooltip'
import { MACRO_COLORS } from '@/lib/macro-colors'
import type { FoodSummary } from '@/lib/types'
import { cn } from '@/lib/utils'
import {
  ArchitecturalKpiRow,
  PinnedGlassRow,
  StickyMeterItem,
  StickyStatusMeta
} from './sticky-totals-views'
import { StickyTotalsMobileBar } from './sticky-totals-mobile-bar'

interface StickyTotalsBarProps {
  totals: {
    calories: number
    protein: number
    carbs: number
  }
  foodCounts: Record<string, number>
  summaries?: FoodSummary[]
  onClear: () => void
  onSaveDay: () => void
  isSaving?: boolean
}

function getInlineStatusMeta(key: MacroKey, current: number, target: number): StickyStatusMeta {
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
  summaries = [],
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
        setIsStuck(!entry.isIntersecting && entry.boundingClientRect.top < 0)
      },
      { threshold: 0 }
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [])

  const hasSelection = Object.values(foodCounts).some((count) => count > 0)

  const calTarget = targets.calories.target
  const weeklyBalance = useWeeklyCalorieBalance(summaries, calTarget, totals)
  const proTarget = targets.protein.target
  const carbTarget = targets.carbs.target
  const calCurrent = Math.round(totals.calories)
  const proCurrent = Number(totals.protein.toFixed(1))
  const carbCurrent = Math.round(totals.carbs)

  const caloriesRemaining = Math.round(calTarget - calCurrent)
  const proteinRemaining = Math.round(proTarget - proCurrent)
  const overCalories = calTarget > 0 && calCurrent > calTarget
  const calDiff = Math.abs(caloriesRemaining)

  const calRawPct = calTarget > 0 ? Math.round((calCurrent / calTarget) * 100) : 0
  const proRawPct = proTarget > 0 ? Math.round((proCurrent / proTarget) * 100) : 0
  const carbRawPct = carbTarget > 0 ? Math.round((carbCurrent / carbTarget) * 100) : 0
  const proHit = proTarget > 0 && proCurrent >= proTarget
  const carbHit = carbTarget > 0 && carbCurrent >= carbTarget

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

  const meters: StickyMeterItem[] = [
    {
      key: 'calories',
      label: 'Calories',
      current: calCurrent,
      compactValue: `${calCurrent} kcal`,
      target: calTarget,
      unit: 'cal'
    },
    {
      key: 'protein',
      label: 'Protein',
      current: proCurrent,
      compactValue: `${Math.round(totals.protein)}g protein`,
      target: proTarget,
      unit: 'g'
    },
    {
      key: 'carbs',
      label: 'Carbs',
      current: carbCurrent,
      compactValue: `${carbCurrent}g carbs`,
      target: carbTarget,
      unit: 'g'
    }
  ]

  return (
    <>
      <StickyTotalsMobileBar
        meters={meters}
        getStatusMeta={getInlineStatusMeta}
        mobileStatus={mobileStatus}
        isStuck={isStuck}
        hasSelection={hasSelection}
        isSaving={isSaving}
        onClear={onClear}
        onSaveDay={onSaveDay}
      />

      {/* Desktop (>= sm): Static 4-Block Architectural Row */}
      <div
        aria-hidden={isStuck || undefined}
        className={cn(
          'hidden border-b border-hairline bg-background sm:block',
          isStuck && 'pointer-events-none invisible'
        )}>
        <ArchitecturalKpiRow
          calCurrent={calCurrent}
          calTarget={calTarget}
          proCurrent={proCurrent}
          proTarget={proTarget}
          carbCurrent={carbCurrent}
          carbTarget={carbTarget}
          overCalories={overCalories}
          calDiff={calDiff}
          calRawPct={calRawPct}
          proRawPct={proRawPct}
          carbRawPct={carbRawPct}
          proHit={proHit}
          carbHit={carbHit}
          hasSelection={hasSelection}
          isSaving={isSaving}
          onClear={onClear}
          onSaveDay={onSaveDay}
          weeklyBalance={weeklyBalance}
        />
      </div>

      {/* Sentinel at bottom of 4-Block row triggers floating glass pill without altering document height */}
      <div ref={sentinelRef} className="h-px w-full" aria-hidden="true" />

      {/* Desktop Fixed Floating Glass Pill when scrolled past the 4-Block row */}
      {isStuck && (
        <div className="pointer-events-none fixed inset-x-0 top-2.5 z-30 hidden sm:block">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="pointer-events-auto rounded-2xl border border-black/10 bg-white/80 shadow-[0_12px_36px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.55)] backdrop-blur-xl backdrop-saturate-150 dark:border-white/[0.16] dark:bg-surface/75 dark:shadow-[0_16px_44px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.18)]">
              <PinnedGlassRow
                meters={meters}
                getStatusMeta={getInlineStatusMeta}
                hasSelection={hasSelection}
                isSaving={isSaving}
                onClear={onClear}
                onSaveDay={onSaveDay}
              />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
