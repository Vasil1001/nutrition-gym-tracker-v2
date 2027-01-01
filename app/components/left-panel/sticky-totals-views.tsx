'use client'

import { useEffect, useRef, useState } from 'react'
import { MacroKey, MacroTooltip } from '@/app/components/macro-tooltip'
import {
  PixelCarbIcon,
  PixelFlameIcon,
  PixelProteinIcon
} from '@/app/components/pixel-icons'
import { FlipMetric } from '@/app/components/ui/flip-metric'
import { PixelSparkle } from '@/app/components/ui/pixel-sparkle'
import { PixelCadenceMeter } from '@/app/components/left-panel/pixel-cadence-meter'
import { useDashboardPrefsStore } from '@/store/useDashboardPrefsStore'
import type { WeeklyCalorieBalanceResult } from '@/lib/nutrition-analytics'
import { cn } from '@/lib/utils'
import { BudgetKpiCell } from './sticky-totals-budget-cell'

export {
  PinnedGlassRow,
  type StickyMeterItem,
  type StickyStatusMeta
} from './sticky-totals-pinned-row'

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

function getProgressiveColor(pct: number, accentHex: string, isOver = false) {
  if (isOver) {
    return `color-mix(in srgb, hsl(var(--foreground)) 15%, #FA4B21 85%)`
  }
  if (pct <= 0) return undefined
  const clamped = Math.min(100, pct)
  const mix = pct > 100 ? 85 : pct === 100 ? 68 : Math.round((clamped / 100) * 50)
  return `color-mix(in srgb, hsl(var(--foreground)) ${100 - mix}%, ${accentHex} ${mix}%)`
}

interface MacroKpiCellProps {
  macro: MacroKey
  indexLabel: string
  icon: React.ReactNode
  badgeText: string
  badgeClassName?: string
  badgeStyle?: React.CSSProperties
  primaryValue: string
  secondaryValue: string
  primaryTarget: string
  pct: number
  valueColor?: string
  barColor: string
  barClassName?: string
  isCompact: boolean
  isPixelBlocks: boolean
  hovered: boolean
  canFlip: boolean
  onHoverChange: (hovered: boolean) => void
  className: string
  sparkleKey?: number
}

