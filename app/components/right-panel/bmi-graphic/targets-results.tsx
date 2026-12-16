'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog'
import { SavedTargets } from '@/lib/types'
import { CalculatedNutritionTargets, toSavedTargets } from '@/lib/nutrition-targets'

type TargetsResultsProps = {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  results: CalculatedNutritionTargets
  onSaveTargets: (targets: SavedTargets) => void
  onStartOver: () => void
}

function TargetsResults({
  isOpen,
  onOpenChange,
  results,
  onSaveTargets,
  onStartOver
}: TargetsResultsProps) {
  const {
    bmi,
    bmiPosition,
    bmiStatus,
    underweightMax,
    normalMax,
    overweightMax,
    calorieTarget,
    proteinTarget,
    carbsTarget
  } = results

  const handleSaveTargets = () => {
    onSaveTargets(toSavedTargets(results))
    onOpenChange(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto py-6 sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-center text-xl font-bold">
            Your Calculated Targets
          </DialogTitle>
          <p className="text-center text-sm text-muted-foreground">
            Mifflin-St Jeor recommendation based on your profile
          </p>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* BMI Scale */}
          <div className="pt-5">
            <div className="relative h-3 w-full rounded-full">
              <div className="flex h-full w-full overflow-hidden rounded-full">
                <div className="h-full bg-blue-500" style={{ width: `${underweightMax}%` }} />
                <div
                  className="h-full bg-emerald-500"
                  style={{ width: `${normalMax - underweightMax}%` }}
                />
                <div
                  className="h-full bg-orange-500"
                  style={{ width: `${overweightMax - normalMax}%` }}
                />
                <div
                  className="h-full bg-red-500"
                  style={{ width: `${100 - overweightMax}%` }}
                />
              </div>

              {/* BMI Indicator */}
              <div
                className="absolute top-1/2 h-5 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground shadow-sm ring-2 ring-background"
                style={{ left: `${bmiPosition}%` }}>
                <div
                  className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-bold tabular-nums"
                  style={{ color: bmiStatus.color }}>
                  {bmi.toFixed(1)}
                </div>
              </div>
            </div>

            <div className="mt-2 flex w-full justify-between text-xs text-muted-foreground">
              <span>Under</span>
              <span>Normal</span>
              <span>Over</span>
              <span>Obese</span>
            </div>
          </div>

          {/* Macro & BMI Breakdown */}
          <div className="space-y-3 rounded-xl border border-border bg-card/40 p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="font-medium text-muted-foreground">BMI</span>
              <span className="font-semibold tabular-nums" style={{ color: bmiStatus.color }}>
                {bmi.toFixed(1)} · {bmiStatus.status}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-border/60 pt-2.5">
              <span className="flex items-center gap-2 font-medium text-muted-foreground">
                <span className="h-2 w-2 rounded-full bg-[#FF9800]" />
                Daily Calories
              </span>
              <span className="font-semibold tabular-nums">
                {calorieTarget.toLocaleString()} kcal
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 font-medium text-muted-foreground">
                <span className="h-2 w-2 rounded-full bg-[#2196F3]" />
                Daily Protein
              </span>
              <span className="font-semibold tabular-nums">{proteinTarget} g</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 font-medium text-muted-foreground">
                <span className="h-2 w-2 rounded-full bg-[#4CAF50]" />
                Daily Carbs
              </span>
              <span className="font-semibold tabular-nums">{carbsTarget} g</span>
            </div>
          </div>
        </div>

        <DialogFooter className="flex flex-col gap-2 sm:flex-row sm:justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={onStartOver}
            className="w-full sm:w-auto">
            Start Over
          </Button>
          <Button type="button" onClick={handleSaveTargets} className="w-full sm:w-auto">
            Save Targets
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default TargetsResults
