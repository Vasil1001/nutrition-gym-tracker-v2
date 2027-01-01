'use client'

import { useState } from 'react'
import { format, subDays } from 'date-fns'
import { Check, RotateCcw } from 'lucide-react'
import { PixelCalendarIcon } from '@/app/components/pixel-icons'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  clampSaveDateValue,
  getTodayDateInputValue,
  isSameSummaryDay,
  parseSummaryDate,
  resolveSummaryTargetDate
} from '@/lib/food-summary-utils'
import type { FoodSummary } from '@/lib/types'
import { cn } from '@/lib/utils'

interface SaveDayDatePickerProps {
  value: string
  onChange: (nextDateKey: string) => void
  summaries?: FoodSummary[]
  disabled?: boolean
}

export function SaveDayDatePicker({
  value,
  onChange,
  summaries = [],
  disabled = false
}: SaveDayDatePickerProps) {
  const [open, setOpen] = useState(false)
  const now = new Date()
  const todayKey = getTodayDateInputValue(now)
  const resolved = resolveSummaryTargetDate(value, now)

  const presets = [
    { label: 'Today', dateKey: todayKey, hint: format(now, 'MMM d') },
    {
      label: 'Yesterday',
      dateKey: format(subDays(now, 1), 'yyyy-MM-dd'),
      hint: format(subDays(now, 1), 'MMM d')
    },
    {
      label: '2 days ago',
      dateKey: format(subDays(now, 2), 'yyyy-MM-dd'),
      hint: format(subDays(now, 2), 'MMM d')
    }
  ]

  const hasExistingLog = summaries.some((s) => isSameSummaryDay(s.date, resolved.iso))

  const handleSelectDate = (nextValue: string) => {
    const clamped = clampSaveDateValue(nextValue, new Date())
    onChange(clamped)
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          disabled={disabled}
          aria-label={`Choose save date (${resolved.isToday ? 'Today' : resolved.shortLabel})`}
          title={`Save date: ${resolved.isToday ? 'Today' : format(parseSummaryDate(resolved.dateKey), 'MMM d, yyyy')}`}
          className={cn(
            'relative h-10 w-9 shrink-0 rounded-lg border px-0 shadow-none transition-colors focus-visible:ring-1 focus-visible:ring-[#84E83B]/50',
            resolved.isToday
              ? 'border-black/5 bg-white text-muted-foreground hover:bg-black/5 hover:text-foreground dark:border-transparent dark:bg-[#19191f] dark:hover:bg-[#111116]'
              : 'border-amber-500/40 bg-amber-500/10 text-amber-600 hover:bg-amber-500/15 dark:border-[#FFB000]/40 dark:bg-[#FFB000]/10 dark:text-[#FFB000] dark:hover:bg-[#FFB000]/15'
          )}>
          <PixelCalendarIcon width={15} height={15} />
          {!resolved.isToday && (
            <span
              aria-hidden="true"
              className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-amber-500 dark:bg-[#FFB000]"
            />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        side="top"
        sideOffset={6}
        className="w-60 rounded-xl border border-black/10 bg-white p-2.5 shadow-xl dark:border-white/[0.09] dark:bg-[#19191f]">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Save Date
          </span>
          {!resolved.isToday && (
            <button
              type="button"
              onClick={() => {
                handleSelectDate(todayKey)
                setOpen(false)
              }}
              className="inline-flex items-center gap-1 font-mono text-[10px] font-medium text-muted-foreground transition-colors hover:text-foreground">
              <RotateCcw className="h-2.5 w-2.5" />
              Today
            </button>
          )}
        </div>

        <div className="space-y-1">
          {presets.map((preset) => {
            const isSelected = resolved.dateKey === preset.dateKey
            return (
              <button
                key={preset.dateKey}
                type="button"
                onClick={() => {
                  handleSelectDate(preset.dateKey)
                  setOpen(false)
                }}
                className={cn(
                  'flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors',
                  isSelected
                    ? 'bg-[#f4f4f5] font-semibold text-foreground dark:bg-[#2e3039]'
                    : 'text-muted-foreground hover:bg-[#f4f4f5] hover:text-foreground dark:hover:bg-[#2e3039]'
                )}>
                <span>{preset.label}</span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tabular-nums">
                  <span>{preset.hint}</span>
                  {isSelected && <Check className="h-3 w-3 text-emerald-600 dark:text-[#84E83B]" />}
                </span>
              </button>
            )
          })}
        </div>

        <div className="mt-2 border-t border-black/10 pt-2 dark:border-white/[0.09]">
          <label
            htmlFor="save-day-date-input"
            className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            Or pick a date
          </label>
          <input
            id="save-day-date-input"
            type="date"
            aria-label="Pick save date"
            value={resolved.dateKey}
            max={todayKey}
            onChange={(e) => {
              if (!e.target.value) return
              handleSelectDate(e.target.value)
            }}
            className="h-8 w-full rounded-lg border border-black/10 bg-[#f4f4f5] px-2.5 font-mono text-xs tabular-nums text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#84E83B]/60 dark:border-white/[0.09] dark:bg-[#2e3039] dark:[color-scheme:dark]"
          />
          <p className="mt-1.5 font-mono text-[10px] text-muted-foreground">
            {hasExistingLog
              ? `Merges into existing ${resolved.isToday ? "today's" : resolved.shortLabel} log`
              : `Creates new log for ${resolved.isToday ? 'Today' : resolved.shortLabel}`}
          </p>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