function MacroKpiCell({
  macro,
  indexLabel,
  icon,
  badgeText,
  badgeClassName,
  badgeStyle,
  primaryValue,
  secondaryValue,
  primaryTarget,
  pct,
  valueColor,
  barColor,
  barClassName,
  isCompact,
  isPixelBlocks,
  hovered,
  canFlip,
  onHoverChange,
  className,
  sparkleKey = 0
}: MacroKpiCellProps) {
  const metricTextClass = isCompact
    ? 'text-2xl font-bold tracking-tight'
    : 'text-3xl font-bold tracking-tight'

  return (
    <div
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
      className={cn(
        'border-hairline transition-colors duration-150 hover:bg-black/[0.02] dark:hover:bg-white/[0.02]',
        isCompact ? 'py-2.5' : 'py-4',
        className
      )}>
      {sparkleKey > 0 && (
        <div
          key={sparkleKey}
          aria-hidden="true"
          className="pointer-events-none absolute right-4 top-3 z-10">
          <PixelSparkle size={10} color="#38BDF8" className="animate-gram-sparkle-burst" />
        </div>
      )}
      <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
        <MacroTooltip macro={macro}>
          <span className="inline-flex cursor-help items-center gap-1.5">
            {icon}
            <span>{indexLabel}</span>
          </span>
        </MacroTooltip>
        <span className={cn('font-medium', badgeClassName)} style={badgeStyle}>
          {badgeText}
        </span>
      </div>
      <div className={cn('flex items-baseline gap-2', isCompact ? 'mt-1' : 'mt-2')}>
        <span
          className="transition-colors duration-300"
          style={valueColor ? { color: valueColor } : undefined}>
          <FlipMetric
            primary={primaryValue}
            secondary={secondaryValue}
            flipped={hovered && canFlip}
            className={metricTextClass}
          />
        </span>
        <FlipMetric
          primary={primaryTarget}
          secondary={`${pct}% of goal`}
          flipped={hovered && canFlip}
          className="font-mono text-xs text-muted-foreground"
        />
      </div>
      {isPixelBlocks ? (
        <PixelCadenceMeter percent={pct} color={barColor} compact={isCompact} />
      ) : (
        <div className={cn('h-1 w-full bg-black/10 dark:bg-white/10', isCompact ? 'mt-2' : 'mt-3')}>
          <div
            className={cn('h-full transition-all duration-300', barClassName)}
            style={{
              width: `${Math.min(100, pct)}%`,
              ...(barClassName ? undefined : { backgroundColor: barColor })
            }}
          />
        </div>
      )}
    </div>
  )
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
  const isCompact = kpiDensity === 'compact'
  const isPixelBlocks = kpiMeter === 'blocks'

  return (
    <div className="hidden grid-cols-2 tabular-nums sm:grid xl:grid-cols-4">
      <MacroKpiCell
        macro="calories"
        indexLabel="01 / CALORIES"
        icon={<PixelFlameIcon width={11} height={12} className="animate-gram-flame" />}
        badgeText={`${calRawPct}%${overCalories ? ` (+${calDiff.toLocaleString()})` : ''}`}
        badgeStyle={{ color: overCalories ? '#FA4B21' : '#FFB000' }}
        primaryValue={calCurrent.toLocaleString()}
        secondaryValue={overCalories ? `+${calDiff.toLocaleString()} over` : `${calDiff.toLocaleString()} left`}
        primaryTarget={`/ ${calTarget.toLocaleString()}`}
        pct={calRawPct}
        valueColor={getProgressiveColor(calRawPct, '#FFB000', overCalories)}
        barColor={overCalories ? '#FA4B21' : '#FFB000'}
        isCompact={isCompact}
        isPixelBlocks={isPixelBlocks}
        hovered={hoveredCell === 'calories'}
        canFlip={calTarget > 0}
        onHoverChange={(h) => setHoveredCell(h ? 'calories' : null)}
        className="border-b border-r pr-4 sm:pr-5 xl:border-b-0"
      />

      <MacroKpiCell
        macro="protein"
        indexLabel="02 / PROTEIN"
        icon={<PixelProteinIcon width={12} height={12} className="animate-gram-float" />}
        badgeText={`${proRawPct}%${proHit ? ' · HIT' : ''}`}
        badgeClassName="text-sky-500 dark:text-[#38BDF8]"
        primaryValue={`${proCurrent}g`}
        secondaryValue={proHit ? 'Goal hit' : `${proRemaining}g left`}
        primaryTarget={`/ ${proTarget}g`}
        pct={proRawPct}
        valueColor={getProgressiveColor(proRawPct, '#38BDF8')}
        barColor="#38BDF8"
        isCompact={isCompact}
        isPixelBlocks={isPixelBlocks}
        hovered={hoveredCell === 'protein'}
        canFlip={proTarget > 0}
        onHoverChange={(h) => setHoveredCell(h ? 'protein' : null)}
        className="relative border-b px-4 sm:px-5 xl:border-b-0 xl:border-r"
        sparkleKey={proSparkleKey}
      />

      <MacroKpiCell
        macro="carbs"
        indexLabel="03 / CARBS"
        icon={<PixelCarbIcon width={12} height={12} className="animate-gram-sway" />}
        badgeText={`${carbRawPct}%${carbHit ? ' · HIT' : ''}`}
        badgeClassName="text-emerald-600 dark:text-brand-lime"
        primaryValue={`${carbCurrent}g`}
        secondaryValue={carbHit ? 'Goal hit' : `${carbRemaining}g left`}
        primaryTarget={`/ ${carbTarget}g`}
        pct={carbRawPct}
        valueColor={getProgressiveColor(carbRawPct, '#84E83B')}
        barColor="#84E83B"
        barClassName="bg-emerald-500 dark:bg-brand-lime"
        isCompact={isCompact}
        isPixelBlocks={isPixelBlocks}
        hovered={hoveredCell === 'carbs'}
        canFlip={carbTarget > 0}
        onHoverChange={(h) => setHoveredCell(h ? 'carbs' : null)}
        className="border-r pr-4 sm:pr-5 xl:px-5"
      />

      <BudgetKpiCell
        overCalories={overCalories}
        calDiff={calDiff}
        isCompact={isCompact}
        hasSelection={hasSelection}
        isSaving={isSaving}
        onClear={onClear}
        onSaveDay={onSaveDay}
        weeklyBalance={weeklyBalance}
      />
    </div>
  )
}
