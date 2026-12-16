'use client'

import { useMemo, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { useAuth } from '@/app/context/AuthContext'
import { getBmiStatus, calculateBmiPosition, getBmiRangePositions } from '@/lib/bmi-utils'
import { SavedTargets } from '@/lib/types'
import { cn } from '@/lib/utils'
import BMITargetsManager from './bmi-graphic/bmi-targets-manager'

interface NutritionGoalsCardProps {
  savedTargets: SavedTargets
  onGoalsUpdate: (targets: SavedTargets) => void
}

function resolveBmiColor(bmi: number, storedColor?: string): string {
  if (storedColor && (storedColor.startsWith('#') || storedColor.startsWith('rgb'))) {
    return storedColor
  }
  return getBmiStatus(bmi).color
}

export default function BMIDailyGoals({ savedTargets, onGoalsUpdate }: NutritionGoalsCardProps) {
  const { session } = useAuth()
  const [isExpanded, setIsExpanded] = useState(false)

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

  const caloriesTarget = Math.round(savedTargets.calories.target)
  const proteinTarget = Math.round(savedTargets.protein.target)
  const carbsTarget = Math.round(savedTargets.carbs.target)

  const nutrients = [
    { key: 'calories', label: 'Calories', value: `${caloriesTarget.toLocaleString()}`, color: '#FF9800' },
    { key: 'protein', label: 'Protein', value: `${proteinTarget}g`, color: '#2196F3' },
    { key: 'carbs', label: 'Carbs', value: `${carbsTarget}g`, color: '#4CAF50' }
  ]

  return (
    <Card className="overflow-hidden border-black/10 bg-[#f4f4f5] dark:border-white/[0.08] dark:bg-[#1c1d24]">
      {/* Always-visible compact 1-line summary header with click/tap expand */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          aria-controls="daily-goals-details"
          className="flex min-w-0 flex-1 items-center gap-2 text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-ring">
          <ChevronDown
            className={cn(
              'h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200',
              isExpanded && 'rotate-180 text-foreground'
            )}
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold tracking-tight text-foreground">
                Daily Goals
              </span>
              {bmiData.bmi > 0 && (
                <span
                  className="text-[11px] font-medium tabular-nums"
                  style={{ color: bmiData.bmiStatus.color }}>
                  BMI {bmiData.bmi.toFixed(1)}
                </span>
              )}
            </div>
            <p className="truncate text-xs tabular-nums text-muted-foreground">
              {caloriesTarget.toLocaleString()} cal · {proteinTarget}g P · {carbsTarget}g C
            </p>
          </div>
        </button>

        {session && (
          <div className="shrink-0">
            <BMITargetsManager savedTargets={savedTargets} onSaveTargets={onGoalsUpdate} />
          </div>
        )}
      </div>

      {/* Click-to-expand details + BMI scale (touch & desktop friendly) */}
      {isExpanded && (
        <CardContent
          id="daily-goals-details"
          className="border-t border-black/10 px-3.5 pb-4 pt-3 dark:border-white/[0.07]">
          <div className="grid grid-cols-3 gap-2">
            {nutrients.map(({ key, label, value, color }) => (
              <div
                key={key}
                className="flex flex-col items-center gap-0.5 rounded-lg border border-black/5 bg-white/70 p-2 text-center dark:border-white/[0.06] dark:bg-[#13141a]">
                <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
                  {label}
                </span>
                <span className="text-sm font-semibold tabular-nums text-foreground">{value}</span>
              </div>
            ))}
          </div>

          {bmiData.bmi > 0 ? (
            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Body Mass Index</span>
                <span
                  className="font-semibold tabular-nums"
                  style={{ color: bmiData.bmiStatus.color }}>
                  {bmiData.bmi.toFixed(1)} · {bmiData.bmiStatus.status}
                </span>
              </div>
              <div className="relative h-2.5 w-full rounded-full">
                <div className="flex h-full w-full overflow-hidden rounded-full">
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
            </div>
          ) : (
            <p className="mt-3 text-center text-xs text-muted-foreground">
              Click Edit to calculate your personalized Mifflin-St Jeor targets &amp; BMI.
            </p>
          )}
        </CardContent>
      )}
    </Card>
  )
}
