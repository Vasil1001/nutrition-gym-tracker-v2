'use client'

import React, { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import type {
  ActivityLevel,
  BiologicalSex,
  FitnessGoal,
  UnitSystem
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
    if (initialValues.sex) setSex(initialValues.sex)

    if (nextUnit === 'imperial' && initialValues.weightLbs) {
      setWeight(String(Math.round(initialValues.weightLbs)))
    } else if (initialValues.weightKg) {
      setWeight(String(Math.round(initialValues.weightKg)))
    }

    if (nextUnit === 'imperial' && initialValues.heightInches) {
      setHeight(String(Math.round(initialValues.heightInches)))
    } else if (initialValues.heightCm) {
      setHeight(String(Math.round(initialValues.heightCm)))
    }

    if (initialValues.age) setAge(String(initialValues.age))
    if (initialValues.activityLevel) setActivityLevel(initialValues.activityLevel)
    if (initialValues.fitnessGoal) setFitnessGoal(initialValues.fitnessGoal)
    setFormError(null)
  }, [isOpen, initialValues])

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
      <DialogContent className="max-h-[90vh] overflow-y-auto py-6 sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-center text-xl font-bold">
            Calculate Daily Targets
          </DialogTitle>
          <p className="text-center text-sm text-muted-foreground">
            Powered by the Mifflin-St Jeor equation for accurate macro targets
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-5 py-3">
          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-400">
              {formError}
            </div>
          )}

          {/* Unit System Toggle */}
          <div className="space-y-2.5">
            <Label className="text-sm font-medium">Unit System</Label>
            <RadioGroup
              value={unitSystem}
              onValueChange={(value) => setUnitSystem(value as UnitSystem)}
              className="grid grid-cols-2 gap-2">
              {[
                { value: 'metric' as const, label: 'Metric (kg & cm)' },
                { value: 'imperial' as const, label: 'Imperial (lbs & in)' }
              ].map((option) => (
                <label
                  key={option.value}
                  htmlFor={`unit-${option.value}`}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg border p-2.5 text-sm transition-colors hover:bg-accent/50 ${
                    unitSystem === option.value
                      ? 'border-primary/60 bg-primary/10'
                      : 'border-border'
                  }`}>
                  <RadioGroupItem value={option.value} id={`unit-${option.value}`} />
                  <span className="text-xs font-medium sm:text-sm">{option.label}</span>
                </label>
              ))}
            </RadioGroup>
          </div>

          {/* Biological Sex selection */}
          <div className="space-y-2.5">
            <Label className="text-sm font-medium">Biological Sex</Label>
            <RadioGroup
              value={sex}
              onValueChange={(value) => setSex(value as BiologicalSex)}
              className="grid grid-cols-2 gap-2">
              {(['Male', 'Female'] as const).map((option) => (
                <label
                  key={option}
                  htmlFor={`sex-${option.toLowerCase()}`}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg border p-2.5 text-sm transition-colors hover:bg-accent/50 ${
                    sex === option ? 'border-primary/60 bg-primary/10' : 'border-border'
                  }`}>
                  <RadioGroupItem value={option} id={`sex-${option.toLowerCase()}`} />
                  <span className="font-medium">{option}</span>
                </label>
              ))}
            </RadioGroup>
          </div>

          {/* Weight, Height & optional Age */}
          <div className="grid grid-cols-3 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="target-weight" className="text-xs font-medium sm:text-sm">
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
                className="rounded-md border border-border bg-background/50 shadow-sm"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="target-height" className="text-xs font-medium sm:text-sm">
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
                className="rounded-md border border-border bg-background/50 shadow-sm"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="target-age" className="text-xs font-medium sm:text-sm">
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
                className="rounded-md border border-border bg-background/50 shadow-sm"
              />
            </div>
          </div>

          {/* Activity level selection */}
          <div className="space-y-2.5">
            <Label className="block text-sm font-medium">Activity Level</Label>
            <RadioGroup
              value={activityLevel}
              onValueChange={(value) => setActivityLevel(value as ActivityLevel)}
              className="space-y-2">
              {ACTIVITY_OPTIONS.map((level) => (
                <label
                  key={level.value}
                  htmlFor={`activity-${level.value}`}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border p-2.5 transition-colors hover:bg-accent/50 ${
                    activityLevel === level.value
                      ? 'border-primary/60 bg-primary/10'
                      : 'border-border'
                  }`}>
                  <RadioGroupItem value={level.value} id={`activity-${level.value}`} />
                  <div className="flex-1">
                    <div className="text-sm font-medium">{level.value}</div>
                    <div className="text-xs text-muted-foreground">{level.desc}</div>
                  </div>
                </label>
              ))}
            </RadioGroup>
          </div>

          {/* Fitness goal selection */}
          <div className="space-y-2.5">
            <Label className="block text-sm font-medium">Fitness Goal</Label>
            <RadioGroup
              value={fitnessGoal}
              onValueChange={(value) => setFitnessGoal(value as FitnessGoal)}
              className="grid grid-cols-3 gap-2">
              {GOAL_OPTIONS.map((goal) => (
                <label
                  key={goal}
                  htmlFor={`goal-${goal}`}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border p-3 text-center text-xs font-medium transition-colors hover:bg-accent/50 sm:text-sm ${
                    fitnessGoal === goal ? 'border-primary/60 bg-primary/10' : 'border-border'
                  }`}>
                  <RadioGroupItem value={goal} id={`goal-${goal}`} className="sr-only" />
                  <span>{goal}</span>
                </label>
              ))}
            </RadioGroup>
          </div>

          <Button type="submit" className="mt-2 w-full">
            Calculate Your Targets
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default TargetsModal
