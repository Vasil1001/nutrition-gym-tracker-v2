'use client'

import React, { useEffect, useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import TargetsModal, { TargetsFormValues } from './targets-modal'
import TargetsResults from './targets-results'
import { SavedTargets } from '@/lib/types'
import {
  CalculatedNutritionTargets,
  calculateNutritionTargets,
  convertToImperial,
  convertToMetric,
  DEFAULT_AGE
} from '@/lib/nutrition-targets'
import { useTargetsModalStore } from '@/store/useTargetsModalStore'

interface BMITargetsManagerProps {
  savedTargets: SavedTargets
  onSaveTargets: (targets: SavedTargets) => void
}

function BMITargetsManager({ savedTargets, onSaveTargets }: BMITargetsManagerProps) {
  const isTargetsModalOpen = useTargetsModalStore((state) => state.isOpen)
  const setTargetsModalOpen = useTargetsModalStore((state) => state.setOpen)

  const [isResultsModalOpen, setIsResultsModalOpen] = useState(false)
  const [formValues, setFormValues] = useState<Partial<TargetsFormValues>>({
    unitSystem: 'metric',
    age: DEFAULT_AGE
  })
  const [calculatedResults, setCalculatedResults] = useState<CalculatedNutritionTargets | null>(
    null
  )

  // Seed height/weight inputs from Supabase-backed savedTargets when available
  useEffect(() => {
    if (savedTargets.heightCm || savedTargets.weightKg) {
      setFormValues((prev) => ({
        ...prev,
        heightCm: prev.heightCm ?? savedTargets.heightCm,
        weightKg: prev.weightKg ?? savedTargets.weightKg
      }))
    }
  }, [savedTargets.heightCm, savedTargets.weightKg])

  const handleTargetsSubmit = (data: TargetsFormValues) => {
    const { weightKg, heightCm } = convertToMetric(data.weight, data.height, data.unitSystem)
    const { weightLbs, heightInches } = convertToImperial(weightKg, heightCm)

    const calculated = calculateNutritionTargets({
      sex: data.sex,
      weightKg,
      heightCm,
      age: data.age,
      activityLevel: data.activityLevel,
      fitnessGoal: data.fitnessGoal
    })

    setFormValues({
      ...data,
      weightKg,
      heightCm,
      weightLbs,
      heightInches
    })
    setCalculatedResults(calculated)
    setTargetsModalOpen(false)
    setIsResultsModalOpen(true)
  }

  const handleStartOver = () => {
    setIsResultsModalOpen(false)
    setTargetsModalOpen(true)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setTargetsModalOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-black/10 bg-white/80 px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-black/5 dark:border-white/10 dark:bg-[#13141a] dark:hover:bg-[#2a2c36]">
        <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
        {savedTargets.bmi ? 'Edit' : 'Set Targets'}
      </button>

      <TargetsModal
        isOpen={isTargetsModalOpen}
        onOpenChange={setTargetsModalOpen}
        onSubmit={handleTargetsSubmit}
        initialValues={formValues}
      />

      {calculatedResults && (
        <TargetsResults
          isOpen={isResultsModalOpen}
          onOpenChange={setIsResultsModalOpen}
          results={calculatedResults}
          onSaveTargets={onSaveTargets}
          onStartOver={handleStartOver}
        />
      )}
    </>
  )
}

export default BMITargetsManager
