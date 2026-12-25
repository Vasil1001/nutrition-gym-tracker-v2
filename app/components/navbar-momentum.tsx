'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { useAuth } from '@/app/context/AuthContext'
import { useFoodSummaries } from '@/hooks/useFoodSummaries'
import { useUserTargets } from '@/hooks/useUserTargets'
import { buildWeeklyCalorieBalance } from '@/lib/nutrition-analytics'
import { PixelFlameIcon, PixelProteinIcon } from '@/app/components/pixel-icons'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'
import { cn } from '@/lib/utils'

export function NavbarMomentum({ hideFirstBorderOnXl = false }: { hideFirstBorderOnXl?: boolean } = {}) {
  const { session, user } = useAuth()
  const { summaries, isLoadingSummaries } = useFoodSummaries(session)
  const { targets, isLoading: isLoadingTargets } = useUserTargets(session)

  const proteinTarget = targets.protein.target
  const calorieTarget = targets.calories.target

  const hitStats = useMemo(() => {
    if (!summaries.length || proteinTarget <= 0) return null
    const sorted = [...summaries].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    )
    const recent = sorted.slice(-7)
    const hitDays = recent.filter((item) => Number(item.totalProtein || 0) >= proteinTarget).length
    return { count: recent.length, hitDays }
  }, [summaries, proteinTarget])

  const weekly = useMemo(() => {
    if (!summaries.length || calorieTarget <= 0) return null
    const result = buildWeeklyCalorieBalance(summaries, calorieTarget)
    return result.status === 'no_data' || result.status === 'no_target' ? null : result
  }, [summaries, calorieTarget])

  if (!user || isLoadingSummaries || isLoadingTargets || (!hitStats && !weekly)) {
    return null
  }

  const weeklyToneClass =
    weekly?.status === 'on_track'
      ? 'text-emerald-600 dark:text-[#84E83B]'
      : weekly?.status === 'under'
        ? 'text-amber-600 dark:text-[#FFB000]'
        : 'text-orange-600 dark:text-[#FA4B21]'

  const weeklyBarClass =
    weekly?.status === 'on_track'
      ? 'bg-emerald-500 dark:bg-[#84E83B]'
      : weekly?.status === 'under'
        ? 'bg-amber-500 dark:bg-[#FFB000]'
        : 'bg-orange-500 dark:bg-[#FA4B21]'

  return (
    <div className="hidden items-stretch md:flex">
      {weekly && (
        <HoverCard openDelay={160} closeDelay={100}>
          <HoverCardTrigger asChild>
            <Link
              href="/trends"
              className={cn(
                'flex items-center gap-1.5 whitespace-nowrap border-l border-black/10 px-2.5 font-mono text-[11px] tabular-nums text-foreground transition-colors hover:bg-black/[0.03] dark:border-white/[0.09] dark:hover:bg-white/[0.04] min-[1400px]:text-[13px]',
                hideFirstBorderOnXl && 'xl:border-l-0'
              )}>
              <PixelFlameIcon width={10} height={11} />
              <span className="text-[11px] font-semibold text-foreground/85 min-[1400px]:text-[13px]">7D</span>
              <span className={cn('font-semibold', weeklyToneClass)}>
                {weekly.balance >= 0 ? '+' : ''}
                {weekly.balance.toLocaleString()}
              </span>
            </Link>
          </HoverCardTrigger>
          <HoverCardContent
            align="end"
            className="w-72 rounded-xl border border-black/10 bg-white p-3.5 shadow-xl dark:border-white/[0.09] dark:bg-[#19191f]">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  7-Day Calorie Bank
                </span>
                <span
                  className={cn(
                    'rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase',
                    weekly.status === 'on_track'
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-[#84E83B]'
                      : weekly.status === 'under'
                        ? 'bg-amber-500/15 text-amber-600 dark:text-[#FFB000]'
                        : 'bg-orange-500/15 text-orange-600 dark:text-[#FA4B21]'
                  )}>
                  {weekly.verdictLabel}
                </span>
              </div>
              <div className="flex items-baseline justify-between font-mono text-xs tabular-nums">
                <span className="font-bold text-foreground">
                  {weekly.totalCalories.toLocaleString()} cal
                </span>
                <span className="text-muted-foreground">
                  / {weekly.loggedBudget.toLocaleString()} pace ({weekly.loggedDays}d)
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                <div
                  className={cn('h-full rounded-full transition-all', weeklyBarClass)}
                  style={{ width: `${Math.min(100, weekly.pctOfBudget)}%` }}
                />
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">{weekly.guidance}</p>
            </div>
          </HoverCardContent>
        </HoverCard>
      )}

      {hitStats && (
        <HoverCard openDelay={160} closeDelay={100}>
          <HoverCardTrigger asChild>
            <Link
              href="/history"
              className={cn(
                'flex items-center gap-1.5 whitespace-nowrap border-l border-black/10 px-2.5 font-mono text-[11px] tabular-nums text-foreground transition-colors hover:bg-black/[0.03] dark:border-white/[0.09] dark:hover:bg-white/[0.04] min-[1400px]:text-[13px]',
                hideFirstBorderOnXl && !weekly && 'xl:border-l-0'
              )}>
              <PixelProteinIcon width={10} height={10} />
              <span className="text-[10px] font-semibold text-sky-600 dark:text-[#38BDF8]">
                PROTEIN
              </span>
              <span>
                {hitStats.hitDays}/{hitStats.count} HIT
              </span>
            </Link>
          </HoverCardTrigger>
          <HoverCardContent
            align="end"
            className="w-64 rounded-xl border border-black/10 bg-white p-3 text-xs shadow-xl dark:border-white/[0.09] dark:bg-[#19191f]">
            <p className="font-semibold text-foreground">Daily Protein Consistency</p>
            <p className="mt-1 leading-relaxed text-muted-foreground">
              Hit your <span className="font-semibold text-foreground">{Math.round(proteinTarget)}g</span>{' '}
              protein target on{' '}
              <span className="font-semibold text-sky-600 dark:text-[#38BDF8]">
                {hitStats.hitDays} of your last {hitStats.count}
              </span>{' '}
              logged days. Click to inspect History.
            </p>
          </HoverCardContent>
        </HoverCard>
      )}
    </div>
  )
}
