'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog'
import { SavedTargets } from '@/lib/types'
import { CalculatedNutritionTargets, toSavedTargets } from '@/lib/nutrition-targets'

type TargetsResultsProps = {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  results: CalculatedNutritionTargets
  onSaveTargets: (targets: SavedTargets) => void
  onStartOver: () => void
  onDiscard?: () => void
}

function TargetsResults({
  isOpen,
  onOpenChange,
  results,
  onSaveTargets,
  onStartOver,
  onDiscard
}: TargetsResultsProps) {
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false)
  const {
    bmi,
    bmiPosition,
    bmiStatus,
    underweightMax,
    normalMax,
    overweightMax,
    tdee,
    calorieTarget,
    calorieAdjustment,
    fitnessGoal,
    activityLevel,
    proteinTarget,
    carbsTarget,
    fatTarget
  } = results

  const adjustmentLabel =
    fitnessGoal === 'Lose Weight' && calorieAdjustment >= 0
      ? 'Min. safe floor'
      : calorieAdjustment > 0
        ? `+${calorieAdjustment} kcal/day`
        : calorieAdjustment < 0
          ? `${calorieAdjustment} kcal/day`
          : 'Maintenance'

  const compactAdjustmentLabel =
    fitnessGoal === 'Lose Weight' && calorieAdjustment >= 0
      ? 'Min. floor'
      : calorieAdjustment > 0
        ? `+${calorieAdjustment} kcal`
        : calorieAdjustment < 0
          ? `${calorieAdjustment} kcal`
          : 'Maintenance'

  const handleSaveTargets = () => {
    onSaveTargets(toSavedTargets(results))
    setShowDiscardConfirm(false)
    onOpenChange(false)
  }

  const handleDialogOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setShowDiscardConfirm(true)
      return
    }
    onOpenChange(true)
  }

  const handleStartOverClick = () => {
    setShowDiscardConfirm(false)
    onStartOver()
  }

  const handleConfirmDiscard = () => {
    setShowDiscardConfirm(false)
    onDiscard?.()
    onOpenChange(false)
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={handleDialogOpenChange}>
      <DialogContent className="overflow-hidden rounded-2xl border-0 bg-[#f4f4f5] p-0 shadow-2xl dark:bg-[#2e3039] sm:max-w-[500px] sm:rounded-2xl">
        <div className="max-h-[90vh] space-y-4 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-muted-foreground/20 hover:scrollbar-thumb-muted-foreground/30">
          <DialogHeader className="items-center space-y-2">
            <DialogTitle className="text-center text-xl font-bold">
              Your Calculated Targets
            </DialogTitle>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold text-foreground dark:bg-primary/15">
              <span>{fitnessGoal}</span>
              <span className="text-muted-foreground">·</span>
              <span className="tabular-nums text-primary">{adjustmentLabel}</span>
            </div>
            <DialogDescription className="text-center text-xs text-muted-foreground">
              {activityLevel} · Daily plan based on your profile
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-2">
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
                  className="absolute top-1/2 h-5 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground shadow-sm ring-2 ring-[#f4f4f5] dark:ring-[#2e3039]"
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
            <div className="space-y-3 rounded-xl border border-black/10 bg-white p-4 text-sm dark:border-white/15 dark:bg-[#19191f]">
              <div className="flex items-center justify-between">
                <span className="font-medium text-muted-foreground">Goal</span>
                <span className="font-semibold tabular-nums">
                  {fitnessGoal}{' '}
                  <span className="text-xs font-normal text-muted-foreground">
                    ({compactAdjustmentLabel})
                  </span>
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-medium text-muted-foreground">Maintenance (TDEE)</span>
                <span className="font-semibold tabular-nums">{tdee.toLocaleString()} kcal</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-medium text-muted-foreground">BMI</span>
                <span className="font-semibold tabular-nums" style={{ color: bmiStatus.color }}>
                  {bmi.toFixed(1)} · {bmiStatus.status}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-black/10 pt-2.5 dark:border-white/10">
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

            <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
              Calculated from your profile &amp; activity level (includes ~{fatTarget}g fat reserve).
              Adjust ±150–200 kcal after 2 weeks based on your weight trend.
            </p>
          </div>

          <DialogFooter className="flex flex-col gap-2 sm:flex-row sm:justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={handleStartOverClick}
              className="h-10 w-full rounded-xl border-black/10 bg-white font-medium hover:border-black/25 hover:bg-white dark:border-white/15 dark:bg-[#19191f] dark:hover:border-white/30 dark:hover:bg-[#111116] sm:w-auto">
              Start Over
            </Button>
            <Button
              type="button"
              onClick={handleSaveTargets}
              className="h-10 w-full rounded-xl font-semibold sm:w-auto">
              Save Targets
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>

      <AlertDialog open={showDiscardConfirm} onOpenChange={setShowDiscardConfirm}>
        <AlertDialogContent className="border-0 bg-[#f4f4f5] shadow-2xl dark:bg-[#2e3039] sm:max-w-[420px] sm:rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Discard unsaved targets?</AlertDialogTitle>
            <AlertDialogDescription>
              You haven&apos;t saved your new daily targets yet. Closing now will discard these
              changes and keep your previous Daily Goals.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl border-black/10 bg-white hover:border-black/25 hover:bg-white dark:border-white/15 dark:bg-[#19191f] dark:hover:border-white/30 dark:hover:bg-[#111116]">
              Keep Reviewing
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDiscard}
              className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Discard
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

export default TargetsResults
