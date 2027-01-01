'use client'

import { Button } from '@/components/ui/button'
import { MacroKey, MacroTooltip } from '@/app/components/macro-tooltip'
import {
  PixelCarbIcon,
  PixelFlameIcon,
  PixelProteinIcon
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
              <div className="h-1.5 w-full overflow-hidden rounded-[2px] bg-black/10 dark:bg-surface-inset">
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

      <div className="flex shrink-0 items-center gap-2 border-l border-hairline pl-3.5">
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
