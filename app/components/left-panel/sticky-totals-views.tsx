'use client'

import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { MacroKey, MacroTooltip } from '@/app/components/macro-tooltip'
import {
  PixelCarbIcon,
  PixelFlameIcon,
  PixelProteinIcon,
  PixelTargetIcon
} from '@/app/components/pixel-icons'
import { FlipMetric } from '@/app/components/ui/flip-metric'
import { PixelSparkle } from '@/app/components/ui/pixel-sparkle'
import { PixelCadenceMeter } from '@/app/components/left-panel/pixel-cadence-meter'
import { useDashboardPrefsStore } from '@/store/useDashboardPrefsStore'
import type { WeeklyCalorieBalanceResult } from '@/lib/nutrition-analytics'
import { cn } from '@/lib/utils'

export interface StickyMeterItem {
  key: MacroKey
  label: string
  current: number
  compactValue: string
  target: number
  unit: 'cal' | 'g'
}

export interface StickyStatusMeta {
  text: string
  badgeClass: string
  valueClass: string
  barColor: string
}

interface ArchitecturalKpiRowProps {
  calCurrent: number
  calTarget: number
  proCurrent: number
  proTarget: number
  carbCurrent: number
  carbTarget: number
  overCalories: boolean
  calDiff: number
  calRawPct: number
  proRawPct: number
  carbRawPct: number
  proHit: boolean
  carbHit: boolean
  hasSelection: boolean
  isSaving: boolean
  onClear: () => void
  onSaveDay: () => void
  weeklyBalance?: WeeklyCalorieBalanceResult | null
}

