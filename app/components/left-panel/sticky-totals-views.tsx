'use client'

import { Button } from '@/components/ui/button'
import { MacroKey, MacroTooltip } from '@/app/components/macro-tooltip'
import {
  PixelCarbIcon,
  PixelFlameIcon,
  PixelProteinIcon,
  PixelTargetIcon
} from '@/app/components/pixel-icons'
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
  onSaveDay
}: ArchitecturalKpiRowProps) {
  return (
    <div className="hidden grid-cols-2 tabular-nums sm:grid lg:grid-cols-4">
      {/* 01 / CALORIES */}
      <div className="border-b border-r border-black/10 py-4 pr-4 dark:border-white/[0.09] sm:pr-5 lg:border-b-0">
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
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-3xl font-bold tracking-tight text-foreground">
            {calCurrent.toLocaleString()}
          </span>
          <span className="font-mono text-xs text-muted-foreground">
            / {calTarget.toLocaleString()}
          </span>
        </div>
        <div className="mt-3 h-1 w-full bg-black/10 dark:bg-white/10">
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${Math.min(100, calRawPct)}%`,
              backgroundColor: overCalories ? '#FA4B21' : '#FFB000'
            }}
          />
        </div>
      </div>

      {/* 02 / PROTEIN */}
      <div className="border-b border-black/10 p-4 dark:border-white/[0.09] sm:px-5 lg:border-b-0 lg:border-r">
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
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-3xl font-bold tracking-tight text-foreground">{proCurrent}g</span>
          <span className="font-mono text-xs text-muted-foreground">/ {proTarget}g</span>
        </div>
        <div className="mt-3 h-1 w-full bg-black/10 dark:bg-white/10">
          <div
            className="h-full bg-[#38BDF8] transition-all duration-300"
            style={{ width: `${Math.min(100, proRawPct)}%` }}
          />
        </div>
      </div>

      {/* 03 / CARBS */}
      <div className="border-r border-black/10 py-4 pr-4 dark:border-white/[0.09] sm:pr-5 lg:px-5">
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
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-3xl font-bold tracking-tight text-foreground">{carbCurrent}g</span>
          <span className="font-mono text-xs text-muted-foreground">/ {carbTarget}g</span>
        </div>
        <div className="mt-3 h-1 w-full bg-black/10 dark:bg-white/10">
          <div
            className="h-full bg-emerald-500 transition-all duration-300 dark:bg-[#84E83B]"
            style={{ width: `${Math.min(100, carbRawPct)}%` }}
          />
        </div>
      </div>

      {/* 04 / BUDGET + Actions */}
      <div className="flex flex-col justify-between py-4 pl-4 sm:pl-5">
        <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <PixelTargetIcon width={11} height={11} />
            <span>04 / BUDGET</span>
          </span>
          <span>KCAL DELTA</span>
        </div>
        <div className="mt-2 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <div
              className={cn(
                'truncate text-2xl font-bold leading-none tracking-tight',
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
          <div className="flex shrink-0 items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClear}
              disabled={!hasSelection || isSaving}
              className="h-8 rounded-md border border-black/10 bg-white/80 px-2.5 font-mono text-[11px] font-medium text-foreground transition-colors hover:border-black/25 hover:bg-white dark:border-white/10 dark:bg-[#19191f] dark:hover:border-white/30 dark:hover:bg-[#111116]">
              Clear
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={onSaveDay}
              disabled={!hasSelection || isSaving}
              className="h-8 rounded-md px-3 font-mono text-[11px] font-bold">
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
  )
}
