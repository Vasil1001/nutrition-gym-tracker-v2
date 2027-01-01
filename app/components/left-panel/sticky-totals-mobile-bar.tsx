'use client'

import { Button } from '@/components/ui/button'
import { MacroKey } from '@/app/components/macro-tooltip'
import { cn } from '@/lib/utils'
import type { StickyMeterItem, StickyStatusMeta } from './sticky-totals-pinned-row'

interface StickyTotalsMobileBarProps {
  meters: StickyMeterItem[]
  getStatusMeta: (key: MacroKey, current: number, target: number) => StickyStatusMeta
  mobileStatus: { text: string; tone: 'hit' | 'over' | 'muted' }
  isStuck: boolean
  hasSelection: boolean
  isSaving: boolean
  onClear: () => void
  onSaveDay: () => void
}

export function StickyTotalsMobileBar({
  meters,
  getStatusMeta,
  mobileStatus,
  isStuck,
  hasSelection,
  isSaving,
  onClear,
  onSaveDay
}: StickyTotalsMobileBarProps) {
  return (
    <div
      className={cn(
        'sticky top-2.5 z-30 mb-4 mt-2 rounded-xl bg-surface px-3.5 py-2.5 transition-all duration-200 sm:hidden',
        isStuck &&
          'rounded-2xl border border-black/10 bg-white/80 shadow-[0_12px_36px_rgba(0,0,0,0.18)] backdrop-blur-xl dark:border-white/[0.16] dark:bg-surface/75'
      )}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5 text-[11px] font-semibold tabular-nums text-foreground">
          {meters.map((meter) => {
            const statusMeta = getStatusMeta(meter.key, meter.current, meter.target)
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
              className="h-7 rounded-md px-2 text-xs font-medium text-muted-foreground hover:bg-black/5 hover:text-foreground dark:hover:bg-surface-inset">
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
          const statusMeta = getStatusMeta(meter.key, meter.current, meter.target)
          const fillPct =
            meter.target > 0 ? Math.min(100, (meter.current / meter.target) * 100) : 0
          return (
            <div
              key={meter.key}
              className="h-1 w-full overflow-hidden rounded-[2px] bg-black/10 dark:bg-surface-inset">
              <div
                className="h-full rounded-[2px] transition-all duration-300"
                style={{ width: `${fillPct.toFixed(1)}%`, backgroundColor: statusMeta.barColor }}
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
  )
}