export function ArchitecturalKpiRow({
  calCurrent,
  calTarget,
  proCurrent,
  proTarget,
  carbCurrent,
  carbTarget,
  overCalories,
  calDiff,
  calRawPct,
  proRawPct,
  carbRawPct,
  proHit,
  carbHit,
  hasSelection,
  isSaving,
  onClear,
  onSaveDay,
  weeklyBalance = null
}: ArchitecturalKpiRowProps) {
  const [hoveredCell, setHoveredCell] = useState<'calories' | 'protein' | 'carbs' | null>(null)
  const [budgetLens, setBudgetLens] = useState<'today' | 'week'>('today')
  const [proSparkleKey, setProSparkleKey] = useState(0)
  const prevProHitRef = useRef(proHit)
  const kpiDensity = useDashboardPrefsStore((s) => s.kpiDensity)
  const kpiMeter = useDashboardPrefsStore((s) => s.kpiMeter)

  useEffect(() => {
    if (!prevProHitRef.current && proHit && proTarget > 0) {
      setProSparkleKey((prev) => prev + 1)
    }
    prevProHitRef.current = proHit
  }, [proHit, proTarget])

  const proRemaining = Math.max(0, Math.round(proTarget - proCurrent))
  const carbRemaining = Math.max(0, Math.round(carbTarget - carbCurrent))

  const getProgressiveColor = (pct: number, accentHex: string, isOver = false) => {
    if (isOver) {
      return `color-mix(in srgb, hsl(var(--foreground)) 15%, #FA4B21 85%)`
    }
    if (pct <= 0) return undefined
    const clamped = Math.min(100, pct)
    const mix =
      pct > 100
        ? 85
        : pct === 100
          ? 68
          : Math.round((clamped / 100) * 50)
    return `color-mix(in srgb, hsl(var(--foreground)) ${100 - mix}%, ${accentHex} ${mix}%)`
  }

  const calValueColor = getProgressiveColor(calRawPct, '#FFB000', overCalories)
  const proValueColor = getProgressiveColor(proRawPct, '#38BDF8')
  const carbValueColor = getProgressiveColor(carbRawPct, '#84E83B')

  const isCompact = kpiDensity === 'compact'
  const isPixelBlocks = kpiMeter === 'blocks'
  const cellPadY = isCompact ? 'py-2.5' : 'py-4'
  const metricTextClass = isCompact
    ? 'text-2xl font-bold tracking-tight'
    : 'text-3xl font-bold tracking-tight'

  return (
    <div className="hidden grid-cols-2 tabular-nums sm:grid xl:grid-cols-4">
      {/* 01 / CALORIES */}
      <div
        onMouseEnter={() => setHoveredCell('calories')}
        onMouseLeave={() => setHoveredCell(null)}
        className={cn(
          'border-b border-r border-black/10 pr-4 transition-colors duration-150 hover:bg-black/[0.02] dark:border-white/[0.09] dark:hover:bg-white/[0.02] sm:pr-5 xl:border-b-0',
          cellPadY
        )}>
        <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
          <MacroTooltip macro="calories">
            <span className="inline-flex cursor-help items-center gap-1.5">
              <PixelFlameIcon width={11} height={12} className="animate-gram-flame" />
              <span>01 / CALORIES</span>
            </span>
          </MacroTooltip>
          <span className="font-medium" style={{ color: overCalories ? '#FA4B21' : '#FFB000' }}>
            {calRawPct}%{overCalories ? ` (+${calDiff.toLocaleString()})` : ''}
          </span>
        </div>
        <div className={cn('flex items-baseline gap-2', isCompact ? 'mt-1' : 'mt-2')}>
          <span
            className="transition-colors duration-300"
            style={calValueColor ? { color: calValueColor } : undefined}>
            <FlipMetric
              primary={calCurrent.toLocaleString()}
              secondary={
                overCalories
                  ? `+${calDiff.toLocaleString()} over`
                  : `${calDiff.toLocaleString()} left`
              }
              flipped={hoveredCell === 'calories' && calTarget > 0}
              className={metricTextClass}
            />
          </span>
          <FlipMetric
            primary={`/ ${calTarget.toLocaleString()}`}
            secondary={`${calRawPct}% of goal`}
            flipped={hoveredCell === 'calories' && calTarget > 0}
            className="font-mono text-xs text-muted-foreground"
          />
        </div>
        {isPixelBlocks ? (
          <PixelCadenceMeter
            percent={calRawPct}
            color={overCalories ? '#FA4B21' : '#FFB000'}
            compact={isCompact}
          />
        ) : (
          <div className={cn('h-1 w-full bg-black/10 dark:bg-white/10', isCompact ? 'mt-2' : 'mt-3')}>
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${Math.min(100, calRawPct)}%`,
                backgroundColor: overCalories ? '#FA4B21' : '#FFB000'
              }}
            />
          </div>
        )}
      </div>

      {/* 02 / PROTEIN */}
      <div
        onMouseEnter={() => setHoveredCell('protein')}
        onMouseLeave={() => setHoveredCell(null)}
        className={cn(
          'relative border-b border-black/10 px-4 transition-colors duration-150 hover:bg-black/[0.02] dark:border-white/[0.09] dark:hover:bg-white/[0.02] sm:px-5 xl:border-b-0 xl:border-r',
          cellPadY
        )}>
        {proSparkleKey > 0 && (
          <div
            key={proSparkleKey}
            aria-hidden="true"
            className="pointer-events-none absolute right-4 top-3 z-10">
            <PixelSparkle size={10} color="#38BDF8" className="animate-gram-sparkle-burst" />
          </div>
        )}
        <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
          <MacroTooltip macro="protein">
            <span className="inline-flex cursor-help items-center gap-1.5">
              <PixelProteinIcon width={12} height={12} className="animate-gram-float" />
              <span>02 / PROTEIN</span>
            </span>
          </MacroTooltip>
          <span className="font-medium text-sky-500 dark:text-[#38BDF8]">
            {proRawPct}%{proHit ? ' · HIT' : ''}
          </span>
        </div>
        <div className={cn('flex items-baseline gap-2', isCompact ? 'mt-1' : 'mt-2')}>
          <span
            className="transition-colors duration-300"
            style={proValueColor ? { color: proValueColor } : undefined}>
            <FlipMetric
              primary={`${proCurrent}g`}
              secondary={proHit ? 'Goal hit' : `${proRemaining}g left`}
              flipped={hoveredCell === 'protein' && proTarget > 0}
              className={metricTextClass}
            />
          </span>
          <FlipMetric
            primary={`/ ${proTarget}g`}
            secondary={`${proRawPct}% of goal`}
            flipped={hoveredCell === 'protein' && proTarget > 0}
            className="font-mono text-xs text-muted-foreground"
          />
        </div>
        {isPixelBlocks ? (
          <PixelCadenceMeter percent={proRawPct} color="#38BDF8" compact={isCompact} />
        ) : (
          <div className={cn('h-1 w-full bg-black/10 dark:bg-white/10', isCompact ? 'mt-2' : 'mt-3')}>
            <div
              className="h-full bg-[#38BDF8] transition-all duration-300"
              style={{ width: `${Math.min(100, proRawPct)}%` }}
            />
          </div>
        )}
      </div>

      {/* 03 / CARBS */}
      <div
        onMouseEnter={() => setHoveredCell('carbs')}
        onMouseLeave={() => setHoveredCell(null)}
        className={cn(
          'border-r border-black/10 pr-4 transition-colors duration-150 hover:bg-black/[0.02] dark:border-white/[0.09] dark:hover:bg-white/[0.02] sm:pr-5 xl:px-5',
          cellPadY
        )}>
        <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
          <MacroTooltip macro="carbs">
            <span className="inline-flex cursor-help items-center gap-1.5">
              <PixelCarbIcon width={12} height={12} className="animate-gram-sway" />
              <span>03 / CARBS</span>
            </span>
          </MacroTooltip>
          <span className="font-medium text-emerald-600 dark:text-[#84E83B]">
            {carbRawPct}%{carbHit ? ' · HIT' : ''}
          </span>
        </div>
        <div className={cn('flex items-baseline gap-2', isCompact ? 'mt-1' : 'mt-2')}>
          <span
            className="transition-colors duration-300"
            style={carbValueColor ? { color: carbValueColor } : undefined}>
            <FlipMetric
              primary={`${carbCurrent}g`}
              secondary={carbHit ? 'Goal hit' : `${carbRemaining}g left`}
              flipped={hoveredCell === 'carbs' && carbTarget > 0}
              className={metricTextClass}
            />
          </span>
          <FlipMetric
            primary={`/ ${carbTarget}g`}
            secondary={`${carbRawPct}% of goal`}
            flipped={hoveredCell === 'carbs' && carbTarget > 0}
            className="font-mono text-xs text-muted-foreground"
          />
        </div>
        {isPixelBlocks ? (
          <PixelCadenceMeter percent={carbRawPct} color="#84E83B" compact={isCompact} />
        ) : (
          <div className={cn('h-1 w-full bg-black/10 dark:bg-white/10', isCompact ? 'mt-2' : 'mt-3')}>
            <div
              className="h-full bg-emerald-500 transition-all duration-300 dark:bg-[#84E83B]"
              style={{ width: `${Math.min(100, carbRawPct)}%` }}
            />
          </div>
        )}
      </div>

      {/* 04 / BUDGET + Actions */}
      <div className={cn('flex flex-col justify-between pl-4 sm:pl-5', cellPadY)}>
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
                    ? 'text-emerald-600 dark:text-[#84E83B]'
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
                    : 'text-emerald-600 dark:text-[#84E83B]'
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
    </div>
  )
}

interface PinnedGlassRowProps {
  meters: StickyMeterItem[]
  getStatusMeta: (key: MacroKey, current: number, target: number) => StickyStatusMeta
  hasSelection: boolean
  isSaving: boolean
  onClear: () => void
  onSaveDay: () => void
  weeklyBalance?: WeeklyCalorieBalanceResult | null
}

export function PinnedGlassRow({
  meters,
  getStatusMeta,
  hasSelection,
  isSaving,
  onClear,
  onSaveDay
}: PinnedGlassRowProps) {
  return (
    <div className="hidden items-center justify-between gap-4 px-4 py-2.5 sm:flex">
      <div className="grid min-w-0 flex-1 grid-cols-3 gap-5 lg:gap-7">
        {meters.map((meter) => {
          const statusMeta = getStatusMeta(meter.key, meter.current, meter.target)
          const fillPct =
            meter.target > 0 ? Math.min(100, (meter.current / meter.target) * 100) : 0
          return (
            <div key={meter.key} className="min-w-0 space-y-1.5">
              <div className="flex flex-col gap-0.5 text-xs tabular-nums xl:flex-row xl:items-center xl:justify-between">
                <div className="flex min-w-0 items-center gap-1.5">
                  <MacroTooltip macro={meter.key} showIcon>
                    <span className="flex items-center gap-1.5 whitespace-nowrap font-semibold tracking-tight text-foreground">
                      {meter.key === 'calories' ? (
                        <PixelFlameIcon width={11} height={12} className="animate-gram-flame" />
                      ) : meter.key === 'protein' ? (
                        <PixelProteinIcon width={12} height={12} className="animate-gram-float" />
                      ) : (
                        <PixelCarbIcon width={12} height={12} className="animate-gram-sway" />
                      )}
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
                  style={{
                    width: `${fillPct.toFixed(1)}%`,
                    backgroundColor: statusMeta.barColor
                  }}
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
          className="h-8 px-3 font-mono text-xs font-medium">
          Clear
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={onSaveDay}
          disabled={!hasSelection || isSaving}
          className="h-8 px-3.5 font-mono text-xs font-semibold">
          {isSaving ? 'Saving...' : 'Save'}
        </Button>
      </div>
    </div>
  )
}
