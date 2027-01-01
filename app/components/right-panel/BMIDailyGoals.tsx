'use client'

import { useMemo, useState } from 'react'
import { ChevronDown, Maximize2 } from 'lucide-react'
import { CardContent } from '@/components/ui/card'
import { useAuth } from '@/app/context/AuthContext'
import { getBmiStatus, calculateBmiPosition, getBmiRangePositions } from '@/lib/bmi-utils'
import type { CueMacroTab } from '@/lib/nutrition-cues'
import { Food, SavedTargets } from '@/lib/types'
import { cn } from '@/lib/utils'
import { PixelScaleIcon, PixelTargetIcon } from '@/app/components/pixel-icons'
import BMITargetsManager from './bmi-graphic/bmi-targets-manager'
import MacroVisualGuideModal from './macro-visual-guide-modal'

interface NutritionGoalsCardProps {
  savedTargets: SavedTargets
  onGoalsUpdate: (targets: SavedTargets) => void
  totals?: { calories: number; protein: number; carbs: number }
  foods?: Food[]
  onAddFood?: (food: Food) => void
  selectedCount?: number
  onExpandSelected?: () => void
}

function resolveBmiColor(bmi: number, storedColor?: string): string {
  if (storedColor && (storedColor.startsWith('#') || storedColor.startsWith('rgb'))) {
    return storedColor
  }
  return getBmiStatus(bmi).color
}

export default function BMIDailyGoals({
  savedTargets,
  onGoalsUpdate,
  totals,
  foods,
  onAddFood,
  selectedCount = 0,
  onExpandSelected
}: NutritionGoalsCardProps) {
  const { session } = useAuth()
  const [isExpanded, setIsExpanded] = useState(false)
  const [isGuideOpen, setIsGuideOpen] = useState(false)
  const [guideTab, setGuideTab] = useState<CueMacroTab>('calories')

  const bmiData = useMemo(() => {
    const { underweightMax, normalMax, overweightMax } = getBmiRangePositions()
    const bmi = savedTargets.bmi || 0
    const statusObj = bmi ? getBmiStatus(bmi) : { status: '', color: '' }

    return {
      bmi,
      bmiPosition: bmi ? savedTargets.bmiPosition ?? calculateBmiPosition(bmi) : 0,
      bmiStatus: {
        status: savedTargets.bmiStatus?.status || statusObj.status,
        color: bmi ? resolveBmiColor(bmi, savedTargets.bmiStatus?.color) : ''
      },
      underweightMax: savedTargets.underweightMax || underweightMax,
      normalMax: savedTargets.normalMax || normalMax,
      overweightMax: savedTargets.overweightMax || overweightMax
    }
  }, [savedTargets])

  const hasBmi = bmiData.bmi > 0
  const caloriesTarget = Math.round(savedTargets.calories.target)
  const proteinTarget = Math.round(savedTargets.protein.target)
  const carbsTarget = Math.round(savedTargets.carbs.target)

  return (
    <div className="shrink-0 border-b border-black/10 dark:border-white/[0.08]">
      <div className="px-2.5 py-2">
        <div className="flex items-center justify-between gap-2">
          {hasBmi ? (
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              aria-expanded={isExpanded}
              aria-controls="daily-goals-details"
              className="flex min-w-0 flex-1 items-center gap-1.5 text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-ring">
              <ChevronDown
                className={cn(
                  'h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200',
                  isExpanded && 'rotate-180 text-foreground'
                )}
              />
              <PixelTargetIcon width={13} height={13} />
              <span className="whitespace-nowrap text-xs font-semibold tracking-tight text-foreground sm:text-sm">
                Today ({selectedCount})
              </span>
              <span
                className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-black/5 px-2 py-0.5 text-[11px] font-medium tabular-nums leading-tight dark:bg-[#19191f]"
                style={{ color: bmiData.bmiStatus.color }}>
                BMI {bmiData.bmi.toFixed(1)}
              </span>
            </button>
          ) : (
            <div className="flex min-w-0 flex-1 items-center gap-1.5">
              <PixelTargetIcon width={13} height={13} />
              <span className="whitespace-nowrap text-xs font-semibold tracking-tight text-foreground sm:text-sm">
                Today ({selectedCount})
              </span>
            </div>
          )}

          <div className="flex shrink-0 items-center gap-1.5">
            {selectedCount > 0 && onExpandSelected && (
              <button
                type="button"
                aria-label="Expand selected foods"
                title="Expand selected foods"
                onClick={onExpandSelected}
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-black/5 bg-white/80 text-muted-foreground transition-colors hover:border-black/15 hover:bg-white hover:text-foreground dark:border-transparent dark:bg-[#19191f] dark:hover:border-white/15 dark:hover:bg-[#111116]">
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setGuideTab('calories')
                setIsGuideOpen(true)
              }}
              title="See what your daily calorie, protein, and carb targets look like in real food"
              className="group inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-black/5 bg-white/80 px-2 py-1 text-xs font-medium text-foreground transition-colors hover:border-black/15 hover:bg-white dark:border-transparent dark:bg-[#19191f] dark:hover:border-white/15 dark:hover:bg-[#111116] sm:px-2.5 sm:py-1.5">
              <PixelScaleIcon width={12} height={12} />
              <span>Guide</span>
            </button>
            {session && (
              <BMITargetsManager savedTargets={savedTargets} onSaveTargets={onGoalsUpdate} />
            )}
          </div>
        </div>
      </div>

      <MacroVisualGuideModal
        isOpen={isGuideOpen}
        onOpenChange={setIsGuideOpen}
        activeTab={guideTab}
        onTabChange={setGuideTab}
        targets={{
          calories: caloriesTarget,
          protein: proteinTarget,
          carbs: carbsTarget
        }}
        totals={totals}
        foods={foods}
        onAddFood={onAddFood}
      />

      {hasBmi && (
        <div
          id="daily-goals-details"
          className={cn(
            'grid transition-[grid-template-rows,opacity] duration-200 ease-out',
            isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          )}>
          <div className="overflow-hidden">
            <CardContent className="border-t border-black/10 px-3.5 pb-3.5 pt-3 dark:border-white/10">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Body Mass Index</span>
                <span
                  className="font-semibold tabular-nums"
                  style={{ color: bmiData.bmiStatus.color }}>
                  {bmiData.bmi.toFixed(1)} · {bmiData.bmiStatus.status}
                </span>
              </div>
              <div className="relative h-2.5 w-full rounded-[2px]">
                <div className="flex h-full w-full overflow-hidden rounded-[2px]">
                  <div
                    className="h-full bg-blue-500"
                    style={{ width: `${bmiData.underweightMax}%` }}
                  />
                  <div
                    className="h-full bg-emerald-500"
                    style={{ width: `${bmiData.normalMax - bmiData.underweightMax}%` }}
                  />
                  <div
                    className="h-full bg-orange-500"
                    style={{ width: `${bmiData.overweightMax - bmiData.normalMax}%` }}
                  />
                  <div
                    className="h-full bg-red-500"
                    style={{ width: `${100 - bmiData.overweightMax}%` }}
                  />
                </div>
                <div
                  className="absolute top-1/2 h-4 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground shadow-sm ring-2 ring-background"
                  style={{ left: `${bmiData.bmiPosition}%` }}
                />
              </div>
              <div className="mt-1.5 flex justify-between text-[10px] text-muted-foreground">
                <span>Under</span>
                <span>Normal</span>
                <span>Over</span>
                <span>Obese</span>
              </div>
            </CardContent>
          </div>
        </div>
      )}
    </div>
  )
}
