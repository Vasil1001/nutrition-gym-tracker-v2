'use client'

import { Check } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import type {
  ActivityLevel,
  BiologicalSex,
  FitnessGoal,
  UnitSystem
} from '@/lib/nutrition-targets'

const ACTIVITY_OPTIONS: { value: ActivityLevel; desc: string }[] = [
  { value: 'Sedentary', desc: 'Little to no structured exercise' },
  { value: 'Moderately Active', desc: 'Regular training 3–5 days/week' },
  { value: 'Highly Active', desc: 'Intense training 6–7 days/week' }
]

const GOAL_OPTIONS: FitnessGoal[] = ['Build Muscle', 'Lose Weight', 'Maintain']

const CHOICE_BASE =
  'flex cursor-pointer items-center justify-center rounded-lg border px-3 py-2.5 text-center text-sm transition-colors focus-within:ring-2 focus-within:ring-emerald-500/30 dark:focus-within:ring-[#84E83B]/30'
const CHOICE_ACTIVE =
  'border-emerald-500/60 bg-emerald-500/10 text-foreground dark:border-[#84E83B]/60 dark:bg-[#84E83B]/10'
const CHOICE_IDLE =
  'border-black/10 bg-white text-foreground hover:bg-black/[0.03] dark:border-white/[0.11] dark:bg-[#0f0f12] dark:hover:bg-[#16161b]'
const INPUT_CLASS =
  'h-10 rounded-lg border border-black/10 bg-white px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-emerald-500/60 focus-visible:ring-1 focus-visible:ring-emerald-500/30 dark:border-white/[0.11] dark:bg-[#0f0f12] dark:focus-visible:border-[#84E83B]/60 dark:focus-visible:ring-[#84E83B]/20'
const LABEL_CLASS =
  'font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground'

interface TargetsModalFieldsProps {
  unitSystem: UnitSystem
  sex: BiologicalSex | ''
  weight: string
  height: string
  age: string
  activityLevel: ActivityLevel | ''
  fitnessGoal: FitnessGoal | ''
  onUnitSystemChange: (unit: UnitSystem) => void
  onSexChange: (sex: BiologicalSex) => void
  onWeightChange: (value: string) => void
  onHeightChange: (value: string) => void
  onAgeChange: (value: string) => void
  onActivityChange: (level: ActivityLevel) => void
  onGoalChange: (goal: FitnessGoal) => void
}

export function TargetsModalFields({
  unitSystem,
  sex,
  weight,
  height,
  age,
  activityLevel,
  fitnessGoal,
  onUnitSystemChange,
  onSexChange,
  onWeightChange,
  onHeightChange,
  onAgeChange,
  onActivityChange,
  onGoalChange
}: TargetsModalFieldsProps) {
  return (
    <>
      <div className="space-y-2.5">
        <Label className={LABEL_CLASS}>Unit System</Label>
        <RadioGroup
          value={unitSystem}
          onValueChange={(value) => onUnitSystemChange(value as UnitSystem)}
          className="grid grid-cols-2 gap-2">
          {[
            { value: 'metric' as const, label: 'Metric (kg & cm)' },
            { value: 'imperial' as const, label: 'Imperial (lbs & in)' }
          ].map((option) => (
            <label
              key={option.value}
              htmlFor={`unit-${option.value}`}
              className={`${CHOICE_BASE} ${unitSystem === option.value ? CHOICE_ACTIVE : CHOICE_IDLE}`}>
              <RadioGroupItem value={option.value} id={`unit-${option.value}`} className="sr-only" />
              <span className="text-xs font-medium sm:text-sm">{option.label}</span>
            </label>
          ))}
        </RadioGroup>
      </div>

      <div className="space-y-2.5">
        <Label className={LABEL_CLASS}>Biological Sex</Label>
        <RadioGroup
          value={sex}
          onValueChange={(value) => onSexChange(value as BiologicalSex)}
          className="grid grid-cols-2 gap-2">
          {(['Male', 'Female'] as const).map((option) => (
            <label
              key={option}
              htmlFor={`sex-${option.toLowerCase()}`}
              className={`${CHOICE_BASE} ${sex === option ? CHOICE_ACTIVE : CHOICE_IDLE}`}>
              <RadioGroupItem value={option} id={`sex-${option.toLowerCase()}`} className="sr-only" />
              <span className="font-medium">{option}</span>
            </label>
          ))}
        </RadioGroup>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="grid gap-1.5">
          <Label htmlFor="target-weight" className={LABEL_CLASS}>
            Weight ({unitSystem === 'metric' ? 'kg' : 'lbs'})
          </Label>
          <Input
            id="target-weight"
            type="number"
            value={weight}
            onChange={(e) => onWeightChange(e.target.value)}
            min="1"
            step="0.1"
            required
            placeholder={unitSystem === 'metric' ? '75' : '165'}
            className={INPUT_CLASS}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="target-height" className={LABEL_CLASS}>
            Height ({unitSystem === 'metric' ? 'cm' : 'in'})
          </Label>
          <Input
            id="target-height"
            type="number"
            value={height}
            onChange={(e) => onHeightChange(e.target.value)}
            min="1"
            step="0.1"
            required
            placeholder={unitSystem === 'metric' ? '180' : '70'}
            className={INPUT_CLASS}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="target-age" className={LABEL_CLASS}>
            Age <span className="font-normal text-muted-foreground">(opt.)</span>
          </Label>
          <Input
            id="target-age"
            type="number"
            value={age}
            onChange={(e) => onAgeChange(e.target.value)}
            min="13"
            max="100"
            placeholder="28"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="space-y-2.5">
        <Label className={`block ${LABEL_CLASS}`}>Activity Level</Label>
        <RadioGroup
          value={activityLevel}
          onValueChange={(value) => onActivityChange(value as ActivityLevel)}
          className="space-y-2">
          {ACTIVITY_OPTIONS.map((level) => (
            <label
              key={level.value}
              htmlFor={`activity-${level.value}`}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 transition-colors focus-within:ring-2 focus-within:ring-emerald-500/30 dark:focus-within:ring-[#84E83B]/30 ${
                activityLevel === level.value ? CHOICE_ACTIVE : CHOICE_IDLE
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
                <Check className="h-4 w-4 shrink-0 text-emerald-500 dark:text-brand-lime" />
              )}
            </label>
          ))}
        </RadioGroup>
      </div>

      <div className="space-y-2.5">
        <Label className={`block ${LABEL_CLASS}`}>Fitness Goal</Label>
        <RadioGroup
          value={fitnessGoal}
          onValueChange={(value) => onGoalChange(value as FitnessGoal)}
          className="grid grid-cols-3 gap-2">
          {GOAL_OPTIONS.map((goal) => (
            <label
              key={goal}
              htmlFor={`goal-${goal}`}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border p-3 text-center text-xs font-medium transition-colors focus-within:ring-2 focus-within:ring-emerald-500/30 dark:focus-within:ring-[#84E83B]/30 sm:text-sm ${
                fitnessGoal === goal ? CHOICE_ACTIVE : CHOICE_IDLE
              }`}>
              <RadioGroupItem value={goal} id={`goal-${goal}`} className="sr-only" />
              <span>{goal}</span>
            </label>
          ))}
        </RadioGroup>
      </div>
    </>
  )
}
