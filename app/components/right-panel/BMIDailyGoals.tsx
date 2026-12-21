'use client'

import { useMemo, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { useAuth } from '@/app/context/AuthContext'
import { getBmiStatus, calculateBmiPosition, getBmiRangePositions } from '@/lib/bmi-utils'
import type { CueMacroTab } from '@/lib/nutrition-cues'
import { Food, SavedTargets } from '@/lib/types'
import { cn } from '@/lib/utils'
import {
  PixelCarbIcon,
  PixelFlameIcon,
  PixelProteinIcon,
  PixelTargetIcon
} from '@/app/components/pixel-icons'
import BMITargetsManager from './bmi-graphic/bmi-targets-manager'
import MacroVisualGuideModal from './macro-visual-guide-modal'

interface NutritionGoalsCardProps {
  savedTargets: SavedTargets
  onGoalsUpdate: (targets: SavedTargets) => void
  totals?: { calories: number; protein: number; carbs: number }
  foods?: Food[]
  onAddFood?: (food: Food) => void
  children?: React.ReactNode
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
  children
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

  const summaryPills: { key: CueMacroTab; label: string }[] = [
    { key: 'calories', label: `${caloriesTarget.toLocaleString()} cal` },
    { key: 'protein', label: `${proteinTarget}g protein` },
    { key: 'carbs', label: `${carbsTarget}g carbs` }
  ]

  return (
    <Card className="overflow-hidden">
      <div className="px-3.5 py-3">
        {/* Row 1: Toggle header + Edit/Set Targets button */}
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
              <span className="whitespace-nowrap text-sm font-semibold tracking-tight text-foreground">
                Daily Goals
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
              <span className="whitespace-nowrap text-sm font-semibold tracking-tight text-foreground">
                Daily Goals
              </span>
            </div>
          )}

          {session && (
            <div className="shrink-0">
              <BMITargetsManager savedTargets={savedTargets} onSaveTargets={onGoalsUpdate} />
            </div>
          )}
        </div>

        {/* Row 2: 2-on-row-1 + 3rd centered below on smaller/split screens, 3-across on xl */}
        <div className="mt-2.5 grid grid-cols-2 gap-1.5 xl:grid-cols-3">
          {summaryPills.map((pill, index) => (
            <button
              key={pill.key}
              type="button"
              onClick={() => {
                setGuideTab(pill.key)
                setIsGuideOpen(true)
              }}
              title="Click to see what this looks like in real food"
              className={cn(
                'flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-transparent bg-black/5 px-2 py-1 text-center text-xs font-medium tabular-nums text-foreground transition-colors hover:border-black/15 hover:bg-black/10 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring dark:bg-[#19191f] dark:hover:border-white/20 dark:hover:bg-[#24262f]',
                index === 2 && 'col-span-2 xl:col-span-1'
              )}>
              {pill.key === 'calories' ? (
                <PixelFlameIcon width={11} height={12} className="animate-gram-flame" />
              ) : pill.key === 'protein' ? (
                <PixelProteinIcon width={12} height={12} className="animate-gram-float" />
              ) : (
                <PixelCarbIcon width={12} height={12} className="animate-gram-sway" />
              )}
              <span className="whitespace-nowrap">{pill.label}</span>
            </button>
          ))}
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

      {/* Animated click-to-expand BMI bar */}
      {hasBmi && (
        <div
          id="daily-goals-details"
          className={cn(
            'grid transition-[grid-template-rows,opacity] duration-200 ease-out',
            isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          )}>
          <div className="overflow-hidden">
            <CardContent className="border-t border-black/10 px-3.5 pb-4 pt-3 dark:border-white/10">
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

      {children}
    </Card>
  )
}
