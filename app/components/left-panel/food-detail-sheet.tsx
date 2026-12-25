'use client'

import { useEffect, useMemo, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { PixelScaleIcon } from '@/app/components/pixel-icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle
} from '@/components/ui/sheet'
import { formatPortionCount, formatScaledServing, getPortionContext, roundPortionCount } from '@/lib/portion-utils'
import { displayServingLabel, getGrainPrepHint, getUnitSizeRule } from '@/lib/portion-presets'
import type { UpdateFoodInput } from '@/hooks/useFoodData'
import type { Food } from '@/lib/types'
import { cn } from '@/lib/utils'
import { EditFoodForm } from './edit-food-form'
import { PortionUnitPicker } from './portion-unit-picker'

interface FoodDetailSheetProps {
  food: Food | null
  currentCount: number
  open: boolean
  initialTab?: 'portion' | 'edit'
  onOpenChange: (open: boolean) => void
  onSetCount: (food: Food, count: number) => void
  onUpdateFood: (input: UpdateFoodInput) => Promise<Food>
  onDeleteFood: (food: Food) => void
}

const PREVIEW_BENCHMARKS = {
  calories: 500,
  protein: 40,
  carbs: 60
} as const

function formatMacro(value: number) {
  return Number(value.toFixed(1)).toString()
}

