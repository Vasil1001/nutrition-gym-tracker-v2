'use client'

import React, { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import { PixelScaleIcon } from '@/app/components/pixel-icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  convertToImperial,
  convertToMetric,
  type ActivityLevel,
  type BiologicalSex,
  type FitnessGoal,
  type UnitSystem
} from '@/lib/nutrition-targets'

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

const ACTIVITY_OPTIONS: { value: ActivityLevel; desc: string }[] = [
  { value: 'Sedentary', desc: 'Little to no structured exercise' },
  { value: 'Moderately Active', desc: 'Regular training 3–5 days/week' },
  { value: 'Highly Active', desc: 'Intense training 6–7 days/week' }
]

const GOAL_OPTIONS: FitnessGoal[] = ['Build Muscle', 'Lose Weight', 'Maintain']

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
      <DialogContent className="overflow-hidden rounded-2xl border-0 bg-[#f4f4f5] p-0 shadow-2xl dark:bg-[#2e3039] sm:max-w-[500px] sm:rounded-2xl">
        <div className="max-h-[90vh] space-y-4 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-muted-foreground/20 hover:scrollbar-thumb-muted-foreground/30">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-center gap-2 text-center text-xl font-bold">
              <PixelScaleIcon width={18} height={18} />
              Calculate Daily Targets
            </DialogTitle>
            <DialogDescription className="text-center text-sm text-muted-foreground">
              Calculate personalized daily calorie, protein, and carb targets
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="grid gap-5 py-2">
            {formError && (
              <div
                role="alert"
                className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-400">
                {formError}
              </div>
            )}

            {/* Unit System Toggle */}
            <div className="space-y-2.5">
              <Label className="text-xs font-medium text-muted-foreground">Unit System</Label>
              <RadioGroup
                value={unitSystem}
                onValueChange={(value) => handleUnitSystemChange(value as UnitSystem)}
                className="grid grid-cols-2 gap-2">
                {[
                  { value: 'metric' as const, label: 'Metric (kg & cm)' },
                  { value: 'imperial' as const, label: 'Imperial (lbs & in)' }
                ].map((option) => (
                  <label
                    key={option.value}
                    htmlFor={`unit-${option.value}`}
                    className={`flex cursor-pointer items-center justify-center rounded-xl border px-3 py-2.5 text-center text-sm transition-colors focus-within:ring-2 focus-within:ring-primary/50 ${
                      unitSystem === option.value
                        ? 'border-primary/70 bg-primary/10 text-foreground dark:border-primary/70 dark:bg-primary/15'
                        : 'border-black/10 bg-white text-foreground hover:bg-black/[0.03] dark:border-white/15 dark:bg-[#19191f] dark:hover:bg-[#24262f]'
                    }`}>
                    <RadioGroupItem
                      value={option.value}
                      id={`unit-${option.value}`}
                      className="sr-only"
                    />
                    <span className="text-xs font-medium sm:text-sm">{option.label}</span>
                  </label>
                ))}
              </RadioGroup>
            </div>

            {/* Biological Sex selection */}
            <div className="space-y-2.5">
              <Label className="text-xs font-medium text-muted-foreground">Biological Sex</Label>
              <RadioGroup
                value={sex}
                onValueChange={(value) => setSex(value as BiologicalSex)}
                className="grid grid-cols-2 gap-2">
                {(['Male', 'Female'] as const).map((option) => (
                  <label
                    key={option}
                    htmlFor={`sex-${option.toLowerCase()}`}
                    className={`flex cursor-pointer items-center justify-center rounded-xl border px-3 py-2.5 text-center text-sm transition-colors focus-within:ring-2 focus-within:ring-primary/50 ${
                      sex === option
                        ? 'border-primary/70 bg-primary/10 text-foreground dark:border-primary/70 dark:bg-primary/15'
                        : 'border-black/10 bg-white text-foreground hover:bg-black/[0.03] dark:border-white/15 dark:bg-[#19191f] dark:hover:bg-[#24262f]'
                    }`}>
                    <RadioGroupItem
                      value={option}
                      id={`sex-${option.toLowerCase()}`}
                      className="sr-only"
                    />
                    <span className="font-medium">{option}</span>
                  </label>
                ))}
              </RadioGroup>
            </div>

            {/* Weight, Height & optional Age */}
            <div className="grid grid-cols-3 gap-3">
              <div className="grid gap-1.5">
                <Label
                  htmlFor="target-weight"
                  className="text-xs font-medium text-muted-foreground">
                  Weight ({unitSystem === 'metric' ? 'kg' : 'lbs'})
                </Label>
                <Input
                  id="target-weight"
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  min="1"
                  step="0.1"
                  required
                  placeholder={unitSystem === 'metric' ? '75' : '165'}
                  className="h-10 rounded-xl border border-black/10 bg-white px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-primary/70 focus-visible:ring-1 focus-visible:ring-primary/50 dark:border-white/15 dark:bg-[#19191f]"
                />
              </div>
              <div className="grid gap-1.5">
                <Label
                  htmlFor="target-height"
                  className="text-xs font-medium text-muted-foreground">
                  Height ({unitSystem === 'metric' ? 'cm' : 'in'})
                </Label>
                <Input
                  id="target-height"
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  min="1"
                  step="0.1"
                  required
                  placeholder={unitSystem === 'metric' ? '180' : '70'}
                  className="h-10 rounded-xl border border-black/10 bg-white px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-primary/70 focus-visible:ring-1 focus-visible:ring-primary/50 dark:border-white/15 dark:bg-[#19191f]"
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="target-age" className="text-xs font-medium text-muted-foreground">
                  Age <span className="font-normal text-muted-foreground">(opt.)</span>
                </Label>
                <Input
                  id="target-age"
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  min="13"
                  max="100"
                  placeholder="28"
                  className="h-10 rounded-xl border border-black/10 bg-white px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-primary/70 focus-visible:ring-1 focus-visible:ring-primary/50 dark:border-white/15 dark:bg-[#19191f]"
                />
              </div>
            </div>

            {/* Activity level selection */}
            <div className="space-y-2.5">
              <Label className="block text-xs font-medium text-muted-foreground">
                Activity Level
              </Label>
              <RadioGroup
                value={activityLevel}
                onValueChange={(value) => setActivityLevel(value as ActivityLevel)}
                className="space-y-2">
                {ACTIVITY_OPTIONS.map((level) => (
                  <label
                    key={level.value}
                    htmlFor={`activity-${level.value}`}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-colors focus-within:ring-2 focus-within:ring-primary/50 ${
                      activityLevel === level.value
                        ? 'border-primary/70 bg-primary/10 text-foreground dark:border-primary/70 dark:bg-primary/15'
                        : 'border-black/10 bg-white text-foreground hover:bg-black/[0.03] dark:border-white/15 dark:bg-[#19191f] dark:hover:bg-[#24262f]'
                    }`}>
                    <RadioGroupItem
                      value={level.value}
                      id={`activity-${level.value}`}
                      className="sr-only"
                    />
                    <div className="flex-1">
                      <div className="text-sm font-medium">{level.value}</div>
                      <div className="text-xs text-muted-foreground">{level.desc}</div>
                    </div>
                    {activityLevel === level.value && (
                      <Check className="h-4 w-4 shrink-0 text-primary" />
                    )}
                  </label>
                ))}
              </RadioGroup>
            </div>

            {/* Fitness goal selection */}
            <div className="space-y-2.5">
              <Label className="block text-xs font-medium text-muted-foreground">
                Fitness Goal
              </Label>
              <RadioGroup
                value={fitnessGoal}
                onValueChange={(value) => setFitnessGoal(value as FitnessGoal)}
                className="grid grid-cols-3 gap-2">
                {GOAL_OPTIONS.map((goal) => (
                  <label
                    key={goal}
                    htmlFor={`goal-${goal}`}
                    className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border p-3 text-center text-xs font-medium transition-colors focus-within:ring-2 focus-within:ring-primary/50 sm:text-sm ${
                      fitnessGoal === goal
                        ? 'border-primary/70 bg-primary/10 text-foreground dark:border-primary/70 dark:bg-primary/15'
                        : 'border-black/10 bg-white text-foreground hover:bg-black/[0.03] dark:border-white/15 dark:bg-[#19191f] dark:hover:bg-[#24262f]'
                    }`}>
                    <RadioGroupItem value={goal} id={`goal-${goal}`} className="sr-only" />
                    <span>{goal}</span>
                  </label>
                ))}
              </RadioGroup>
            </div>

            <Button type="submit" className="mt-2 h-10 w-full rounded-xl font-semibold">
              Calculate Your Targets
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default TargetsModal
