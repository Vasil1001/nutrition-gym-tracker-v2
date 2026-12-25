'use client'

import { useState } from 'react'
import { UnitSizeRule } from '@/lib/portion-presets'
import { roundPortionCount } from '@/lib/portion-utils'
import { cn } from '@/lib/utils'

interface PortionUnitPickerProps {
  rule: UnitSizeRule
  baseGrams: number
  currentMultiplier: number
  onSelectMultiplier: (multiplier: number) => void
}

const COUNT_OPTIONS = [0.5, 1, 2, 3, 4] as const

export function PortionUnitPicker({
  rule,
  baseGrams,
  currentMultiplier,
  onSelectMultiplier
}: PortionUnitPickerProps) {
  const [sizeIndex, setSizeIndex] = useState(() => (rule.sizes.length > 1 ? 1 : 0))
  const [count, setCount] = useState<number>(1)

  const activeSize = rule.sizes[sizeIndex] ?? rule.sizes[0]
  const totalGrams = Math.round(activeSize.grams * count)
  const expectedMultiplier = roundPortionCount(totalGrams / baseGrams)
  const isSynced = Math.abs(currentMultiplier - expectedMultiplier) < 0.02

  const applySelection = (nextSizeIdx: number, nextCount: number) => {
    setSizeIndex(nextSizeIdx)
    setCount(nextCount)
    const size = rule.sizes[nextSizeIdx] ?? rule.sizes[0]
    const nextMultiplier = roundPortionCount((size.grams * nextCount) / baseGrams)
    if (nextMultiplier > 0) {
      onSelectMultiplier(nextMultiplier)
    }
  }

  const unitWord = count === 1 ? rule.unitSingular : rule.unitPlural
  const countLabel = count === 0.5 ? '1/2' : String(count)

  return (
    <div className="min-w-0 space-y-2.5 rounded-xl border border-black/10 bg-white p-3 dark:border-white/[0.09] dark:bg-[#19191f]">
      <div className="flex min-w-0 items-center justify-between gap-2">
        <span className="shrink-0 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          Count × Unit Size
        </span>
        <span
          className={cn(
            'truncate text-right text-[11px] font-medium tabular-nums',
            isSynced ? 'text-primary' : 'text-muted-foreground'
          )}>
          {countLabel} {activeSize.label.toLowerCase()} {unitWord} (≈ {totalGrams}g)
        </span>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {rule.sizes.map((size, idx) => {
          const active = idx === sizeIndex && isSynced
          return (
            <button
              key={size.label}
              type="button"
              onClick={() => applySelection(idx, count)}
              className={cn(
                'rounded-lg border px-2 py-1.5 text-center text-xs font-medium transition-colors',
                active
                  ? 'border-primary bg-primary/15 text-primary'
                  : 'border-black/10 bg-black/[0.02] text-foreground hover:border-black/25 dark:border-white/[0.09] dark:bg-[#23252d] dark:hover:border-white/25'
              )}>
              <div>{size.label}</div>
              <div className="font-mono text-[10px] tabular-nums opacity-70">{size.grams}g</div>
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-5 gap-1.5">
        {COUNT_OPTIONS.map((opt) => {
          const active = opt === count && isSynced
          return (
            <button
              key={opt}
              type="button"
              onClick={() => applySelection(sizeIndex, opt)}
              className={cn(
                'h-8 rounded-lg border font-mono text-xs font-semibold tabular-nums transition-colors',
                active
                  ? 'border-primary bg-primary/15 text-primary'
                  : 'border-black/10 bg-black/[0.02] text-foreground hover:border-black/25 dark:border-white/[0.09] dark:bg-[#23252d] dark:hover:border-white/25'
              )}>
              {opt === 0.5 ? '½' : opt}
            </button>
          )
        })}
      </div>
    </div>
  )
}