export function FoodDetailSheet({
  food,
  currentCount,
  open,
  initialTab = 'portion',
  onOpenChange,
  onSetCount,
  onUpdateFood,
  onDeleteFood
}: FoodDetailSheetProps) {
  const [activeTab, setActiveTab] = useState<'portion' | 'edit'>(initialTab)
  const [multiplierInput, setMultiplierInput] = useState('1')
  const [weightInput, setWeightInput] = useState('')

  const portionContext = useMemo(
    () => (food ? getPortionContext(food) : null),
    [food]
  )
  const unitSizeRule = useMemo(() => (food ? getUnitSizeRule(food.name) : null), [food])
  const grainPrepHint = useMemo(
    () => (food ? getGrainPrepHint(food.name, food.serving_size) : null),
    [food]
  )

  useEffect(() => {
    if (!open || !food) return
    setActiveTab(initialTab)
    const initialMultiplier = currentCount > 0 ? roundPortionCount(currentCount) : 1
    setMultiplierInput(formatPortionCount(initialMultiplier))
    const ctx = getPortionContext(food)
    if (ctx.baseAmount) {
      setWeightInput(String(Number((ctx.baseAmount.amount * initialMultiplier).toFixed(1))))
    } else {
      setWeightInput('')
    }
    // Only reset draft inputs when sheet opens or target food changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, food?.id, food?.name, initialTab])

  const parsedMultiplier = roundPortionCount(Number(multiplierInput))
  const effectiveMultiplier = parsedMultiplier > 0 ? parsedMultiplier : 0

  const setMultiplierSynced = (nextValue: number) => {
    const safe = Math.max(0.25, roundPortionCount(nextValue))
    setMultiplierInput(formatPortionCount(safe))
    if (portionContext?.baseAmount) {
      setWeightInput(String(Number((portionContext.baseAmount.amount * safe).toFixed(1))))
    }
  }

  const handleMultiplierChange = (raw: string) => {
    setMultiplierInput(raw)
    const num = Number(raw)
    if (portionContext?.baseAmount && Number.isFinite(num) && num > 0) {
      setWeightInput(String(Number((portionContext.baseAmount.amount * num).toFixed(1))))
    }
  }

  const handleWeightChange = (raw: string) => {
    setWeightInput(raw)
    const num = Number(raw)
    if (portionContext?.baseAmount && Number.isFinite(num) && num > 0) {
      const ratio = roundPortionCount(num / portionContext.baseAmount.amount)
      setMultiplierInput(ratio > 0 ? formatPortionCount(ratio) : '')
    }
  }

  const handleApplyPortion = () => {
    if (!food || effectiveMultiplier <= 0) return
    onSetCount(food, effectiveMultiplier)
    onOpenChange(false)
  }

  const handleRemoveFromToday = () => {
    if (!food) return
    onSetCount(food, 0)
    onOpenChange(false)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full overflow-y-auto border-l border-black/10 bg-[#f4f4f5] p-5 dark:border-white/10 dark:bg-[#2e3039] sm:max-w-md">
        {food && portionContext && (
          <div className="space-y-5">
            <SheetHeader className="space-y-1 pr-6 text-left">
              <div className="flex items-center gap-2">
                <SheetTitle className="text-xl font-bold tracking-tight text-foreground">{food.name}</SheetTitle>
                {grainPrepHint && (
                  <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-amber-600 dark:text-amber-300">
                    {grainPrepHint}
                  </span>
                )}
              </div>
              <SheetDescription className="text-xs text-muted-foreground">
                Base serving: {displayServingLabel(food)}{currentCount > 0 ? ` · Currently x${formatPortionCount(currentCount)} today` : ''}
              </SheetDescription>
            </SheetHeader>

            <div className="flex items-start gap-2 rounded-xl bg-white px-3.5 py-2.5 text-xs text-muted-foreground dark:bg-[#19191f]">
              <PixelScaleIcon width={14} height={14} className="mt-0.5" />
              <span className="leading-relaxed">{portionContext.visualCue}</span>
            </div>

            <div role="tablist" aria-label="Food detail tabs" className="grid grid-cols-2 gap-1 rounded-xl bg-black/5 p-1 dark:bg-[#19191f]">
              {(['portion', 'edit'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn('h-8 rounded-lg text-xs font-semibold transition-colors', activeTab === tab ? 'bg-white text-foreground shadow-sm dark:bg-[#2e3039]' : 'text-muted-foreground hover:text-foreground')}>
                  {tab === 'portion' ? 'Log Portion' : 'Edit Food'}
                </button>
              ))}
            </div>

            {activeTab === 'portion' ? (
              <div className="space-y-4">
                {unitSizeRule && portionContext.baseAmount?.unit === 'g' && (
                  <PortionUnitPicker
                    key={food.id ?? food.name}
                    rule={unitSizeRule}
                    baseGrams={portionContext.baseAmount.amount}
                    currentMultiplier={effectiveMultiplier}
                    onSelectMultiplier={setMultiplierSynced}
                  />
                )}
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Quick Portions</p>
                  <div className="flex flex-wrap gap-2">
                    {portionContext.presets.map((preset) => {
                      const isActive = Math.abs(effectiveMultiplier - preset.multiplier) < 0.01
                      return (
                        <button
                          key={`${preset.label}-${preset.multiplier}`}
                          type="button"
                          onClick={() => setMultiplierSynced(preset.multiplier)}
                          className={cn(
                            'flex flex-col items-start rounded-xl border px-3.5 py-2 text-left transition-all duration-100 active:scale-95',
                            isActive
                              ? 'border-primary bg-primary/15 text-primary'
                              : 'border-black/10 bg-white text-foreground hover:border-black/20 hover:bg-black/[0.03] dark:border-white/10 dark:bg-[#19191f] dark:hover:border-white/25 dark:hover:bg-[#23252d]'
                          )}>
                          <span className="text-xs font-semibold leading-tight">{preset.label}</span>
                          {preset.sublabel && (
                            <span className={cn('mt-0.5 text-xs font-medium leading-tight', isActive ? 'text-primary/80' : 'text-muted-foreground')}>
                              {preset.sublabel}
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Fine multiplier stepper & optional gram/ml weight input */}
                <div className={cn('grid gap-3', portionContext.baseAmount ? 'grid-cols-2' : 'grid-cols-1')}>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="portion-multiplier"
                      className="text-xs font-medium text-muted-foreground">
                      Servings (multiplier)
                    </label>
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label="Decrease portion by 0.25"
                        onClick={() => setMultiplierSynced(Math.max(0.25, effectiveMultiplier - 0.25))}
                        className="h-10 w-9 shrink-0 rounded-xl border-black/10 bg-white transition-all duration-100 hover:border-black/25 hover:bg-black/5 hover:text-red-500 active:scale-90 dark:border-white/10 dark:bg-[#19191f] dark:hover:border-white/25 dark:hover:bg-[#2a2d36] dark:hover:text-red-400">
                        <Minus className="h-3.5 w-3.5" />
                      </Button>
                      <Input
                        id="portion-multiplier"
                        type="number"
                        min="0.05"
                        step="0.05"
                        value={multiplierInput}
                        onChange={(e) => handleMultiplierChange(e.target.value)}
                        className="h-10 rounded-xl border border-black/10 bg-white px-2 text-center text-sm font-semibold tabular-nums dark:border-white/15 dark:bg-[#19191f]"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label="Increase portion by 0.25"
                        onClick={() => setMultiplierSynced(effectiveMultiplier + 0.25)}
                        className="h-10 w-9 shrink-0 rounded-xl border-black/10 bg-white transition-all duration-100 hover:border-black/25 hover:bg-black/5 hover:text-emerald-600 active:scale-90 dark:border-white/10 dark:bg-[#19191f] dark:hover:border-white/25 dark:hover:bg-[#2a2d36] dark:hover:text-emerald-400">
                        <Plus className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  {portionContext.baseAmount && (
                    <div className="space-y-1.5">
                      <label
                        htmlFor="portion-weight"
                        className="text-xs font-medium text-muted-foreground">
                        Exact amount ({portionContext.baseAmount.unit})
                      </label>
                      <Input
                        id="portion-weight"
                        type="number"
                        min="1"
                        step="1"
                        value={weightInput}
                        onChange={(e) => handleWeightChange(e.target.value)}
                        className="h-10 rounded-xl border border-black/10 bg-white px-3 text-sm font-semibold tabular-nums dark:border-white/15 dark:bg-[#19191f]"
                      />
                    </div>
                  )}
                </div>

                {/* Live scaled macro preview matching FoodCard (Calories · Protein · Carbs) */}
                <div className="rounded-xl bg-white p-3.5 dark:bg-[#19191f]">
                  <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="font-medium">Preview</span>
                    <span className="tabular-nums">{formatScaledServing(food.serving_size, effectiveMultiplier)}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-left tabular-nums">
                    {[
                      { label: 'Calories', value: `${Math.round(food.calories * effectiveMultiplier)}`, fill: Math.min(100, ((food.calories * effectiveMultiplier) / PREVIEW_BENCHMARKS.calories) * 100), color: '#FF9800' },
                      { label: 'Protein', value: `${formatMacro(food.protein * effectiveMultiplier)}g`, fill: Math.min(100, ((food.protein * effectiveMultiplier) / PREVIEW_BENCHMARKS.protein) * 100), color: '#2196F3' },
                      { label: 'Carbs', value: `${formatMacro(food.carbs * effectiveMultiplier)}g`, fill: Math.min(100, ((food.carbs * effectiveMultiplier) / PREVIEW_BENCHMARKS.carbs) * 100), color: '#4CAF50' }
                    ].map((col) => (
                      <div key={col.label} className="min-w-0 space-y-1">
                        <div className="text-sm font-semibold leading-tight text-foreground">{col.value}</div>
                        <div className="text-[11px] leading-tight text-muted-foreground">{col.label}</div>
                        <div className="h-1.5 w-full overflow-hidden rounded-[2px] bg-black/10 dark:bg-[#2e3039]">
                          <div className="h-full rounded-[2px] transition-all duration-300" style={{ width: `${col.fill.toFixed(0)}%`, backgroundColor: col.color }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-2 pt-1">
                  <Button type="button" disabled={effectiveMultiplier <= 0} onClick={handleApplyPortion} className="h-10 w-full rounded-xl font-semibold">
                    {currentCount > 0 ? `Set to ${formatPortionCount(effectiveMultiplier)}x` : `Log ${formatPortionCount(effectiveMultiplier)}x`}
                  </Button>
                  {currentCount > 0 && (
                    <Button
                      type="button"
                      variant="destructive"
                      onClick={handleRemoveFromToday}
                      className="h-9 w-full rounded-xl text-xs font-semibold">
                      Remove from Today
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <EditFoodForm
                key={`${food.id ?? food.name}-${food.name}-${food.serving_size}-${food.protein}-${food.calories}-${food.carbs}`}
                food={food}
                onUpdateFood={onUpdateFood}
                onDeleteFood={onDeleteFood}
                onSaved={() => onOpenChange(false)}
                onDeleted={() => onOpenChange(false)}
              />
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
