'use client'

import React, { useEffect, useState } from 'react'
import { PixelScaleIcon } from '@/app/components/pixel-icons'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import {
  convertToImperial,
  convertToMetric,
  type ActivityLevel,
  type BiologicalSex,
  type FitnessGoal,
  type UnitSystem
} from '@/lib/nutrition-targets'
import { TargetsModalFields } from './targets-modal-fields'

export interface TargetsFormValues {
  sex: BiologicalSex
  weight: number
  height: number
  age?: number
  activityLevel: ActivityLevel
  fitnessGoal: FitnessGoal
  unitSystem: UnitSystem
  weightKg?: number
  heightCm?: number
  weightLbs?: number
  heightInches?: number
}

type TargetsModalProps = {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: TargetsFormValues) => void
  initialValues?: Partial<TargetsFormValues>
}

function TargetsModal({ isOpen, onOpenChange, onSubmit, initialValues }: TargetsModalProps) {
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('metric')
  const [sex, setSex] = useState<BiologicalSex | ''>('')
  const [weight, setWeight] = useState('')
  const [height, setHeight] = useState('')
  const [age, setAge] = useState('')
  const [activityLevel, setActivityLevel] = useState<ActivityLevel | ''>('')
  const [fitnessGoal, setFitnessGoal] = useState<FitnessGoal | ''>('')
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    if (!isOpen || !initialValues) return

    const nextUnit = initialValues.unitSystem ?? 'metric'
    setUnitSystem(nextUnit)
    setSex(initialValues.sex ?? '')

    if (nextUnit === 'imperial') {
      if (initialValues.weightLbs) {
        setWeight(String(Math.round(initialValues.weightLbs)))
      } else if (initialValues.weightKg) {
        const { weightLbs } = convertToImperial(
          initialValues.weightKg,
          initialValues.heightCm || 170
        )
        setWeight(String(Math.round(weightLbs)))
      } else {
        setWeight('')
      }

      if (initialValues.heightInches) {
        setHeight(String(Math.round(initialValues.heightInches)))
      } else if (initialValues.heightCm) {
        const { heightInches } = convertToImperial(
          initialValues.weightKg || 70,
          initialValues.heightCm
        )
        setHeight(String(Math.round(heightInches)))
      } else {
        setHeight('')
      }
    } else {
      setWeight(initialValues.weightKg ? String(Math.round(initialValues.weightKg)) : '')
      setHeight(initialValues.heightCm ? String(Math.round(initialValues.heightCm)) : '')
    }

    setAge(initialValues.age ? String(initialValues.age) : '')
    setActivityLevel(initialValues.activityLevel ?? '')
    setFitnessGoal(initialValues.fitnessGoal ?? '')
    setFormError(null)
  }, [isOpen, initialValues])

  const handleUnitSystemChange = (nextUnit: UnitSystem) => {
    if (nextUnit === unitSystem) return

    const parsedWeight = Number(weight)
    const parsedHeight = Number(height)

    if (nextUnit === 'imperial') {
      if (weight.trim() !== '' && Number.isFinite(parsedWeight) && parsedWeight > 0) {
        const { weightLbs } = convertToImperial(parsedWeight, 170)
        setWeight(String(Math.round(weightLbs)))
      }
      if (height.trim() !== '' && Number.isFinite(parsedHeight) && parsedHeight > 0) {
        const { heightInches } = convertToImperial(70, parsedHeight)
        setHeight(String(Math.round(heightInches)))
      }
    } else {
      if (weight.trim() !== '' && Number.isFinite(parsedWeight) && parsedWeight > 0) {
        const { weightKg } = convertToMetric(parsedWeight, 70, 'imperial')
        setWeight(String(Math.round(weightKg)))
      }
      if (height.trim() !== '' && Number.isFinite(parsedHeight) && parsedHeight > 0) {
        const { heightCm } = convertToMetric(150, parsedHeight, 'imperial')
        setHeight(String(Math.round(heightCm)))
      }
    }

    setUnitSystem(nextUnit)
    setFormError(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const parsedWeight = Number(weight)
    const parsedHeight = Number(height)
    const parsedAge = age.trim() === '' ? undefined : Number(age)

    if (
      !sex ||
      !Number.isFinite(parsedWeight) ||
      parsedWeight <= 0 ||
      !Number.isFinite(parsedHeight) ||
      parsedHeight <= 0 ||
      !activityLevel ||
      !fitnessGoal
    ) {
      setFormError('Please select your sex, activity level, goal, and enter valid measurements.')
      return
    }

    const minWeight = unitSystem === 'metric' ? 25 : 55
    const maxWeight = unitSystem === 'metric' ? 300 : 660
    const minHeight = unitSystem === 'metric' ? 100 : 40
    const maxHeight = unitSystem === 'metric' ? 250 : 98

    if (
      parsedWeight < minWeight ||
      parsedWeight > maxWeight ||
      parsedHeight < minHeight ||
      parsedHeight > maxHeight
    ) {
      setFormError(
        unitSystem === 'metric'
          ? 'Please enter realistic measurements (25–300 kg and 100–250 cm).'
          : 'Please enter realistic measurements (55–660 lbs and 40–98 in).'
      )
      return
    }

    if (parsedAge !== undefined && (!Number.isFinite(parsedAge) || parsedAge < 13 || parsedAge > 100)) {
      setFormError('Please enter a valid age between 13 and 100, or leave it blank.')
      return
    }

    setFormError(null)
    onSubmit({
      sex,
      weight: parsedWeight,
      height: parsedHeight,
      age: parsedAge,
      activityLevel,
      fitnessGoal,
      unitSystem
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden rounded-lg border border-hairline bg-surface p-0 shadow-2xl dark:bg-surface-inset sm:max-w-[500px] sm:rounded-lg">
        <div className="max-h-[90vh] space-y-4 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-muted-foreground/20 hover:scrollbar-thumb-muted-foreground/30">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-center gap-2 text-center font-mono text-base font-semibold uppercase tracking-wider">
              <PixelScaleIcon width={18} height={18} />
              Set macro targets
            </DialogTitle>
            <DialogDescription className="text-center text-sm text-muted-foreground">
              Personalized calorie, protein and carb goals · takes 20s
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="grid gap-5 py-2">
            {formError && (
              <div
                role="alert"
                className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-400">
                {formError}
              </div>
            )}

            <TargetsModalFields
              unitSystem={unitSystem}
              sex={sex}
              weight={weight}
              height={height}
              age={age}
              activityLevel={activityLevel}
              fitnessGoal={fitnessGoal}
              onUnitSystemChange={handleUnitSystemChange}
              onSexChange={setSex}
              onWeightChange={setWeight}
              onHeightChange={setHeight}
              onAgeChange={setAge}
              onActivityChange={setActivityLevel}
              onGoalChange={setFitnessGoal}
            />

            <Button
              type="submit"
              className="mt-2 h-11 w-full rounded-lg border border-brand-lime/40 bg-brand-lime/15 font-mono text-sm font-semibold uppercase tracking-wider text-emerald-700 shadow-none hover:border-brand-lime/70 hover:bg-brand-lime/25 dark:text-white">
              Calculate targets
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default TargetsModal
